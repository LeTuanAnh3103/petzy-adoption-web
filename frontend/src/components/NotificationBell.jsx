// frontend/src/components/NotificationBell.jsx
import React, { useEffect, useState } from "react";
import { useNotification } from "../hooks/useNotification";
import "./NotificationBell.css";

export const NotificationBell = () => {
  const {
    notifications,
    unreadCount,
    fetchUnreadCount,
    markAsRead,
    deleteNotification,
  } = useNotification();

  const [isOpen, setIsOpen] = useState(false);

  // Load unread count on mount
  useEffect(() => {
    fetchUnreadCount();
  }, []);

  const handleBellClick = () => {
    setIsOpen(!isOpen);
  };

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      markAsRead(notification._id);
    }

    if (notification.actionUrl) {
      window.location.href = notification.actionUrl;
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
    <div className="notification-bell-container">
      <button
        className="notification-bell"
        onClick={handleBellClick}
        aria-label="Thông báo"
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
            <h3>Thông báo</h3>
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
                <p>Không có thông báo</p>
              </div>
            ) : (
              notifications.slice(0, 10).map((notification) => (
                <div
                  key={notification._id}
                  className={`notification-item ${
                    !notification.isRead ? "unread" : ""
                  }`}
                  style={{
                    borderLeft: `4px solid ${getPriorityColor(
                      notification.priority
                    )}`,
                  }}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-content">
                    <h4>{notification.title}</h4>
                    <p>{notification.message}</p>
                    <small className="notification-time">
                      {new Date(notification.createdAt).toLocaleString("vi-VN")}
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
              ))
            )}
          </div>

          {notifications.length > 10 && (
            <div className="notification-footer">
              <a href="/notifications">Xem tất cả thông báo →</a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
