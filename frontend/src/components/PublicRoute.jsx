// frontend/src/components/PublicRoute.jsx
import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const PublicRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  // Trong khi đang kiểm tra trạng thái đăng nhập, chưa hiển thị gì cả
  if (loading) {
    return <div>Loading...</div>; // Hoặc một spinner
  }

  // Nếu có user (đã đăng nhập), chuyển hướng họ về trang phù hợp
  if (user) {
    // Nếu đang ở trang admin login và là admin, chuyển về admin dashboard
    if (location.pathname === "/admin/login" && user.role === "admin") {
      return (
        <Navigate to="/admin/dashboard" state={{ from: location }} replace />
      );
    }
    // Các trường hợp khác, chuyển về trang chủ
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Nếu chưa đăng nhập, cho phép hiển thị component con (Login, Register...)
  return children;
};

export default PublicRoute;
