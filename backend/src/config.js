// backend/config.js
require("dotenv").config();

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/smartfarm";
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey123";

// CLIENT_ORIGINS: comma-separated env var OR default array for common dev ports
const rawOrigins = process.env.CLIENT_ORIGINS || "http://localhost:5173,http://localhost:3000";
const CLIENT_ORIGINS = rawOrigins.split(",").map(s => s.trim());

module.exports = {
  PORT,
  MONGO_URI,
  JWT_SECRET,
  CLIENT_ORIGINS
};
