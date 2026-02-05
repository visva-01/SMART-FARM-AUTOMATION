// frontend/src/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000", // <- ensure this is your backend port (config.PORT)
  headers: {
    "Content-Type": "application/json"
  },
  // Allow cross-site cookies if your backend sets cookies (optional)
  withCredentials: true
});

export default api;
