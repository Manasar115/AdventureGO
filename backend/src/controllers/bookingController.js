
const prisma = require("../lib");

// ========================================
// SHARED SERIALIZER
// Converts BigInt, Prisma Decimal, and Date
// values into JSON-safe values.
// ========================================
const serializeData = (value) => {
  if (typeof value === "bigint") {
    return value.toString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  // Prisma Decimal must be converted before
  // treating the value as a regular object.
  if (
    value !== null &&
    typeof value === "object" &&
    typeof value.toFixed === "function" &&
    typeof value.toNumber === "function"
  ) {
    return value.toString();
  }

  if (Array.isArray(value)) {
    return value.map(serializeData);
  }

  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, val]) => [
        key,
        serializeData(val),
      ])
    );
  }

  return value;
};

// ========================================
// CREATE BOOKING
// ========================================
const createBooking = async (req, res) => {
  try {
    const {
      activityId,
      travelDate,
      numberOfPeople,
    } = req.body || {};

    const userId = req.user.userId;

    if (
      !activityId ||
      !travelDate ||
      !Number.isInteger(Number(numberOfPeople)) ||
      Number(numberOfPeople) < 1
    ) {
      return res.status(400).json({
        message:
          "Activity, travel date and a valid number of people are required",
      });
    }

    const people = Number(numberOfPeople);

    const parsedDate = new Date(travelDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: "Invalid travel date",
      });
    }

    const activity = await prisma.activity.findUnique({
      where: {
        id: BigInt(activityId),
      },
    });

    if (!activity) {
      return res.status(404).json({
        message: "Activity not found",
      });
    }

    if (people > activity.availableSlots) {
      return res.status(400).json({
        message: "Not enough available slots",
      });
    }

    const totalAmount = Number(activity.price) * people;

    // Create booking and reserve slots atomically.
    const booking = await prisma.$transaction(async (tx) => {
      const updatedActivity = await tx.activity.updateMany({
        where: {
          id: BigInt(activityId),
          availableSlots: {
            gte: people,
          },
        },
        data: {
          availableSlots: {
            decrement: people,
          },
        },
      });

      if (updatedActivity.count === 0) {
        throw new Error("NOT_ENOUGH_SLOTS");
      }

      return tx.booking.create({
        data: {
          userId: BigInt(userId),
          activityId: BigInt(activityId),
          travelDate: parsedDate,
          numberOfPeople: people,
          totalAmount,
        },
      });
    });

    return res.status(201).json({
      message: "Booking created successfully",
      booking: serializeData(booking),
    });
  } catch (error) {
    if (error.message === "NOT_ENOUGH_SLOTS") {
      return res.status(400).json({
        message: "Not enough available slots",
      });
    }

    console.error("Create booking error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// ========================================
// GET MY BOOKINGS
// ========================================
const getMyBookings = async (req, res) => {
  try {
    const userId = req.user.userId;

    const bookings = await prisma.booking.findMany({
      where: {
        userId: BigInt(userId),
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        activity: {
          include: {
            category: true,
          },
        },
        payment: true,
      },
    });

    return res.status(200).json({
      bookings: serializeData(bookings),
    });
  } catch (error) {
    console.error("Get my bookings error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// ========================================
// CANCEL BOOKING
// ========================================

const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const bookingId = BigInt(id);

    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { payment: true },
      });

      if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
      }

      if (booking.userId.toString() !== userId.toString()) {
        throw new Error("BOOKING_FORBIDDEN");
      }

      if (booking.status === "CANCELLED") {
        throw new Error("BOOKING_ALREADY_CANCELLED");
      }

      // Cancel only if the booking has not already been cancelled.
      const updated = await tx.booking.updateMany({
        where: {
          id: bookingId,
          userId: BigInt(userId),
          status: { not: "CANCELLED" },
        },
        data: { status: "CANCELLED" },
      });

      if (updated.count === 0) {
        throw new Error("BOOKING_ALREADY_CANCELLED");
      }

      // Restore the reserved slots exactly once.
      await tx.activity.update({
        where: { id: booking.activityId },
        data: {
          availableSlots: {
            increment: booking.numberOfPeople,
          },
        },
      });

      let refundMessage = "No payment refund is required.";

      // This is a simulated refund status, not a real money transfer.
      if (booking.payment?.paymentStatus === "PAID") {
        await tx.payment.update({
          where: { id: booking.payment.id },
          data: { paymentStatus: "REFUNDED" },
        });

        refundMessage =
          "Your booking is cancelled. Your refund will be processed according to the applicable refund policy.";
      } else if (booking.payment?.paymentStatus === "PENDING") {
        refundMessage =
          "Your booking is cancelled. Your payment was pending; please check your payment status.";
      }

      const updatedBooking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { payment: true },
      });

      return { updatedBooking, refundMessage };
    });

    return res.status(200).json({
      message: "Booking cancelled successfully",
      refundMessage: result.refundMessage,
      booking: serializeData(result.updatedBooking),
    });
  } catch (error) {
    if (error.message === "BOOKING_NOT_FOUND") {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (error.message === "BOOKING_FORBIDDEN") {
      return res.status(403).json({
        message: "You are not allowed to cancel this booking",
      });
    }

    if (error.message === "BOOKING_ALREADY_CANCELLED") {
      return res.status(400).json({
        message: "Booking is already cancelled",
      });
    }

    console.error("Cancel booking error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


// ========================================
// ADMIN - GET ALL BOOKINGS
// ========================================
const getAllBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        activity: {
          include: {
            category: true,
          },
        },
        payment: true,
      },
    });

    return res.status(200).json({
      bookings: serializeData(bookings),
    });
  } catch (error) {
    console.error("Get all bookings error:", error);

    return res.status(500).json({
      message: "Unable to fetch bookings.",
    });
  }
};

// ========================================
// EXPORT
// ========================================
module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
};
