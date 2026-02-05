// backend/db.js
const mongoose = require("mongoose");
const config = require("./config");
const winston = require("winston");

const connectDB = async () => {
  try {
    await mongoose.connect(config.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    winston.info("✅ MongoDB connected");
  } catch (err) {
    winston.error("MongoDB connection error:", err);
    throw err;
  }
};

module.exports = connectDB;
