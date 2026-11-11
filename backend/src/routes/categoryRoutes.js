const express = require("express");

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
} = require("../controllers/categoryController");

const {
  authenticateToken
} = require("../middleware/authMiddleware");

const {
  requireAdmin
} = require("../middleware/adminMiddleware");

const router = express.Router();

// Public
router.get("/", getCategories);
router.get("/:id", getCategoryById);

// Admin only
router.post(
  "/",
  authenticateToken,
  requireAdmin,
  createCategory
);

router.put(
  "/:id",
  authenticateToken,
  requireAdmin,
  updateCategory
);

router.delete(
  "/:id",
  authenticateToken,
  requireAdmin,
  deleteCategory
);

module.exports = router;