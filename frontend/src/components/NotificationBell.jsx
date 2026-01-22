// frontend/src/components/NotificationBell.jsx
// Version: 2.0 - With category icons and smart navigation
import React, { useEffect, useState, useRef } from "react";
import { useNotification } from "../hooks/useNotification";
import { useTranslation } from "react-i18next";
import "./NotificationBell.css";

export const NotificationBell = () => {
  const {
    notifications,
    unreadCount,
    fetchUnreadCount,
    markAsRead,
    deleteNotification,
  } = useNotification();
  const { t } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Load unread count on mount
  useEffect(() => {
    fetchUnreadCount();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isOpen]);

  const handleBellClick = () => {
    setIsOpen(!isOpen);
  };

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      markAsRead(notification._id);
    }

    // Điều hướng dựa trên loại thông báo
    if (notification.type && notification.type.includes("adoption_request")) {
      // Adoption request notifications được gửi cho chủ vật nuôi
      // Redirect đến /profile với tab adoption-requests
      window.location.href = "/profile?tab=adoption-requests";
    } else if (notification.type === "message_received") {
      window.location.href = "/chat";
    } else if (notification.actionUrl) {
      window.location.href = notification.actionUrl;
    }
  };

  // Hàm lấy category (phân loại) của thông báo
  const getNotificationCategory = (type) => {
    console.log("🏷️ getNotificationCategory called with type:", type); // Trigger reload
    if (!type) {
      // Nếu không có type, try phân loại dựa trên message
      return "other";
    }
    if (type.includes("adoption_request")) return "adoption";
    if (type === "message_received") return "message";
    if (type.includes("admin_alert") || type.includes("system_alert"))
      return "system";
    return "other";
  };

  // Hàm lấy icon cho mỗi category
  const getCategoryIcon = (category) => {
    switch (category) {
      case "adoption":
        return "📋"; // Adoption request
      case "message":
        return "💬"; // Message
      case "system":
        return "⚙️"; // System alert
      default:
        return "🔔"; // General notification
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "urgent":
        return "#dc3545";
      case "high":
        return "#fd7e14";
      case "normal":
        return "#0d6efd";
      case "low":
        return "#6c757d";
      default:
        return "#0d6efd";
    }
  };

  return (
    <div className="notification-bell-container" ref={containerRef}>
      <button
        className="notification-bell"
        onClick={handleBellClick}
        aria-label={t("notification.title", { defaultValue: "Thông báo" })}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>

        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>{t("notification.title", { defaultValue: "Thông báo" })}</h3>
            <button
              className="close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Đóng"
            >
              ×
            </button>
          </div>

          <div className="notification-list">
            {notifications.length === 0 ? (
              <div className="empty-notifications">
                <p>
                  {t("notification.empty", {
                    defaultValue: "Không có thông báo",
                  })}
                </p>
              </div>
            ) : (
              notifications.slice(0, 10).map((notification) => {
                console.log("🔍 Notification object:", notification); // Debug
                const category = getNotificationCategory(notification.type);
                const icon = getCategoryIcon(category);
                return (
                  <div
                    key={notification._id}
                    className={`notification-item ${
                      !notification.isRead ? "unread" : ""
                    } notification-${category}`}
                    style={{
                      borderLeft: `4px solid ${getPriorityColor(
                        notification.priority
                      )}`,
                    }}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="notification-content">
                      <div className="notification-header-row">
                        <span className="notification-category-icon">
                          {icon}
                        </span>
                        <h4>{notification.title}</h4>
                      </div>
                      <p>{notification.message}</p>
                      <small className="notification-time">
                        {new Date(notification.createdAt).toLocaleString(
                          "vi-VN"
                        )}
                      </small>
                    </div>

                    <button
                      className="delete-notification-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notification._id);
                      }}
                      aria-label="Xóa"
                    >
                      ×
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {notifications.length > 10 && (
            <div className="notification-footer">
              <a href="/notifications">
                {t("notification.viewAll", {
                  defaultValue: "Xem tất cả thông báo",
                })}{" "}
                →
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
