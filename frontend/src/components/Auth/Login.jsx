// frontend/src/components/Auth/Login.jsx
import React, { useState, useContext, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../../context/AuthContext";
import { Eye, EyeOff } from "lucide-react";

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

      // User thường về trang chủ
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
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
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
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>{" "}
            Google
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
        <p
          className="redirect-link"
          style={{ marginTop: "8px", fontSize: "13px" }}
        >
          <Link to="/admin/login" style={{ color: "#6b7280" }}>
            Admin Login →
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
