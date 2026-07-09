// frontend/src/context/AuthContext.jsx
import React, { createContext, useState, useEffect } from "react";
import API_BASE_URL from "../config/api";
import { getMockAuthUser, isMockToken } from "../mock/authMockData";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // 1. THÊM STATE TOKEN (Khởi tạo từ localStorage để có dữ liệu ngay lập tức)
  const [token, setToken] = useState(
    () => localStorage.getItem("token") || null
  );

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserFromToken = async () => {
      // Check new authToken format first (with remember me)
      const authTokenStr = localStorage.getItem("authToken");
      let foundToken = null; // Đổi tên biến local để tránh nhầm với state token
      let rememberMe = false;
      let loginTime = null;

      if (authTokenStr) {
        try {
          const authTokenData = JSON.parse(authTokenStr);
          foundToken = authTokenData.token;
          rememberMe = authTokenData.rememberMe;
          loginTime = authTokenData.loginTime;

          // Check if remember me expired (30 days)
          if (rememberMe && loginTime) {
            const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
            if (new Date().getTime() - loginTime > thirtyDaysMs) {
              localStorage.removeItem("authToken");
              foundToken = null;
            }
          }
        } catch (err) {
          console.error("Failed to parse authToken");
        }
      }

      // Fallback to old token format
      if (!foundToken) {
        foundToken = localStorage.getItem("token");
      }

      // 2. CẬP NHẬT STATE TOKEN NẾU TÌM THẤY
      if (foundToken) {
        setToken(foundToken); // Cập nhật state để SocketContext nhận được

        if (isMockToken(foundToken)) {
          setUser(getMockAuthUser(foundToken));
          setLoading(false);
          return;
        }

        try {
          const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: { "x-auth-token": foundToken },
          });
          const data = await response.json();
          if (!response.ok) throw new Error("Invalid token");
          setUser(data);
        } catch (error) {
          // Token lỗi -> Xóa sạch
          localStorage.removeItem("token");
          localStorage.removeItem("authToken");
          setToken(null);
          setUser(null);
        }
      } else {
        // Không tìm thấy token -> Đảm bảo state rỗng
        setToken(null);
      }
      setLoading(false);
    };
    loadUserFromToken();
  }, []);

  const login = (newToken) => {
    // Đổi tên tham số thành newToken cho rõ
    // 3. CẬP NHẬT STATE TOKEN KHI LOGIN
    localStorage.setItem("token", newToken);
    setToken(newToken);

    const loadUserAfterLogin = async () => {
      if (isMockToken(newToken)) {
        setUser(getMockAuthUser(newToken));
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: { "x-auth-token": newToken },
        });
        const data = await response.json();
        setUser(data);
      } catch (error) {
        console.error("Failed to load user after login", error);
      }
    };
    loadUserAfterLogin();
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");

    // 4. RESET STATE TOKEN KHI LOGOUT
    setToken(null);
    setUser(null);
  };

  const updateUserData = (newUserData) => {
    setUser(newUserData);
  };

  return (
    <AuthContext.Provider
      // 5. TRUYỀN TOKEN VÀO PROVIDER (Quan trọng nhất)
      value={{ user, token, login, logout, loading, updateUserData }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
