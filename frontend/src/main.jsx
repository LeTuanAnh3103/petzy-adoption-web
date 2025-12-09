// frontend/src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { SocketProvider } from "./context/SocketContext.jsx"; // 1. Import SocketProvider
import "./i18n"; // Import i18n
// import './index.css'; // Đảm bảo bạn dùng CSS chung (App.css)
import "leaflet/dist/leaflet.css";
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
