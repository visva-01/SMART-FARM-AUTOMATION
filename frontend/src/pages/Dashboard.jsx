import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";
import {
  Droplets,
  Leaf,
  Thermometer,
  Camera,
  Power,
  Moon,
  Sun,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  CircularProgressbar,
  buildStyles,
} from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  const [data, setData] = useState({
    soilMoisture: "--",
    waterLevel: "--",
    ph: "--",
    npk: "--",
    cameraStatus: "Waiting...",
  });
  const [chartData, setChartData] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [viewMode, setViewMode] = useState("live");

  // 🌤 Greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "🌅 Good Morning";
    if (hour < 18) return "🌞 Good Afternoon";
    return "🌙 Good Evening";
  };

  /* --- Dark mode setup --- */
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  /* --- SOCKET CONNECTION --- */
  useEffect(() => {
    const socket = io("http://localhost:4000", {
      transports: ["websocket"],
      reconnection: true,
    });

    socket.on("connect", () => console.log("✅ Connected to Smart Farm backend"));

    socket.on("sensorUpdate", (payload) => {
      let npkValue = "--";
      if (typeof payload.npk === "string") npkValue = payload.npk;
      else if (payload.npk && typeof payload.npk === "object")
        npkValue = `N:${payload.npk.n ?? 0} P:${payload.npk.p ?? 0} K:${payload.npk.k ?? 0}`;
      else if (payload.n !== undefined)
        npkValue = `N:${payload.n} P:${payload.p} K:${payload.k}`;

      const normalized = {
        soilMoisture: payload?.soilMoisture ?? "--",
        waterLevel: payload?.waterLevel ?? "--",
        ph: payload?.soilPH ?? payload?.ph ?? "--",
        npk: npkValue,
        cameraStatus: "Active",
      };

      setData(normalized);
      setLastUpdated(new Date().toLocaleTimeString());

      setChartData((prev) => {
        const newPoint = {
          time: new Date().toLocaleTimeString().slice(0, 8),
          moisture: normalized.soilMoisture,
          water: normalized.waterLevel,
        };
        const updated = [...prev, newPoint];
        localStorage.setItem("historyData", JSON.stringify(updated));
        return updated.length > 10 ? updated.slice(-10) : updated;
      });
    });

    socket.on("disconnect", () =>
      setData((prev) => ({ ...prev, cameraStatus: "Disconnected" }))
    );

    return () => socket.disconnect();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const chartViewData =
    viewMode === "live"
      ? chartData
      : JSON.parse(localStorage.getItem("historyData") || "[]");

  /* --- UI --- */
  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-500 flex flex-col ${
        darkMode
          ? "bg-gray-950 text-gray-100"
          : "bg-gradient-to-br from-green-50 to-white text-gray-900"
      }`}
    >
      {/* 🌈 Animated background */}
      <motion.div
        className="absolute inset-0 -z-10 bg-gradient-to-br from-green-200 via-lime-100 to-sky-100 opacity-40"
        animate={{
          backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      />

      {/* --- HEADER --- */}
      <header
        className={`py-4 px-6 shadow-md flex justify-between items-center ${
          darkMode ? "bg-green-900 text-gray-100" : "bg-green-600 text-white"
        }`}
      >
        <div>
          <h1 className="text-3xl font-semibold flex items-center gap-2">
            🌾 Smart Farm Dashboard
            <span
              className={`w-3 h-3 rounded-full ${
                data.cameraStatus === "Active"
                  ? "bg-green-400 animate-pulse"
                  : "bg-red-400"
              }`}
              title="Live update status"
            ></span>
          </h1>
          <p className="text-sm opacity-80">
            {getGreeting()}, {user.name || "Farmer"}!
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              setDarkMode(!darkMode);
              document.body.animate([{ opacity: 0.5 }, { opacity: 1 }], {
                duration: 400,
                easing: "ease-in-out",
              });
            }}
            className="p-2 rounded-full hover:bg-white/10 transition"
            title="Toggle Dark Mode"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            Logout
          </button>
        </div>
      </header>

      {/* --- HUD BAR --- */}
      <div
        className={`w-full px-6 py-3 flex justify-around text-sm border-b ${
          darkMode
            ? "bg-gray-900 border-gray-800 text-gray-300"
            : "bg-gray-100 border-gray-300 text-gray-700"
        }`}
      >
        <p>
          <strong>Status:</strong>{" "}
          {data.cameraStatus === "Active" ? (
            <span className="text-green-500">Connected ✅</span>
          ) : (
            <span className="text-red-500">Offline ⚠️</span>
          )}
        </p>
        <p>
          <strong>Last Update:</strong> {lastUpdated || "Waiting..."}
        </p>
        <p>
          <strong>User:</strong> {user.name || "Farmer 👩‍🌾"}
        </p>
      </div>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 p-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          <SensorCard
            key="water"
            darkMode={darkMode}
            icon={<Droplets size={34} className="text-blue-400" />}
            title="Water Level"
            value={`${data.waterLevel}%`}
            status={data.waterLevel > 75 ? "Optimal 💧" : "Low ⚠️"}
          />
          <SensorCard
            key="moisture"
            darkMode={darkMode}
            icon={<Thermometer size={34} className="text-amber-400" />}
            title="Soil Moisture"
            value={`${data.soilMoisture}%`}
            status={data.soilMoisture > 45 ? "Good 🌱" : "Dry 🚨"}
          />
          <SensorCard
            key="ph"
            darkMode={darkMode}
            icon={<Leaf size={34} className="text-green-400" />}
            title="Soil pH"
            value={data.ph}
            status={
              data.ph >= 6.0 && data.ph <= 7.5 ? "Balanced ✅" : "Unstable ⚠️"
            }
          />
          <SensorCard
            key="npk"
            darkMode={darkMode}
            icon={<Leaf size={34} className="text-purple-400" />}
            title="Soil NPK"
            value={data.npk}
            status="Live 🌾"
          />
          <SensorCard
            key="camera"
            darkMode={darkMode}
            icon={<Camera size={34} className="text-gray-400" />}
            title="AI Camera"
            value={data.cameraStatus}
            status={
              data.cameraStatus === "Active" ? "Monitoring 👁️" : "Offline 🚫"
            }
          />
          <IrrigationControl key="irrigation" darkMode={darkMode} />
        </AnimatePresence>

        {/* --- GAUGE SECTION --- */}
        <div
          className={`col-span-full flex justify-center gap-16 py-6 rounded-2xl shadow ${
            darkMode ? "bg-gray-900 border border-gray-700" : "bg-white border"
          }`}
        >
          <GaugeRing
            label="Water Level"
            value={parseFloat(data.waterLevel) || 0}
            color="#2563eb"
          />
          <GaugeRing
            label="Soil Moisture"
            value={parseFloat(data.soilMoisture) || 0}
            color="#16a34a"
          />
        </div>

        {/* --- CHART SECTION --- */}
        <motion.div
          layout
          className={`col-span-full rounded-2xl shadow border p-6 transition-colors duration-500 ${
            darkMode
              ? "bg-gray-900 border-gray-700 text-gray-200"
              : "bg-white border-gray-200 text-gray-900"
          }`}
        >
          <h2 className="text-xl font-semibold mb-4">📈 Sensor Trends</h2>
          <div className="flex gap-3 mb-4">
            <button
              onClick={() => setViewMode("live")}
              className={`px-3 py-1 rounded ${
                viewMode === "live"
                  ? "bg-green-600 text-white"
                  : "bg-gray-300 text-gray-800"
              }`}
            >
              Live
            </button>
            <button
              onClick={() => setViewMode("history")}
              className={`px-3 py-1 rounded ${
                viewMode === "history"
                  ? "bg-green-600 text-white"
                  : "bg-gray-300 text-gray-800"
              }`}
            >
              24h History
            </button>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartViewData}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#444" : "#ccc"} />
              <XAxis dataKey="time" stroke={darkMode ? "#ddd" : "#333"} />
              <YAxis stroke={darkMode ? "#ddd" : "#333"} />
              <Tooltip
                contentStyle={{
                  background: darkMode ? "#222" : "#fff",
                  color: darkMode ? "#eee" : "#111",
                  borderRadius: "8px",
                }}
              />
              <Line
                type="monotone"
                dataKey="moisture"
                stroke={data.soilMoisture < 35 ? "#dc2626" : "#16a34a"}
                strokeWidth={2.5}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="water"
                stroke="#2563eb"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </main>

      {/* --- FOOTER --- */}
      <footer
        className={`border-t text-center py-3 text-sm transition-colors ${
          darkMode
            ? "bg-gray-900 border-gray-800 text-gray-400"
            : "bg-gray-100 text-gray-600"
        }`}
      >
        Smart Farm © {new Date().getFullYear()} | IoT + AI for Sustainable Farming 🌍
      </footer>
    </div>
  );
}

/* --- SENSOR CARD --- */
function SensorCard({ icon, title, value, status, darkMode }) {
  return (
    <motion.div
      layout
      animate={{
        scale:
          (title === "Water Level" && parseFloat(value) < 50) ||
          (title === "Soil Moisture" && parseFloat(value) < 35)
            ? [1, 1.05, 1]
            : 1,
      }}
      transition={{ duration: 0.8, repeat: Infinity }}
      className={`rounded-2xl p-6 shadow border hover:shadow-lg transition-all ${
        darkMode
          ? "bg-gray-900 border-gray-700 text-gray-200"
          : "bg-white border-gray-200 text-gray-800"
      }`}
    >
      <div className="flex items-center gap-3 mb-4">
        {icon}
        <h2 className="text-xl font-semibold">{title}</h2>
      </div>
      <motion.p
        key={value}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="text-3xl font-bold mb-1"
      >
        {value}
      </motion.p>
      <p className="text-sm opacity-80">{status}</p>
    </motion.div>
  );
}

/* --- IRRIGATION CONTROL --- */
function IrrigationControl({ darkMode }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`rounded-2xl p-6 shadow border hover:shadow-lg ${
        darkMode
          ? "bg-gray-900 border-gray-700 text-gray-200"
          : "bg-white border-gray-200 text-gray-800"
      }`}
    >
      <div className="flex items-center gap-3 mb-4">
        <Power size={34} className="text-green-500" />
        <h2 className="text-xl font-semibold">Irrigation Control</h2>
      </div>
      <p className="opacity-80 mb-4">
        Toggle the pump manually or automatically based on sensor feedback.
      </p>
      <div className="flex gap-3">
        <motion.button
          whileTap={{ scale: 0.95 }}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg"
        >
          Start Pump
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg"
        >
          Stop Pump
        </motion.button>
      </div>
    </motion.div>
  );
}

/* --- GAUGE RING COMPONENT --- */
function GaugeRing({ label, value, color }) {
  return (
    <div className="flex flex-col items-center">
      <div style={{ width: 120, height: 120 }}>
        <CircularProgressbar
          value={value}
          text={`${Math.round(value)}%`}
          styles={buildStyles({
            textColor: "#111",
            pathColor: color,
            trailColor: "#ddd",
            textSize: "16px",
            pathTransitionDuration: 0.5,
          })}
        />
      </div>
      <p className="mt-2 font-semibold">{label}</p>
    </div>
  );
}
