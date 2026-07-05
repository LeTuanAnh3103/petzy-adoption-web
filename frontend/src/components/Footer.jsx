import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Instagram,
  Twitter,
} from "lucide-react";

const Footer = () => {
  const { t, i18n } = useTranslation();

  // Helper function for bilingual text
  const bilingual = (key, viDefault, enDefault) => {
    return i18n.language === "vi" ? viDefault : enDefault;
  };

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
            {bilingual(
              "footer.description",
              "Kết nối những tâm hồn yêu thương với những người bạn bốn chân đáng yêu.",
              "Connecting loving hearts with adorable four-legged friends."
            )}
          </p>
        </div>

        <div className="footer-section">
          <h4>
            {bilingual("footer.quickLinks", "Liên kết nhanh", "Quick Links")}
          </h4>
          <ul className="footer-links">
            <li>
              <Link to="/">{bilingual("nav.home", "Trang chủ", "Home")}</Link>
            </li>
            <li>
              <Link to="/adopt">
                {bilingual("nav.adopt", "Nhận nuôi", "Adopt")}
              </Link>
            </li>
            <li>
              <Link to="/surrender">
                {bilingual("nav.surrender", "Cho nuôi", "Surrender")}
              </Link>
            </li>
            <li>
              <Link to="/donate">
                {bilingual("nav.donate", "Ủng hộ", "Donate")}
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>{bilingual("footer.support", "Hỗ trợ", "Support")}</h4>
          <ul className="footer-links">
            <li>
              <Link to="/about">
                {bilingual("footer.about", "Về chúng tôi", "About Us")}
              </Link>
            </li>
            <li>
              <Link to="/contact">
                {bilingual("footer.contact", "Liên hệ", "Contact")}
              </Link>
            </li>
            <li>
              <Link to="/faq">
                {bilingual("footer.faq", "Câu hỏi thường gặp", "FAQ")}
              </Link>
            </li>
            <li>
              <Link to="/privacy">
                {bilingual(
                  "footer.privacy",
                  "Chính sách bảo mật",
                  "Privacy Policy"
                )}
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>{bilingual("footer.contact", "Liên hệ", "Contact")}</h4>
          <ul className="footer-contact">
            <li>
              <Mail size={16} />
              <a href="mailto:tuananha3k61@gmail.com">
                tuananha3k61@gmail.com
              </a>
            </li>
            <li>
              <Phone size={16} />
              <a href="tel:0704461290">0704461290</a>
            </li>
            <li>
              <MapPin size={16} />
              <span>
                {bilingual(
                  "footer.location",
                  "Đà Nẵng, Việt Nam",
                  "Da Nang, Vietnam"
                )}
              </span>
            </li>
          </ul>
          <div className="footer-social">
            <a
              href="https://www.facebook.com/letuananh31032003?locale=vi_VN"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Facebook size={20} />
            </a>
            <a
              href="https://www.instagram.com/letuananh31032003/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram size={20} />
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          &copy; {new Date().getFullYear()} Petzy.{" "}
          {bilingual(
            "footer.rights",
            "Tất cả các quyền được bảo lưu.",
            "All rights reserved."
          )}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
