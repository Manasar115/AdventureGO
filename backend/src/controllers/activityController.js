const prisma = require("../lib");

// =========================
// GET ALL / FILTER ACTIVITIES
// =========================
const getActivities = async (req, res) => {
  try {
    const {
      location,
      difficulty,
      categoryId,
      minPrice,
      maxPrice
    } = req.query;

    const activities = await prisma.activity.findMany({
      where: {
        ...(location && {
          location: {
            contains: location,
            mode: "insensitive"
          }
        }),

        ...(difficulty && {
          difficulty: difficulty.toUpperCase()
        }),

        ...(categoryId && {
          categoryId: BigInt(categoryId)
        }),

        ...((minPrice || maxPrice) && {
          price: {
            ...(minPrice && { gte: minPrice }),
            ...(maxPrice && { lte: maxPrice })
          }
        })
      },

      orderBy: {
        name: "asc"
      },

      include: {
        category: true
      }
    });

    return res.status(200).json({
      activities: activities.map((activity) => ({
        ...activity,
        id: activity.id.toString(),
        categoryId: activity.categoryId.toString(),
        price: activity.price.toString(),

        rating: activity.rating
          ? activity.rating.toString()
          : null,

        category: activity.category
          ? {
              ...activity.category,
              id: activity.category.id.toString()
            }
          : null
      }))
    });

  } catch (error) {
    console.error("Get activities error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// =========================
// GET ACTIVITY BY ID
// =========================
const getActivityById = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await prisma.activity.findUnique({
      where: {
        id: BigInt(id)
      },
      include: {
        category: true
      }
    });

    if (!activity) {
      return res.status(404).json({
        message: "Activity not found"
      });
    }

    return res.status(200).json({
      activity: {
        ...activity,
        id: activity.id.toString(),
        categoryId: activity.categoryId.toString(),
        price: activity.price.toString(),

        rating: activity.rating
          ? activity.rating.toString()
          : null,

        category: activity.category
          ? {
              ...activity.category,
              id: activity.category.id.toString()
            }
          : null
      }
    });

  } catch (error) {
    console.error("Get activity error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// =========================
// UPDATE ACTIVITY
// =========================
const updateActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      categoryId,
      name,
      location,
      description,
      price,
      duration,
      difficulty,
      ageLimit,
      availableSlots,
      imageUrl
    } = req.body || {};

    const existingActivity = await prisma.activity.findUnique({
      where: {
        id: BigInt(id)
      }
    });

    if (!existingActivity) {
      return res.status(404).json({
        message: "Activity not found"
      });
    }

    if (categoryId !== undefined) {
      const category = await prisma.category.findUnique({
        where: {
          id: BigInt(categoryId)
        }
      });

      if (!category) {
        return res.status(404).json({
          message: "Category not found"
        });
      }
    }

    const activity = await prisma.activity.update({
      where: {
        id: BigInt(id)
      },
      data: {
        ...(categoryId !== undefined && {
          categoryId: BigInt(categoryId)
        }),
        ...(name !== undefined && { name }),
        ...(location !== undefined && { location }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price }),
        ...(duration !== undefined && { duration }),
        ...(difficulty !== undefined && { difficulty }),
        ...(ageLimit !== undefined && { ageLimit }),
        ...(availableSlots !== undefined && { availableSlots }),
        ...(imageUrl !== undefined && { imageUrl })
      }
    });

    return res.status(200).json({
      message: "Activity updated successfully",
      activity: {
        ...activity,
        id: activity.id.toString(),
        categoryId: activity.categoryId.toString(),
        price: activity.price.toString(),

        rating: activity.rating
          ? activity.rating.toString()
          : null
      }
    });

  } catch (error) {
    console.error("Update activity error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// =========================
// DELETE ACTIVITY
// =========================
const deleteActivity = async (req, res) => {
  try {
    const id = BigInt(req.params.id);

    // 1. Check whether the activity exists
    const existingActivity = await prisma.activity.findUnique({
      where: { id: id },
    });

    if (!existingActivity) {
      return res.status(404).json({
        message: "Activity not found",
      });
    }

    // 2. Check whether bookings are linked to this activity
    const bookingsCount = await prisma.booking.count({
      where: { activityId: id },
    });

    // 3. Prevent deletion if bookings exist
    if (bookingsCount > 0) {
      return res.status(400).json({
        message:
          "Cannot delete this activity because " +
          bookingsCount +
          " bookings are linked to it. Keep the activity or handle its bookings first.",
      });
    }

    // 4. Delete only when no bookings are linked
    await prisma.activity.delete({
      where: { id: id },
    });

    return res.status(200).json({
      message: "Activity deleted successfully",
    });
  } catch (error) {
    console.error("Delete activity error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// =========================
// CREATE ACTIVITY
// =========================
const createActivity = async (req, res) => {
  try {
    const {
      categoryId,
      name,
      location,
      description,
      price,
      duration,
      difficulty,
      ageLimit,
      availableSlots,
      imageUrl
    } = req.body || {};

    if (
      !categoryId ||
      !name ||
      !location ||
      !description ||
      price === undefined ||
      !duration ||
      !difficulty ||
      ageLimit === undefined ||
      availableSlots === undefined
    ) {
      return res.status(400).json({
        message: "All required activity fields must be provided"
      });
    }

    const category = await prisma.category.findUnique({
      where: {
        id: BigInt(categoryId)
      }
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found"
      });
    }

    const activity = await prisma.activity.create({
      data: {
        categoryId: BigInt(categoryId),
        name,
        location,
        description,
        price,
        duration,
        difficulty,
        ageLimit,
        availableSlots,
        imageUrl: imageUrl || null
      }
    });

    return res.status(201).json({
      message: "Activity created successfully",
      activity: {
        ...activity,
        id: activity.id.toString(),
        categoryId: activity.categoryId.toString(),
        price: activity.price.toString(),

        rating: activity.rating
          ? activity.rating.toString()
          : null
      }
    });

  } catch (error) {
    console.error("Create activity error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// =========================
// EXPORT
// =========================
module.exports = {
  getActivities,
  getActivityById,
  updateActivity,
  deleteActivity,
  createActivity
};