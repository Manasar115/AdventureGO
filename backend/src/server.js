
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const prisma = require("./lib");

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const activityRoutes = require("./routes/activityRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();
const PORT = 5001;

// =========================
// MIDDLEWARE
// =========================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/reviews", reviewRoutes);
app.use("/api/payments", paymentRoutes);

// =========================
// ROUTES

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/bookings", bookingRoutes);

// =========================
// ROOT API
// =========================
app.get("/", (req, res) => {
  res.json({
    message: "AdventureGo API is running 🚀"
  });
});

// =========================
// HEALTH CHECK
// =========================
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      status: "OK",
      database: "PostgreSQL connected",
      message: "AdventureGo backend is healthy 🚀"
    });

  } catch (error) {
    console.error("Database health check error:", error);

    res.status(500).json({
      status: "ERROR",
      database: "PostgreSQL connection failed"
    });
  }
});

// =========================
// 404 HANDLER
// =========================
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

// =========================
// GLOBAL ERROR HANDLER
// =========================
app.use((error, req, res, next) => {
  console.error("Server error:", error);

  res.status(500).json({
    message: "Internal server error"
  });
});

// =========================
// START SERVER
// =========================
app.listen(PORT, () => {
  console.log(
    `AdventureGo backend running on http://localhost:${PORT}`
  );
});