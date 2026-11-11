const express = require("express");

const {
  createPayment,
  updatePaymentStatus,
  getPayment
} = require("../controllers/paymentController");

const {
  authenticateToken
} = require("../middleware/authMiddleware");

const router = express.Router();

// POST /api/payments
router.post("/", authenticateToken, createPayment);

// GET /api/payments/:id
router.get("/:id", authenticateToken, getPayment);

// PUT /api/payments/:id/status
router.put("/:id/status", authenticateToken, updatePaymentStatus);

module.exports = router;