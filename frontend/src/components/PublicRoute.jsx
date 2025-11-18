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

  // Nếu có user (đã đăng nhập), chuyển hướng họ về trang chủ
  if (user) {
    // `replace` sẽ thay thế trang /login trong lịch sử trình duyệt,
    // giúp người dùng không bị kẹt khi bấm nút "Back"
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Nếu chưa đăng nhập, cho phép hiển thị component con (Login, Register...)
  return children;
};

export default PublicRoute;
