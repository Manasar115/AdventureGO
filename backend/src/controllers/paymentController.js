const prisma = require("../lib");

// =========================
// CREATE PAYMENT
// =========================
const createPayment = async (req, res) => {
  try {
    const { bookingId } = req.body || {};
    const userId = req.user.userId;

    if (!bookingId) {
      return res.status(400).json({
        message: "Booking ID is required"
      });
    }

    // Find booking
    const booking = await prisma.booking.findUnique({
      where: {
        id: BigInt(bookingId)
      }
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found"
      });
    }

    // Make sure booking belongs to logged-in user
    if (booking.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "You are not allowed to pay for this booking"
      });
    }

    // Check if payment already exists
    const existingPayment = await prisma.payment.findUnique({
      where: {
        bookingId: BigInt(bookingId)
      }
    });

    if (existingPayment) {
      return res.status(400).json({
        message: "Payment already exists for this booking"
      });
    }

    // Create payment as PENDING
    const payment = await prisma.payment.create({
      data: {
        bookingId: BigInt(bookingId),
        amount: booking.totalAmount,
        paymentStatus: "PENDING"
      }
    });

    return res.status(201).json({
      message: "Payment created successfully",
      payment: {
        ...payment,
        id: payment.id.toString(),
        bookingId: payment.bookingId.toString(),
        amount: payment.amount.toString()
      }
    });

  } catch (error) {
    console.error("Create payment error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};


// =========================
// UPDATE PAYMENT STATUS
// =========================
const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const paymentStatus = req.body?.paymentStatus ?? req.body?.status;

    const validStatuses = [
      "PENDING",
      "PAID",
      "FAILED",
      "REFUNDED"
    ];

    if (!validStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        message: "Invalid payment status"
      });
    }

    const payment = await prisma.payment.findUnique({
      where: {
        id: BigInt(id)
      }
    });

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found"
      });
    }

    const updatedPayment = await prisma.payment.update({
      where: {
        id: BigInt(id)
      },
      data: {
        paymentStatus,

        ...(paymentStatus === "PAID" && {
          paymentDate: new Date()
        })
      }
    });

    return res.status(200).json({
      message: "Payment status updated successfully",
      payment: {
        ...updatedPayment,
        id: updatedPayment.id.toString(),
        bookingId: updatedPayment.bookingId.toString(),
        amount: updatedPayment.amount.toString()
      }
    });

  } catch (error) {
    console.error("Update payment error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};


// =========================
// GET PAYMENT
// =========================
const getPayment = async (req, res) => {
  try {
    const { id } = req.params;

    const payment = await prisma.payment.findUnique({
      where: {
        id: BigInt(id)
      }
    });

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found"
      });
    }

    return res.status(200).json({
      payment: {
        ...payment,
        id: payment.id.toString(),
        bookingId: payment.bookingId.toString(),
        amount: payment.amount.toString()
      }
    });

  } catch (error) {
    console.error("Get payment error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};


// =========================
// EXPORT
// =========================
module.exports = {
  createPayment,
  updatePaymentStatus,
  getPayment
};