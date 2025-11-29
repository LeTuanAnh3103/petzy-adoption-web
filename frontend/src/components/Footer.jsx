import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <div className="footer-logo">
            <img
              src="/src/assets/paw.png"
              alt="Petzy"
              className="footer-logo-image"
            />
            <h3>Petzy</h3>
          </div>
          <p className="footer-description">
            {t("footer.description", {
              defaultValue:
                "Kết nối những tâm hồn yêu thương với những người bạn bốn chân đáng yêu.",
            })}
          </p>
        </div>

        <div className="footer-section">
          <h4>{t("footer.quickLinks", { defaultValue: "Liên kết nhanh" })}</h4>
          <ul className="footer-links">
            <li>
              <Link to="/">{t("nav.home", { defaultValue: "Trang chủ" })}</Link>
            </li>
            <li>
              <Link to="/adopt">
                {t("nav.adopt", { defaultValue: "Nhận nuôi" })}
              </Link>
            </li>
            <li>
              <Link to="/surrender">
                {t("nav.surrender", { defaultValue: "Cho nuôi" })}
              </Link>
            </li>
            <li>
              <Link to="/donate">
                {t("nav.donate", { defaultValue: "Ủng hộ" })}
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>{t("footer.support", { defaultValue: "Hỗ trợ" })}</h4>
          <ul className="footer-links">
            <li>
              <Link to="/about">
                {t("footer.about", { defaultValue: "Về chúng tôi" })}
              </Link>
            </li>
            <li>
              <Link to="/contact">
                {t("footer.contact", { defaultValue: "Liên hệ" })}
              </Link>
            </li>
            <li>
              <Link to="/faq">
                {t("footer.faq", { defaultValue: "Câu hỏi thường gặp" })}
              </Link>
            </li>
            <li>
              <Link to="/privacy">
                {t("footer.privacy", { defaultValue: "Chính sách bảo mật" })}
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>{t("footer.contact", { defaultValue: "Liên hệ" })}</h4>
          <ul className="footer-contact">
            <li>
              <i className="fas fa-envelope"></i>
              <a href="mailto:info@petzy.com">info@petzy.com</a>
            </li>
            <li>
              <i className="fas fa-phone"></i>
              <a href="tel:+84123456789">+84 123 456 789</a>
            </li>
            <li>
              <i className="fas fa-map-marker-alt"></i>
              <span>Hà Nội, Việt Nam</span>
            </li>
          </ul>
          <div className="footer-social">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fab fa-facebook"></i>
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fab fa-instagram"></i>
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fab fa-twitter"></i>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          &copy; {new Date().getFullYear()} Petzy.{" "}
          {t("footer.rights", {
            defaultValue: "Tất cả các quyền được bảo lưu.",
          })}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
