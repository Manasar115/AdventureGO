const express = require("express");

const {
  createReview,
  getActivityReviews,
  deleteReview
} = require("../controllers/reviewController");

const {
  authenticateToken
} = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/reviews/activity/:activityId
router.get("/activity/:activityId", getActivityReviews);

// POST /api/reviews
router.post("/", authenticateToken, createReview);

// DELETE /api/reviews/:id
router.delete("/:id", authenticateToken, deleteReview);

module.exports = router;