import { SOCKET_URL } from "../config/api";
// frontend/src/context/SocketContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import io from "socket.io-client";
import { AuthContext } from "./AuthContext.jsx";

// 1. Tạo Context
export const SocketContext = createContext();

// 2. Socket Provider
export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user, token } = useContext(AuthContext);
  console.log("🔍 [SocketContext] Kiểm tra input:", {
    tokenExists: !!token,
    tokenValue: token, // Xem nó có phải null không
    userId: user?._id,
  });
  useEffect(() => {
    // Chỉ kết nối nếu có token hợp lệ
    if (token) {
      const socketUrl = import.meta?.env?.VITE_API_BASE_URL || SOCKET_URL;
      const newSocket = io(socketUrl, {
        auth: { token },
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
        transports: ["websocket", "polling"],
      });

      newSocket.on("connect", () => {
        console.log("✅ Socket connected:", newSocket.id);
        setIsConnected(true);

        // Join personal room to receive targeted events
        if (user?._id) {
          console.log("[SocketContext] emit join_room on connect", {
            userId: user._id,
            socketId: newSocket.id,
          });
          newSocket.emit("join_room", user._id);
        }
      });

      newSocket.on("disconnect", () => {
        console.log("❌ Socket disconnected");
        setIsConnected(false);
      });

      newSocket.on("connect_error", (error) => {
        console.error("❌ Socket connection error:", error.message || error);
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [token]); // Chỉ phụ thuộc vào token

  // Ensure joining room when user changes while socket is connected
  useEffect(() => {
    if (socket && socket.connected && user?._id) {
      console.log(`🚀 [CLIENT DEBUG] Socket Connected: ${socket.id}`);
      console.log(
        `📤 [CLIENT DEBUG] Emitting 'join_room' for User ID:`,
        user._id
      );

      // Gửi lệnh join
      socket.emit("join_room", user._id);
    } else {
      console.log("⚠️ [CLIENT DEBUG] Waiting for connection...", {
        socketExists: !!socket,
        connected: socket?.connected,
        userId: user?._id,
      });
    }
  }, [socket, user, socket?.connected]);

  const value = {
    socket,
    isConnected,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};
