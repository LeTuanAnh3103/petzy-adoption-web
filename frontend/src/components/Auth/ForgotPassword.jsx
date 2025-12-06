// frontend/src/components/Auth/ForgotPassword.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);

  const heroImages = [
    "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1517423440428-a5a00ad493e8?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1508672019048-805c876b67e2?auto=format&fit=crop&w=1400&q=80",
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  useEffect(() => {
    document.body.classList.add("auth-page");
    return () => {
      document.body.classList.remove("auth-page");
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || "Something went wrong");
      }

      setMessage(data.msg); // Hiển thị thông báo thành công từ server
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
        {/* Header (Back to Login Button) */}
        <div className="auth-toggle">
          <Link to="/login" className="toggle-btn inactive">
            ← Back to Login
          </Link>
        </div>

        <h2
          style={{
            textAlign: "center",
            marginBottom: "10px",
            fontSize: "22px",
          }}
        >
          Forgot Your Password?
        </h2>
        <p
          style={{
            textAlign: "center",
            color: "#64748b",
            fontSize: "13px",
            marginBottom: "20px",
          }}
        >
          No worries! Enter your email below and we'll send you a reset link.
        </p>

        {message && <div className="success-alert">{message}</div>}
        {error && <div className="error-alert">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="submit-btn">
            SEND RESET LINK
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
