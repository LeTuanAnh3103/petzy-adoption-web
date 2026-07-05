import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, LockKeyhole, Mail, User } from "lucide-react";
import API_BASE_URL from "../../config/api";
import AuthLayout from "./AuthLayout";

const initialFormData = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const Register = () => {
  const [formData, setFormData] = useState(initialFormData);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    document.body.classList.add("auth-page");
    return () => document.body.classList.remove("auth-page");
  }, []);

  const { name, email, password, confirmPassword } = formData;

  const handleChange = (event) => {
    const { name: fieldName, value } = event.target;
    setFormData((current) => ({ ...current, [fieldName]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMsg("");

    if (password !== confirmPassword) {
      setError(t("auth.errors.passwordMismatch"));
      return;
    }

    if (password.length < 6) {
      setError(t("auth.errors.passwordLength"));
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || t("auth.errors.registerFailed"));
      }

      setSuccessMsg(t("auth.registerSuccess"));
      setFormData(initialFormData);

      setTimeout(() => {
        navigate(`/verify-email?email=${encodeURIComponent(email)}`);
      }, 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthLayout
      activeView="register"
      title={t("auth.registerTitle")}
      subtitle={t("auth.registerSubtitle")}
      error={error}
      success={successMsg}
    >
      <form onSubmit={handleSubmit} className="petzy-auth__form">
        <label className="petzy-auth__field">
          <span>{t("auth.fullName")}</span>
          <div className="petzy-auth__input">
            <User size={18} aria-hidden="true" />
            <input
              type="text"
              name="name"
              placeholder={t("auth.fullNamePlaceholder")}
              value={name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>
        </label>

        <label className="petzy-auth__field">
          <span>{t("auth.email")}</span>
          <div className="petzy-auth__input">
            <Mail size={18} aria-hidden="true" />
            <input
              type="email"
              name="email"
              placeholder={t("auth.emailPlaceholder")}
              value={email}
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
              value={password}
              onChange={handleChange}
              autoComplete="new-password"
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

        <label className="petzy-auth__field">
          <span>{t("auth.confirmPassword")}</span>
          <div className="petzy-auth__input">
            <LockKeyhole size={18} aria-hidden="true" />
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder={t("auth.confirmPasswordPlaceholder")}
              value={confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="petzy-auth__icon-btn"
              onClick={() => setShowConfirmPassword((current) => !current)}
              aria-label={
                showConfirmPassword
                  ? t("auth.hidePassword")
                  : t("auth.showPassword")
              }
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        <button type="submit" className="petzy-auth__submit">
          {t("auth.register")}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Register;
