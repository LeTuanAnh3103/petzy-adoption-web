import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { SOCKET_URL, apiUrl } from "../config/api";
import {
  Menu,
  Bell,
  Search,
  UserRound,
  LogOut,
  Lock,
  Edit3,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { io } from "socket.io-client";

const AdminHeader = ({ onToggleSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const dropdownRef = useRef(null);
  const notificationRef = useRef(null);
  const socketRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const initials = user?.name ? user.name.trim().charAt(0).toUpperCase() : "A";
  const displayName = user?.name || "Admin";

  // Setup Socket.IO for real-time notifications
  useEffect(() => {
    if (user?.role === "admin") {
      socketRef.current = io(SOCKET_URL);

      socketRef.current.on("connect", () => {
        console.log("[Socket.IO] Connected to server");
        socketRef.current.emit("join_admin_room");
      });

      socketRef.current.on("admin_notification", (data) => {
        console.log("[Socket.IO] New notification:", data);
        // Fetch updated count immediately
        fetchNotificationCount();
      });

      return () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
        }
      };
    }
  }, [user]);

  // Fetch notification count function
  const fetchNotificationCount = async () => {
    const token = localStorage.getItem("token");
    const lastViewed = localStorage.getItem("notificationLastViewed");
    try {
      const response = await fetch(
        apiUrl("/admin/notification-count") +
          (lastViewed ? `?since=${lastViewed}` : ""),
        {
          headers: { "x-auth-token": token },
        }
      );
      if (response.ok) {
        const data = await response.json();
        setNotificationCount(data.count || 0);
      }
    } catch (error) {
      console.error("Failed to fetch notification count:", error);
    }
  };

  // Fetch notification count
  useEffect(() => {
    fetchNotificationCount();
    // Still poll every 30 seconds as backup
    const interval = setInterval(fetchNotificationCount, 30000);

    // Refetch when user returns to tab
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchNotificationCount();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Fetch notification details
  const fetchNotificationDetails = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        apiUrl("/admin/notifications"),
        {
          headers: { "x-auth-token": token },
        }
      );
      if (response.ok) {
        const data = await response.json();
        setNotifications(data || []);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  };

  const handleNotificationClick = () => {
    setNotificationOpen((v) => !v);
    if (!notificationOpen) {
      fetchNotificationDetails();
      // Save current timestamp and reset count
      localStorage.setItem("notificationLastViewed", new Date().toISOString());
      setNotificationCount(0);
    }
  };

  // Lấy tên trang hiện tại từ path
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === "/admin/dashboard") return "Dashboard";
    if (path === "/admin/users") return "Users";
    if (path === "/admin/all-pets") return "Pet Management";
    if (path === "/admin/pending-pets") return "Pet Approval";
    if (path === "/admin/feedback") return "Feedback";
    if (path === "/admin/care-guides") return "Care Guides";
    if (path === "/admin/qa-moderation") return "Q&A Moderation";
    if (path === "/admin/reports") return "Reports";
    if (path === "/admin/adoption-requests") return "Quản lý Yêu cầu Nhận nuôi";
    if (path === "/admin/profile") return "Profile";
    return "Home";
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
      if (
        notificationRef.current &&
        !notificationRef.current.contains(e.target)
      ) {
        setNotificationOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate("/admin/login");
  };

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button
          className="admin-icon-button"
          type="button"
          onClick={() => onToggleSidebar && onToggleSidebar()}
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>

        <div className="admin-breadcrumb">
          <span className="admin-breadcrumb-title">{getPageTitle()}</span>
          <div className="admin-breadcrumb-trail">
            <Link to="/admin/dashboard" className="admin-breadcrumb-link">
              Home
            </Link>
            <span className="admin-breadcrumb-separator">&gt;</span>
            <span className="admin-breadcrumb-current">{getPageTitle()}</span>
          </div>
        </div>

        <div className="admin-search">
          <Search size={18} />
          <input type="text" placeholder="Search" aria-label="Search" />
        </div>
      </div>

      <div className="admin-header-right">
        <div ref={notificationRef} style={{ position: "relative" }}>
          <button
            className="admin-icon-button has-badge"
            type="button"
            aria-label="Notifications"
            title={`${notificationCount} new notifications`}
            onClick={handleNotificationClick}
          >
            <Bell size={20} />
            {notificationCount > 0 && (
              <span className="admin-badge-number">
                {notificationCount > 99 ? "99+" : notificationCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <div className="admin-notification-dropdown">
              <div className="admin-notification-header">
                <h4>Notifications</h4>
                <span className="notification-count">
                  {notificationCount} new
                </span>
              </div>
              <div className="admin-notification-list">
                {notifications.length > 0 ? (
                  notifications.map((notif) => (
                    <Link
                      key={notif._id}
                      to={notif.link}
                      className="admin-notification-item"
                      onClick={() => setNotificationOpen(false)}
                    >
                      <div className="notification-content">
                        {notif.type && (
                          <span className="notification-badge">
                            {notif.type}
                          </span>
                        )}
                        <p className="notification-title">{notif.title}</p>
                        <p className="notification-description">
                          {notif.description}
                        </p>
                        <span className="notification-time">{notif.time}</span>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="admin-notification-empty">
                    <p>No new notifications</p>
                  </div>
                )}
              </div>
              <Link
                to="/admin/pending-pets"
                className="admin-notification-footer"
                onClick={() => setNotificationOpen(false)}
              >
                View all pending items
              </Link>
            </div>
          )}
        </div>

        <div ref={dropdownRef}>
          <button
            className="admin-avatar"
            type="button"
            title={displayName}
            onClick={() => setOpen((v) => !v)}
          >
            <UserRound size={18} />
            <span className="admin-avatar-initials">{initials}</span>
          </button>

          {open && (
            <div className="admin-avatar-dropdown">
              <div className="admin-avatar-info">
                <div className="admin-avatar-name">{displayName}</div>
                <div className="admin-avatar-role">{user?.role || "admin"}</div>
              </div>
              <button
                type="button"
                className="admin-dropdown-item"
                onClick={() => {
                  setOpen(false);
                  navigate("/admin/profile");
                }}
              >
                <Edit3 size={16} />
                <span>Change name</span>
              </button>
              <button
                type="button"
                className="admin-dropdown-item"
                onClick={() => {
                  setOpen(false);
                  navigate("/admin/profile#password");
                }}
              >
                <Lock size={16} />
                <span>Change password</span>
              </button>
              <button
                type="button"
                className="admin-dropdown-item danger"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
