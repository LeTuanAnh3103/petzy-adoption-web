// frontend/src/context/AuthContext.jsx
import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserFromToken = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const response = await fetch("http://localhost:5000/api/auth/me", {
            headers: { "x-auth-token": token },
          });
          const data = await response.json();
          if (!response.ok) throw new Error("Invalid token");
          setUser(data);
        } catch (error) {
          localStorage.removeItem("token");
        }
      }
      setLoading(false);
    };
    loadUserFromToken();
  }, []);

  const login = (token) => {
    localStorage.setItem("token", token);
    const loadUserAfterLogin = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/auth/me", {
          headers: { "x-auth-token": token },
        });
        const data = await response.json();
        setUser(data);
      } catch (error) {
        console.error("Failed to load user after login", error);
      }
    };
    loadUserAfterLogin();
  };

  // SỬA LỖI: Xóa `Maps` khỏi hàm logout
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const updateUserData = (newUserData) => {
    setUser(newUserData);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, loading, updateUserData }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
