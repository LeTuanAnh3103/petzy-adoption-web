// frontend/src/components/Auth/Login.jsx
import React, { useState, useContext, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../../context/AuthContext";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const { t } = useTranslation();

  // 1. Dùng hook để đọc tham số trên URL
  const [searchParams] = useSearchParams();

  // 2. Kiểm tra lỗi từ URL (dành cho Google/Facebook login thất bại)
  useEffect(() => {
    const urlError = searchParams.get("error");
    if (urlError === "banned") {
      setError(
        t("loginPage.banned", {
          defaultValue:
            "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.",
        })
      );
    }
  }, [searchParams, t]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        // Nếu server trả về lỗi (sai pass, bị ban), hiển thị lỗi đó
        throw new Error(data.msg || "Failed to login");
      }

      // Gọi hàm login từ context để cập nhật trạng thái toàn cục
      login(data.token);

      // Chuyển hướng về trang chủ sau khi đăng nhập thành công
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-container">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>{t("loginPage.welcomeBack", { defaultValue: "Welcome Back!" })}</h2>

        {/* 3. Hiển thị lỗi (từ API hoặc từ URL) */}
        {error && <p className="error-message">{error}</p>}

        <div className="form-group">
          <label htmlFor="email">
            {t("loginPage.emailLabel", { defaultValue: "Email" })}
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group password-group">
          <label htmlFor="password">
            {t("loginPage.passwordLabel", { defaultValue: "Password" })}
          </label>
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowPassword(!showPassword)}
          >
            <i className={showPassword ? "fas fa-eye-slash" : "fas fa-eye"}></i>
          </button>
        </div>
        <div className="form-options">
          <Link to="/forgot-password">
            {t("loginPage.forgotPassword", {
              defaultValue: "Forgot Password?",
            })}
          </Link>
        </div>
        <button type="submit" className="submit-button">
          {t("header.login", { defaultValue: "Login" })}
        </button>
        <div className="social-login">
          <p>
            {t("loginPage.orContinueWith", {
              defaultValue: "Or continue with",
            })}
          </p>
          <a
            href="http://localhost:5000/api/auth/google"
            className="social-button google"
          >
            <i className="fab fa-google"></i> Google
          </a>
          {/* Bạn có thể thêm nút Facebook ở đây nếu muốn */}
          {/* <a href="http://localhost:5000/api/auth/facebook" className="social-button facebook">
            <i className="fab fa-facebook"></i> Facebook
          </a> */}
        </div>
        <p className="redirect-link">
          {t("loginPage.noAccount", { defaultValue: "Don't have an account?" })}{" "}
          <Link to="/register">
            {t("loginPage.signUp", { defaultValue: "Sign Up" })}
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
