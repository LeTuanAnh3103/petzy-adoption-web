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
  const socket = useSocket();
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
        "http://localhost:5000/api/chat/unread-count",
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
    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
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
        <NavLink to="/" className="header__logo">
          <img src={PawImage} alt="Petzy Logo" className="logo-image" />
          PETZY
        </NavLink>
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
          {/* SỬA 3: Xóa "Post Pet" ở đây vì nó chỉ dành cho user đã đăng nhập */}
          {/* <NavLink to="/create-post" ... /> */}
        </nav>
      </div>

      <div className="header-right">
        <LanguageSwitcher />
        {user ? (
          <div className="user-menu">
            <span className="welcome-message">
              {/* SỬA 4: Dùng hàm getLastName */}
              {t("header.welcome", { name: getLastName(user.name) })}
            </span>
            <NavLink to="/inbox" className="inbox-link">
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
