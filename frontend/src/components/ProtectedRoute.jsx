// frontend/src/components/ProtectedRoute.jsx
import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

// 1. Thêm prop "adminOnly"
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return null; // Hoặc spinner
  }

  // 2. Kiểm tra đăng nhập trước tiên
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Nếu route này cần Admin, kiểm tra vai trò
  if (adminOnly && user.role !== "admin") {
    // Nếu user không phải admin, đá về trang chủ
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // 4. Nếu mọi thứ OK, cho phép truy cập
  return children;
};

export default ProtectedRoute;
