// frontend/src/components/Header.jsx
import React, { useContext, useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket.js";
import LanguageSwitcher from "./LanguageSwitcher";
import {
  Bell,
  Menu,
  X,
  FileText,
  MessageCircle,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-toastify"; // Đảm bảo đã import toast

// Hàm helper xử lý link ảnh an toàn
const getSafeImageUrl = (url) => {
  if (!url)
    return "https://res.cloudinary.com/dho7cgmhk/image/upload/v1707289700/default-avatar_kx2hg5.jpg";
  return url.startsWith("http") ? url : `http://localhost:3000${url}`;
};

const Header = () => {
  const { t } = useTranslation();
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const { socket } = useSocket();

  // --- STATE ---
  const [unreadCount, setUnreadCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Logic xử lý scroll header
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

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  // 1. Hàm lấy số lượng tin chưa đọc
  const fetchUnreadCount = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const response = await fetch(
        "http://localhost:3000/api/chat/unread-count",
        { headers: { "x-auth-token": token } }
      );
      const data = await response.json();
      if (response.ok) setUnreadCount(data.count);
    } catch (err) {
      console.error("Failed to fetch unread count", err);
    }
  };

  // 2. Hàm lấy danh sách thông báo cũ từ API
  const fetchNotifications = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const response = await fetch("http://localhost:3000/api/notifications", {
        headers: { "x-auth-token": token },
      });
      const responseData = await response.json();

      if (response.ok) {
        if (responseData.success && Array.isArray(responseData.data)) {
          setNotifications(responseData.data);
        } else if (Array.isArray(responseData)) {
          setNotifications(responseData);
        }
      }
    } catch (err) {
      console.log("Chưa có API lấy thông báo hoặc lỗi mạng");
    }
  };

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      fetchNotifications();
    }
  }, [user]);

  // --- LOGIC SOCKET.IO & NOTIFICATION ---
  useEffect(() => {
    if (!socket || !user) return;

    socket.emit("join_room", user._id);

    const handleNewNotification = (data) => {
      console.log("🔥 [SOCKET RAW DATA]:", data);

      // --- CẬP NHẬT SỐ LƯỢNG ---
      if (data.unreadCount !== undefined) {
        setUnreadCount(data.unreadCount);
      } else {
        setUnreadCount((prev) => prev + 1);
      }

      // --- CẬP NHẬT DANH SÁCH ---
      const newNotifObject = data.notification || data;
      setNotifications((prevList) => {
        // Kiểm tra trùng ID trong danh sách (tránh hiện 2 dòng trong list dropdown)
        if (
          newNotifObject._id &&
          prevList.some((n) => n._id === newNotifObject._id)
        ) {
          return prevList;
        }
        return [newNotifObject, ...prevList];
      });

      const notifContent = data.notification || data;

      // Tạo ID duy nhất cho thông báo này
      // Nếu socket gửi 2 lần cùng 1 nội dung -> ID giống nhau -> Toastify sẽ tự chặn cái thứ 2
      const uniqueToastId =
        notifContent._id || `toast-${notifContent.message}-${Date.now()}`;

      let avatarToShow = "";
      // Bell icon hover color
      // You can move this to your CSS file if preferred
      if (notifContent.petImage) {
        avatarToShow = notifContent.petImage;
      } else if (notifContent.sender && notifContent.sender.avatarUrl) {
        avatarToShow = notifContent.sender.avatarUrl;
      } else if (
        typeof notifContent.senderId === "object" &&
        notifContent.senderId?.avatarUrl
      ) {
        avatarToShow = notifContent.senderId.avatarUrl;
      } else {
        avatarToShow =
          "https://res.cloudinary.com/dho7cgmhk/image/upload/v1707289700/default-avatar_kx2hg5.jpg";
      }

      const handleNotificationClick = () => {
        if (notifContent.conversationId) {
          navigate("/chat", {
            state: { conversationId: notifContent.conversationId },
          });
        } else if (notifContent.relatedResource?.resourceId) {
          if (
            notifContent.type === "pet_post_approved" ||
            notifContent.type === "pet_post_rejected"
          ) {
            navigate(`/pet/${notifContent.relatedResource.resourceId}`);
          } else {
            navigate(`/chat`, {
              state: {
                conversationId: notifContent.relatedResource.resourceId,
              },
            });
          }
        } else if (notifContent.actionUrl) {
          navigate(notifContent.actionUrl);
        }
      };

      // GỌI TOAST VỚI THUỘC TÍNH toastId
      toast(
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <img
            src={getSafeImageUrl(avatarToShow)}
            alt="notification-img"
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "8px",
              objectFit: "cover",
              flexShrink: 0,
              border: "1px solid #eee",
              backgroundColor: "#f9f9f9",
            }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "https://res.cloudinary.com/dho7cgmhk/image/upload/v1707289700/default-avatar_kx2hg5.jpg";
            }}
          />
          <div>
            <strong
              style={{
                display: "block",
                fontSize: "14px",
                marginBottom: "4px",
              }}
            >
              {notifContent.title || "Thông báo mới"}
            </strong>
            <span
              style={{
                fontSize: "13px",
                color: "#555",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {notifContent.message}
            </span>
          </div>
        </div>,
        {
          position: "top-right",
          autoClose: 5000,
          onClick: handleNotificationClick,
          toastId: uniqueToastId, // <--- DÒNG NÀY SẼ CHẶN TOAST TRÙNG LẶP TUYỆT ĐỐI
        }
      );
    };

    socket.on("new_notification", handleNewNotification);
    return () => {
      socket.off("new_notification", handleNewNotification);
    };
  }, [socket, user, navigate]);

  useEffect(() => {
    if (!socket) return;
    const handleReceiveMessage = (message) => {
      if (message.recipient === user._id) {
        fetchUnreadCount();
      }
    };
    socket.on("receive_message", handleReceiveMessage);
    return () => socket.off("receive_message", handleReceiveMessage);
  }, [socket, user]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getImageUrl = (url) => {
    if (!url)
      return "https://res.cloudinary.com/dho7cgmhk/image/upload/v1707289700/default-avatar_kx2hg5.jpg";
    return url.startsWith("http") ? url : `http://localhost:3000${url}`;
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
          <NavLink to="/chat" onClick={() => setIsMobileMenuOpen(false)}>
            {t("header.chat")}
          </NavLink>
        </nav>
      </div>

      <div className="header-right">
        <LanguageSwitcher />
        {user ? (
          <div className="user-menu">
            <div
              className="notification-bell-wrapper"
              style={{
                position: "relative",
                marginRight: "15px",
                cursor: "pointer",
              }}
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell
                size={20}
                // 1. Xóa prop color="white" đi để CSS có thể can thiệp
                // 2. Thêm className để nhận style từ file CSS
                className={`bell-icon ${isScrolled ? "scrolled" : ""}`}
              />
              {unreadCount > 0 && (
                <span
                  className="inbox-badge"
                  style={{
                    position: "absolute",
                    top: "-5px",
                    right: "-8px",
                    background: "red",
                    color: "white",
                    borderRadius: "50%",
                    padding: "2px 5px",
                    fontSize: "10px",
                    fontWeight: "bold",
                  }}
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
              {showNotifications && (
                <div
                  className="notification-dropdown"
                  style={{
                    position: "absolute",
                    top: "45px",
                    right: "-10px",
                    width: "350px",
                    backgroundColor: "white",
                    boxShadow: "0px 8px 24px rgba(0,0,0,0.15)",
                    borderRadius: "12px",
                    zIndex: 1000,
                    border: "1px solid #f0f0f0",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div
                    style={{
                      display: "flex",
                      borderBottom: "1px solid #eee",
                      padding: "12px 16px",
                    }}
                  >
                    <h3
                      style={{ margin: 0, fontSize: "16px", fontWeight: "600" }}
                    >
                      {t("notification.title", { defaultValue: "Thông báo" })}
                    </h3>
                  </div>
                  <div style={{ maxHeight: "400px", overflowY: "auto" }}>
                    {(() => {
                      const filteredList = notifications;
                      if (filteredList.length === 0) {
                        return (
                          <div
                            style={{
                              padding: "30px",
                              textAlign: "center",
                              color: "#888",
                            }}
                          >
                            {t("notification.empty", {
                              defaultValue: "Không có thông báo mới.",
                            })}
                          </div>
                        );
                      }

                      const getCategoryInfo = (type) => {
                        if (!type)
                          return {
                            icon: Bell,
                            color: "#999",
                            label: t("notification.labels.general", {
                              defaultValue: "Thông báo",
                            }),
                          };
                        if (type.includes("adoption_request"))
                          return {
                            icon: FileText,
                            color: "#ff9800",
                            label: t("notification.labels.adoption", {
                              defaultValue: "Đơn nhận nuôi",
                            }),
                          };
                        if (type === "message_received")
                          return {
                            icon: MessageCircle,
                            color: "#2196f3",
                            label: t("notification.labels.message", {
                              defaultValue: "Tin nhắn",
                            }),
                          };
                        if (
                          type.includes("admin_alert") ||
                          type.includes("system_alert")
                        )
                          return {
                            icon: AlertCircle,
                            color: "#f44336",
                            label: t("notification.labels.alert", {
                              defaultValue: "Cảnh báo",
                            }),
                          };
                        return {
                          icon: Bell,
                          color: "#999",
                          label: t("notification.labels.general", {
                            defaultValue: "Thông báo",
                          }),
                        };
                      };

                      return filteredList.map((notif, index) => {
                        let senderData = notif.sender;
                        if (!senderData && typeof notif.senderId === "object")
                          senderData = notif.senderId;
                        const senderName =
                          senderData?.name ||
                          t("notification.hiddenUser", {
                            defaultValue: "Người dùng ẩn",
                          });
                        const avatarUrl =
                          senderData?.avatarUrl ||
                          notif.petImage ||
                          "https://res.cloudinary.com/dho7cgmhk/image/upload/v1707289700/default-avatar_kx2hg5.jpg";

                        const categoryInfo = getCategoryInfo(notif.type);
                        const CategoryIcon = categoryInfo.icon;

                        return (
                          <div
                            key={index}
                            style={{
                              padding: "12px",
                              borderBottom: "1px solid #f0f0f0",
                              display: "flex",
                              gap: "12px",
                              alignItems: "flex-start",
                              cursor: "pointer",
                              backgroundColor: notif.isRead
                                ? "#fff"
                                : "#f8f8f8",
                              transition: "background 0.2s",
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                "#f0f0f0")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                notif.isRead ? "#fff" : "#f8f8f8")
                            }
                            onClick={() => {
                              if (notif.conversationId) {
                                navigate("/chat", {
                                  state: {
                                    conversationId: notif.conversationId,
                                  },
                                });
                              } else if (
                                notif.type === "adoption_request_received" &&
                                notif.relatedResource?.resourceType ===
                                  "adoption_request" &&
                                notif.relatedResource?.resourceId
                              ) {
                                navigate("/profile?tab=adoption-requests");
                              } else if (notif.actionUrl) {
                                navigate(notif.actionUrl);
                              }
                            }}
                          >
                            <img
                              src={getSafeImageUrl(avatarUrl)}
                              style={{
                                width: "44px",
                                height: "44px",
                                borderRadius: "50%",
                                objectFit: "cover",
                                border: "1px solid #eee",
                              }}
                              alt="avatar"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src =
                                  "https://res.cloudinary.com/dho7cgmhk/image/upload/v1707289700/default-avatar_kx2hg5.jpg";
                              }}
                            />
                            <div style={{ flex: 1 }}>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  marginBottom: "4px",
                                }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                  }}
                                >
                                  <CategoryIcon
                                    size={18}
                                    color={categoryInfo.color}
                                  />
                                  <strong
                                    style={{ fontSize: "14px", color: "#333" }}
                                  >
                                    {senderName}
                                  </strong>
                                </div>
                                <span
                                  style={{ fontSize: "11px", color: "#999" }}
                                >
                                  {new Date(
                                    notif.createdAt || Date.now()
                                  ).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>
                              <p
                                style={{
                                  margin: 0,
                                  fontSize: "13px",
                                  color: "#555",
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                }}
                              >
                                {notif.message || notif.content}
                              </p>
                              <span style={{ fontSize: "10px", color: "#bbb" }}>
                                {new Date(
                                  notif.createdAt || Date.now()
                                ).toLocaleDateString("vi-VN")}
                              </span>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}
            </div>
            <div className="user-icon-wrapper">
              <img
                src={getImageUrl(user.avatarUrl)}
                alt={user.name}
                className="header-avatar-icon"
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
          <NavLink to="/login" className="login-link">
            {t("header.login")}
          </NavLink>
        )}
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
