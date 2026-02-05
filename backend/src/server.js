// backend/server.js
require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const config = require("./config");
const connectDB = require("./db");
const authRoutes = require("./routes/auth");
const apiRoutes = require("./routes/api");
const winston = require("winston");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

winston.add(new winston.transports.Console({ format: winston.format.simple() }));

// Security middlewares
app.use(helmet());

// CORS - allow typical frontend dev ports (Vite=5173, CRA=3000) and any env override
const allowedOrigins = config.CLIENT_ORIGINS;
app.use(cors({ origin: allowedOrigins, credentials: true }));

// Body parser
app.use(express.json());

// Rate limiter (basic)
app.use(rateLimit({ windowMs: 60 * 1000, max: 200 }));

(async () => {
  try {
    await connectDB();

    // Routes
    app.use("/auth", authRoutes);
    app.use("/api", apiRoutes);

    app.get("/", (req, res) => res.send("Smart_Farm API Running 🚀"));

    // Socket.IO with CORS matching allowed origins
    const io = new Server(server, {
      cors: { origin: allowedOrigins, methods: ["GET", "POST"] }
    });
    app.set("io", io);

    io.on("connection", (socket) => {
      winston.info("Socket connected: " + socket.id);
      socket.on("ping", (d) => socket.emit("pong", d));
    });

    server.listen(config.PORT, () => winston.info(`Server running at http://localhost:${config.PORT}`));
  } catch (err) {
    winston.error("Startup error:", err);
    process.exit(1);
  }
})();
