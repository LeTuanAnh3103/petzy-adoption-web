// frontend/src/components/Auth/Login.jsx
import React, { useState, useContext, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../../context/AuthContext";
import API_BASE_URL from "../../config/api";
import { Eye, EyeOff } from "lucide-react";
import heroBg from "../../assets/BG.png";
import corgi from "../../assets/corgi.jpg";
import golden from "../../assets/golden-retriever.jpg";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  // Thêm state cho checkbox Remember me (cho giống UI)
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    document.body.classList.add("auth-page");
    return () => {
      document.body.classList.remove("auth-page");
    };
  }, []);

  useEffect(() => {
    const urlError = searchParams.get("error");
    if (urlError === "banned") {
      setError(t("loginPage.banned", { defaultValue: "Tài khoản bị khóa." }));
    }
  }, [searchParams, t]);

  const heroImages = [heroBg, corgi, golden];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to login");

      // Store token with remember me flag
      const tokenData = {
        token: data.token,
        rememberMe: rememberMe,
        loginTime: new Date().getTime(),
      };
      localStorage.setItem("authToken", JSON.stringify(tokenData));

      login(data.token);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-container">
      {/* Background Slideshow */}
      <div className="background-slider">
        {heroImages.map((img, idx) => (
          <div
            key={idx}
            className={`bg-slide ${idx === currentSlide ? "active" : ""}`}
            style={{ backgroundImage: `url(${img})` }}
          />
        ))}
        <div className="bg-overlay"></div>
      </div>

      {/* Main Card */}
      <div className="login-card">
        {/* Header Buttons (Login / Register Toggle) */}
        <div className="auth-toggle">
          <span className="toggle-btn active">Login</span>
          <Link to="/register" className="toggle-btn inactive">
            Register
          </Link>
        </div>

        {error && <div className="error-alert">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="eye-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Remember Me & Forgot Password Row */}
          <div className="form-actions">
            <label className="remember-me">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>

            <Link to="/forgot-password" className="forgot-link">
              Forgot Password?
            </Link>
          </div>

          <button type="submit" className="submit-btn">
            LOG IN
          </button>
        </form>

        {/* Social Icons Footer */}
        <div className="social-footer">
          <a
            href={`${API_BASE_URL.replace("/api", "")}/api/auth/google`}
            className="social-link google"
          >
            {/* Icon Google đơn giản hóa màu xám để giống ảnh footer */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" />
            </svg>
          </a>
          <a
            href={`${API_BASE_URL.replace("/api", "")}/api/auth/facebook`}
            className="social-link facebook"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
            </svg>
          </a>
          {/* Thêm icon quả táo nếu muốn giống hệt ảnh, dù chưa có link */}
          <div className="social-link apple">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-1.62 4.09-1.34 1.48.24 2.58.91 3.27 1.95-3.08 1.49-2.52 6.13.56 7.34-.31.89-.71 1.77-1.35 2.59-1.07 1.35-2.09 1.58-1.65 1.69zM12.03 5.39c.6-1.55 2.1-2.5 3.57-2.39.29 1.75-1.12 3.66-3.57 2.39z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
