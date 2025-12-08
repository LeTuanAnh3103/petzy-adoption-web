// frontend/src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import axios from "axios";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { SocketProvider } from "./context/SocketContext.jsx"; // 1. Import SocketProvider
import "./i18n"; // Import i18n
// import './index.css'; // Đảm bảo bạn dùng CSS chung (App.css)

// Centralize API base URL for both fetch and axios
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

axios.defaults.baseURL = API_BASE;
axios.interceptors.request.use((config) => {
  if (config.url?.startsWith("http://localhost:5000")) {
    config.url = config.url.replace("http://localhost:5000", API_BASE);
  } else if (config.url && !config.url.startsWith("http")) {
    config.baseURL = API_BASE;
  }
  return config;
});

// Patch fetch to swap localhost with API_BASE and prefix relative URLs
const originalFetch = window.fetch;
window.fetch = (input, init) => {
  let url = input;
  if (typeof url === "string") {
    if (url.startsWith("http://localhost:5000")) {
      url = url.replace("http://localhost:5000", API_BASE);
    } else if (url.startsWith("/")) {
      url = `${API_BASE}${url}`;
    }
  }
  return originalFetch(url, init);
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* AuthProvider phải bọc ngoài cùng */}
    <AuthProvider>
      {/* 2. Bọc App bằng SocketProvider (phải nằm BÊN TRONG AuthProvider) */}
      <SocketProvider>
        <App />
      </SocketProvider>
    </AuthProvider>
  </React.StrictMode>
);
