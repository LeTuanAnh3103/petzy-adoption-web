import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import API_BASE_URL from "../../config/api";
import authCatPanel from "../../assets/auth-cat-panel.png";
import "./Login.css";

const authBaseUrl = API_BASE_URL.replace("/api", "");

const AuthLayout = ({
  activeView,
  title,
  subtitle,
  children,
  error,
  success,
}) => {
  const { t } = useTranslation();

  return (
    <main className="petzy-auth">
      <section className="petzy-auth__shell" aria-label={title}>
        <div className="petzy-auth__visual" aria-hidden="true">
          <img src={authCatPanel} alt="" className="petzy-auth__image" />
        </div>

        <div className="petzy-auth__content">
          <Link to="/" className="petzy-auth__back">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{t("auth.back")}</span>
          </Link>

          <div className="petzy-auth__card">
            <header className="petzy-auth__header">
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </header>

            <nav className="petzy-auth__tabs" aria-label={t("auth.switchMode")}>
              <Link
                to="/login"
                className={`petzy-auth__tab ${
                  activeView === "login" ? "is-active" : ""
                }`}
                aria-current={activeView === "login" ? "page" : undefined}
              >
                {t("auth.login")}
              </Link>
              <Link
                to="/register"
                className={`petzy-auth__tab ${
                  activeView === "register" ? "is-active" : ""
                }`}
                aria-current={activeView === "register" ? "page" : undefined}
              >
                {t("auth.register")}
              </Link>
            </nav>

            {error && <div className="petzy-auth__alert is-error">{error}</div>}
            {success && (
              <div className="petzy-auth__alert is-success">{success}</div>
            )}

            {children}

            <div className="petzy-auth__separator">
              <span>{t("auth.or")}</span>
            </div>

            <div className="petzy-auth__socials">
              <a
                href={`${authBaseUrl}/api/auth/google`}
                className="petzy-auth__social"
                aria-label={t("auth.continueWithGoogle")}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06L5.84 9.9C6.71 7.3 9.14 5.38 12 5.38z"
                  />
                </svg>
              </a>
              <a
                href={`${authBaseUrl}/api/auth/facebook`}
                className="petzy-auth__social"
                aria-label={t("auth.continueWithFacebook")}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#1877F2"
                    d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.03 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.96h-1.51c-1.49 0-1.96.93-1.96 1.89v2.27h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z"
                  />
                </svg>
              </a>
              <button
                type="button"
                className="petzy-auth__social"
                aria-label={t("auth.appleUnavailable")}
                disabled
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M16.36 1.43c0 1.12-.41 2.12-1.22 2.99-.86.92-1.9 1.45-3 1.35-.13-1.08.43-2.22 1.2-3.02.84-.9 2.24-1.55 3.02-1.32zM20.67 17.42c-.59 1.34-.88 1.94-1.64 3.12-1.06 1.63-2.55 3.66-4.39 3.68-1.64.02-2.06-1.07-4.29-1.06-2.22.01-2.69 1.08-4.33 1.06-1.84-.02-3.24-1.85-4.3-3.48-2.97-4.55-3.28-9.89-1.45-12.73 1.3-2.01 3.35-3.19 5.28-3.19 1.96 0 3.2 1.08 4.82 1.08 1.58 0 2.53-1.08 4.8-1.08 1.72 0 3.54.94 4.83 2.56-4.25 2.33-3.56 8.4.67 10.04z"
                  />
                </svg>
              </button>
            </div>
          </div>

          <p className="petzy-auth__copyright">{t("auth.copyright")}</p>
        </div>
      </section>
    </main>
  );
};

export default AuthLayout;
