// frontend/src/components/Header.jsx
import React, { useContext, useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket.js";
import LanguageSwitcher from "./LanguageSwitcher";
import PawImage from "../assets/paw.png";
import { Bell, Menu, X } from "lucide-react";

const Header = () => {
  const { t } = useTranslation();
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const { socket } = useSocket();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Detect scroll để thêm class "scrolled"
  useEffect(() => {
    const handleScroll = () => {
      const forceScrolled =
        location.pathname.startsWith("/chat") ||
        location.pathname.startsWith("/profile") ||
        location.pathname.startsWith("/login") ||
        location.pathname.startsWith("/register") ||
        location.pathname.startsWith("/forgot-password") ||
        location.pathname.startsWith("/qa") ||
        location.pathname.startsWith("/services") ||
        location.pathname.startsWith("/admin");
      if (forceScrolled) {
        setIsScrolled(true);
        return;
      }
      setIsScrolled(window.scrollY > 50);
    };

    // Initialize once and on route change
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  const fetchUnreadCount = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const response = await fetch(
        "http://localhost:3000/api/chat/unread-count",
        {
          headers: { "x-auth-token": token },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setUnreadCount(data.count);
      }
    } catch (err) {
      console.error("Failed to fetch unread count", err);
    }
  };
  // 5. Tải số lượng khi component mount (nếu đã đăng nhập)
  useEffect(() => {
    if (user) {
      fetchUnreadCount();
    }
  }, [user]); // Chạy lại khi user thay đổi

  // 6. Lắng nghe tin nhắn mới (real-time)
  useEffect(() => {
    if (!socket) return;

    // Khi nhận được tin nhắn mới, tải lại số lượng
    const handleReceiveMessage = (message) => {
      // Chỉ tăng nếu tin nhắn đó là gửi cho mình
      if (message.recipient === user._id) {
        fetchUnreadCount();
      }
    };

    socket.on("receive_message", handleReceiveMessage);

    return () => socket.off("receive_message", handleReceiveMessage);
  }, [socket, user]); // Chạy lại khi socket hoặc user thay đổi

  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  const getImageUrl = (url) => {
    if (!url) return ""; // Trả về rỗng nếu không có url
    return url.startsWith("http") ? url : `http://localhost:3000${url}`;
  };
  // --- SỬA 2: Thêm hàm lấy tên cuối ---
  /**
   * Lấy tên cuối từ một chuỗi tên đầy đủ.
   * Ví dụ: "Nguyễn Mạnh Trường Đạt" -> "Đạt"
   */
  const getLastName = (fullName) => {
    if (!fullName || fullName.trim() === "") {
      return "User"; // Trả về 'User' nếu tên không có
    }
    const parts = fullName.split(" ");
    return parts[parts.length - 1]; // Lấy phần tử cuối cùng
  };

  return (
    <header className={`header ${isScrolled ? "scrolled" : ""}`}>
      <div className="header-left">
        <header className="petzy-header">
          <a href="/" className="logo-container" aria-label="PETZY Homepage">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 280 80"
              className="petzy-logo-svg"
            >
              <defs>
                <linearGradient
                  id="heroGradient"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="16%" stopColor="#F6912F" />
                  <stop offset="100%" stopColor="#F45E3D" />
                </linearGradient>
              </defs>
              <title>PETZY Logo</title>
              <path d="M90.8,39.4c0,13.1-9.5,22.8-23.6,24.5V80H42.6V4.2h25.1C80.3,4.2,90.8,14.8,90.8,39.4z M67.2,33 c-1.7-2.9-5.6-3.8-8.7-2s-3.8,5.6-2,8.7c1.7,2.9,5.6,3.8,8.7,2C68.3,39.8,69,36,67.2,33z M54.4,30c-1.3-2.3-4.3-3-6.7-1.6 c-2.3,1.3-3,4.3-1.6,6.7c1.3,2.3,4.3,3,6.7,1.6C55.2,35.4,55.8,32.4,54.4,30z M76.4,38.2c-1.3-2.3-4.3-3-6.7-1.6 c-2.3,1.3-3,4.3-1.6,6.7c1.3,2.3,4.3,3,6.7,1.6C77.2,43.6,77.9,40.5,76.4,38.2z M65.4,46c-2.7,0-5.1,1.3-6.5,3.4 c-2,2.9-1.7,7.3,1.4,10.1c2.7,2.4,7.6,2.4,10.3,0c3.1-2.7,3.4-7.2,1.4-10.1C70.5,47.3,68.1,46,65.4,46z" />
              <path d="M140.7,61.2v18.8h-43V4.2h41.8v18.8h-17.2v8.7h15.6v17.8h-15.6v11.8H140.7z" />
              <path d="M167.9,23V80h-25.9V23h-15.8V4.2h57.4V23H167.9z" />
              <path d="M229.7,61.2v18.8H187V62l22.1-39h-20.8V4.2h40.3v17L207.7,61.2H229.7z" />
              <path d="M256.6,49v31h-25.9V49l-18.5-44.8h26.9l5.4,17.6l5.2-17.6h25.6L256.6,49z" />
            </svg>
          </a>
        </header>
        <nav className={`header__nav ${isMobileMenuOpen ? "mobile-open" : ""}`}>
          <NavLink to="/" onClick={() => setIsMobileMenuOpen(false)}>
            {t("header.home")}
          </NavLink>
          <NavLink to="/adopt" onClick={() => setIsMobileMenuOpen(false)}>
            {t("header.adopt")}
          </NavLink>
          <NavLink to="/care-guides" onClick={() => setIsMobileMenuOpen(false)}>
            {t("header.careGuides", { defaultValue: "Care Guides" })}
          </NavLink>
          <NavLink to="/qa" onClick={() => setIsMobileMenuOpen(false)}>
            {t("header.communityQA", { defaultValue: "Community Q&A" })}
          </NavLink>
          {/* <NavLink to="/match-me">{t("header.findMatch")}</NavLink>*/}
          <NavLink to="/donate" onClick={() => setIsMobileMenuOpen(false)}>
            {t("header.support")}
          </NavLink>
          <NavLink
            to="/create-post"
            className="create-post-link"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            {t("header.postPet")}
          </NavLink>

          <NavLink to="/services" onClick={() => setIsMobileMenuOpen(false)}>
            {t("header.services")}
          </NavLink>

          {/* SỬA 3: Xóa "Post Pet" ở đây vì nó chỉ dành cho user đã đăng nhập */}
          {/* <NavLink to="/create-post" ... /> */}
        </nav>
      </div>

      <div className="header-right">
        <LanguageSwitcher />
        {user ? (
          <div className="user-menu">
            <NavLink to="/chat" className="inbox-link">
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="inbox-badge">{unreadCount}</span>
              )}
            </NavLink>
            <div className="user-icon-wrapper">
              <img
                src={getImageUrl(user.avatarUrl)}
                alt={user.name}
                className="header-avatar-icon" // Class mới cho avatar
              />
              <div className="dropdown-content">
                <NavLink to="/profile">
                  {t("header.myProfile", { defaultValue: "My Profile" })}
                </NavLink>
                {user.role === "admin" && (
                  <NavLink to="/admin/dashboard">Admin Dashboard</NavLink>
                )}
                <button onClick={handleLogout} className="logout-button">
                  {t("header.logout")}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <NavLink
            to="/login"
            className="login-link"
            // SỬA 5: Xóa style inline (đã có trong Header.css)
          >
            {t("header.login")}
          </NavLink>
        )}

        {/* Mobile menu toggle */}
        <button
          className="mobile-menu-toggle"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  );
};

export default Header;
