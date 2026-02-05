const mongoose = require("mongoose");

const SensorSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  waterLevel: Number,
  soilMoisture: Number,
  soilPH: Number,
  npk: {
    n: Number,
    p: Number,
    k: Number
  }
});

module.exports = mongoose.model("SensorData", SensorSchema);
