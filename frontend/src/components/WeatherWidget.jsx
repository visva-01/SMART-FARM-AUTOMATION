import React, { useEffect, useState } from "react";
import axios from "axios";

const KEY = import.meta.env.VITE_OPENWEATHER_KEY;
const CITY = import.meta.env.VITE_OPENWEATHER_CITY || "auto";

export default function WeatherWidget() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!KEY) return;
    const fetchWeather = async () => {
      try {
        setLoading(true);
        let url;
        if (CITY.includes(",")) {
          // city,COUNTRY
          url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
            CITY
          )}&units=metric&appid=${KEY}`;
        } else if (CITY.includes(" ")) {
          url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
            CITY
          )}&units=metric&appid=${KEY}`;
        } else if (/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(CITY)) {
          const [lat, lon] = CITY.split(",");
          url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${KEY}`;
        } else {
          // fallback to London if misconfigured
          url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
            CITY
          )}&units=metric&appid=${KEY}`;
        }
        const res = await axios.get(url);
        setWeather(res.data);
      } catch (err) {
        console.error("Weather error:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
    // refresh every 10 minutes
    const id = setInterval(fetchWeather, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  if (!KEY) {
    return (
      <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border">
        <div className="text-sm text-gray-500">Weather: API key not configured</div>
      </div>
    );
  }

  if (loading || !weather)
    return (
      <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border">
        <div className="text-sm text-gray-500">Loading weather…</div>
      </div>
    );

  const temp = Math.round(weather.main.temp);
  const desc = weather.weather?.[0]?.description || "";
  const city = weather.name;

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold">{city}</div>
          <div className="text-sm text-gray-500">{desc}</div>
        </div>
        <div className="text-2xl font-bold">{temp}°C</div>
      </div>
    </div>
  );
}
