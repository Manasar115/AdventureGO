const express = require("express");

const {
  getActivities,
  getActivityById,
  updateActivity,
  deleteActivity,
  createActivity
} = require("../controllers/activityController");

const {
  authenticateToken
} = require("../middleware/authMiddleware");

const {
  requireAdmin
} = require("../middleware/adminMiddleware");

const router = express.Router();

// Public
router.get("/", getActivities);
router.get("/:id", getActivityById);

// Admin only
router.post(
  "/",
  authenticateToken,
  requireAdmin,
  createActivity
);

router.put(
  "/:id",
  authenticateToken,
  requireAdmin,
  updateActivity
);

router.delete(
  "/:id",
  authenticateToken,
  requireAdmin,
  deleteActivity
);

module.exports = router;