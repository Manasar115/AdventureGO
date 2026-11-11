const express = require("express");

const {
  createBooking,
  getMyBookings,
  cancelBooking,
   getAllBookings,
} = require("../controllers/bookingController");

const {
  authenticateToken
} = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

const router = express.Router();

// GET /api/bookings
router.get("/", authenticateToken, getMyBookings);

// POST /api/bookings
router.post("/", authenticateToken, createBooking);

// DELETE /api/bookings/:id
router.delete("/:id", authenticateToken, cancelBooking);

router.get(
  "/admin/all",
  authenticateToken,
  requireAdmin,
  getAllBookings
);

module.exports = router;