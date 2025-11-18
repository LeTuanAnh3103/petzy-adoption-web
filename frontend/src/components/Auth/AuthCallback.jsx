// frontend/src/components/Auth/AuthCallback.jsx
import React, { useEffect, useContext } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      login(token); // Gọi hàm login từ context để lưu token và cập nhật state
      navigate("/"); // Chuyển hướng về trang chủ
    } else {
      // Xử lý lỗi nếu không có token
      navigate("/login", { state: { error: "Google login failed." } });
    }
  }, [searchParams, login, navigate]);

  return <div>Loading...</div>; // Hiển thị tạm thời trong khi xử lý
};

export default AuthCallback;
