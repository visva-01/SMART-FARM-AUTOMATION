// backend/src/routes/api.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

/**
 * ✅ Basic health route (public)
 */
router.get("/status", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

/**
 * ✅ Example protected route
 */
router.get("/me", authMiddleware, (req, res) => {
  res.json({
    message: "Protected route accessed successfully",
    userId: req.userId,
  });
});

/**
 * 🟢 New route: Receive sensor data from simulator
 * Example JSON body:
 * {
 *   "soilMoisture": 45,
 *   "waterLevel": 80,
 *   "ph": 6.8,
 *   "npk": "N:30 P:20 K:25"
 * }
 */
router.post("/sensors", (req, res) => {
  try {
    const { soilMoisture, waterLevel, ph, npk } = req.body;

    // Basic validation
    if (
      soilMoisture === undefined ||
      waterLevel === undefined ||
      ph === undefined
    ) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    // Log for debugging
    console.log("📡 Received sensor data:", {
      soilMoisture,
      waterLevel,
      ph,
      npk,
    });

    // Emit to all connected Socket.IO clients (e.g., dashboard)
    const io = req.app.get("io");
    if (io) {
      io.emit("sensorUpdate", { soilMoisture, waterLevel, ph, npk });
    }

    // Respond success
    res.json({ success: true, message: "Sensor data received" });
  } catch (err) {
    console.error("Sensor POST error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
