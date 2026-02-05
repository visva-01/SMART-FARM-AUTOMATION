// backend/tools/simulator.js
const axios = require("axios");

// Your backend endpoint
const URL = "http://localhost:4000/api/sensors";

// Optional JWT token — leave blank if your /api/sensors route is public
const TOKEN = ""; 

// Utility function for random values
function random(min, max) {
  return Math.random() * (max - min) + min;
}

// Generate and send fake Smart Farm sensor data
async function sendSensorData() {
  const payload = {
    soilMoisture: parseFloat(random(35, 75).toFixed(1)), // %
    waterLevel: parseFloat(random(55, 95).toFixed(1)),   // %
    ph: parseFloat(random(6.0, 7.5).toFixed(2)),         // pH value
    npk: `N:${Math.round(random(40, 300))} P:${Math.round(
      random(10, 70)
    )} K:${Math.round(random(30, 250))}`,                // Fertility info
  };

  try {
    console.log("📡 Sending data:", payload);

    const config = TOKEN
      ? { headers: { Authorization: `Bearer ${TOKEN}` } }
      : {};

    const res = await axios.post(URL, payload, config);

    console.log("✅ Response:", res.data);
  } catch (err) {
    console.error(
      "❌ Error:",
      err.response ? err.response.data : err.message
    );
  }
}

// Send data every 10 seconds
console.log("🚀 Smart Farm Simulator started...");
setInterval(sendSensorData, 10000);
sendSensorData();
