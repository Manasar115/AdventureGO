const prisma = require("../lib");

// =========================
// CREATE REVIEW
// =========================
const createReview = async (req, res) => {
  try {
    const { activityId, rating, comment } = req.body || {};
    const userId = req.user.userId;

    if (!activityId || rating === undefined || !comment) {
      return res.status(400).json({
        message: "Activity, rating and comment are required"
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5"
      });
    }

    const activity = await prisma.activity.findUnique({
      where: {
        id: BigInt(activityId)
      }
    });

    if (!activity) {
      return res.status(404).json({
        message: "Activity not found"
      });
    }

    const existingReview = await prisma.review.findUnique({
      where: {
        userId_activityId: {
          userId: BigInt(userId),
          activityId: BigInt(activityId)
        }
      }
    });

    if (existingReview) {
      return res.status(400).json({
        message: "You have already reviewed this activity"
      });
    }

    const review = await prisma.review.create({
      data: {
        userId: BigInt(userId),
        activityId: BigInt(activityId),
        rating,
        comment
      }
    });

    return res.status(201).json({
      message: "Review created successfully",
      review: {
        ...review,
        id: review.id.toString(),
        userId: review.userId.toString(),
        activityId: review.activityId.toString()
      }
    });

  } catch (error) {
    console.error("Create review error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};


// =========================
// GET REVIEWS FOR ACTIVITY
// =========================
const getActivityReviews = async (req, res) => {
  try {
    const { activityId } = req.params;

    const reviews = await prisma.review.findMany({
      where: {
        activityId: BigInt(activityId)
      },
      include: {
        user: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      reviews: reviews.map((review) => ({
        ...review,
        id: review.id.toString(),
        userId: review.userId.toString(),
        activityId: review.activityId.toString(),

        user: review.user
          ? {
              ...review.user,
              id: review.user.id.toString()
            }
          : null
      }))
    });

  } catch (error) {
    console.error("Get reviews error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};


// =========================
// DELETE REVIEW
// =========================
const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const review = await prisma.review.findUnique({
      where: {
        id: BigInt(id)
      }
    });

    if (!review) {
      return res.status(404).json({
        message: "Review not found"
      });
    }

    if (review.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "You are not allowed to delete this review"
      });
    }

    await prisma.review.delete({
      where: {
        id: BigInt(id)
      }
    });

    return res.status(200).json({
      message: "Review deleted successfully"
    });

  } catch (error) {
    console.error("Delete review error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};


// =========================
// EXPORT
// =========================
module.exports = {
  createReview,
  getActivityReviews,
  deleteReview
};