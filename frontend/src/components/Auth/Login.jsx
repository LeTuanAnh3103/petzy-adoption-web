import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import API_BASE_URL from "../../config/api";
import AuthLayout from "./AuthLayout";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    document.body.classList.add("auth-page");
    return () => document.body.classList.remove("auth-page");
  }, []);

  useEffect(() => {
    if (searchParams.get("error") === "banned") {
      setError(t("auth.errors.banned"));
    }
  }, [searchParams, t]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || t("auth.errors.loginFailed"));
      }

      localStorage.setItem(
        "authToken",
        JSON.stringify({
          token: data.token,
          rememberMe,
          loginTime: new Date().getTime(),
        })
      );

      login(data.token);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthLayout
      activeView="login"
      title={t("auth.loginTitle")}
      subtitle={t("auth.loginSubtitle")}
      error={error}
    >
      <form onSubmit={handleSubmit} className="petzy-auth__form">
        <label className="petzy-auth__field">
          <span>{t("auth.email")}</span>
          <div className="petzy-auth__input">
            <Mail size={18} aria-hidden="true" />
            <input
              type="email"
              name="email"
              placeholder={t("auth.emailPlaceholder")}
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>
        </label>

        <label className="petzy-auth__field">
          <span>{t("auth.password")}</span>
          <div className="petzy-auth__input">
            <LockKeyhole size={18} aria-hidden="true" />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder={t("auth.passwordPlaceholder")}
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="petzy-auth__icon-btn"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={
                showPassword ? t("auth.hidePassword") : t("auth.showPassword")
              }
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        <div className="petzy-auth__actions">
          <label className="petzy-auth__remember">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            <span>{t("auth.rememberMe")}</span>
          </label>

          <Link to="/forgot-password" className="petzy-auth__link">
            {t("auth.forgotPassword")}
          </Link>
        </div>

        <button type="submit" className="petzy-auth__submit">
          {t("auth.login")}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Login;
