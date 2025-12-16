// frontend/src/pages/NotificationsPage.jsx
import React, { useEffect, useState } from "react";
import { useNotification } from "../hooks/useNotification";
import "../styles/NotificationsPage.css";

export const NotificationsPage = () => {
  const {
    notifications,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
  } = useNotification();

  const [currentPage, setCurrentPage] = useState(1);
  const [filterType, setFilterType] = useState(null);
  const [filterRead, setFilterRead] = useState(null);

  useEffect(() => {
    fetchNotifications(currentPage);
  }, [currentPage]);

  const filteredNotifications = notifications.filter((n) => {
    if (filterType && n.type !== filterType) return false;
    if (filterRead !== null && n.isRead !== filterRead) return false;
    return true;
  });

  const notificationTypes = {
    adoption_request_received: "Đơn xin nuôi mới",
    adoption_request_approved: "Đơn xin nuôi được duyệt",
    adoption_request_rejected: "Đơn xin nuôi bị từ chối",
    adoption_follow_up_reminder: "Nhắc nhở theo dõi",
    qa_question_answered: "Câu hỏi được trả lời",
    qa_answer_marked_helpful: "Câu trả lời hữu ích",
    pet_post_approved: "Bài viết được duyệt",
    pet_post_rejected: "Bài viết bị từ chối",
    message_received: "Tin nhắn mới",
    feedback_response: "Phản hồi feedback",
    pet_adopted: "Chú chó/mèo được nhận nuôi",
    admin_alert: "Cảnh báo từ admin",
    system_alert: "Cảnh báo hệ thống",
  };

  return (
    <div className="notifications-page">
      <div className="notifications-container">
        <div className="notifications-header">
          <h1>Thông báo</h1>
          {notifications.some((n) => !n.isRead) && (
            <button className="btn-primary" onClick={markAllAsRead}>
              Đánh dấu tất cả là đã đọc
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="notifications-filters">
          <div className="filter-group">
            <label>Loại thông báo:</label>
            <select
              value={filterType || ""}
              onChange={(e) => setFilterType(e.target.value || null)}
            >
              <option value="">Tất cả</option>
              {Object.entries(notificationTypes).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Trạng thái:</label>
            <select
              value={filterRead === null ? "" : filterRead}
              onChange={(e) =>
                setFilterRead(
                  e.target.value === "" ? null : e.target.value === "true"
                )
              }
            >
              <option value="">Tất cả</option>
              <option value="false">Chưa đọc</option>
              <option value="true">Đã đọc</option>
            </select>
          </div>

          {filteredNotifications.length > 0 && (
            <button className="btn-danger" onClick={deleteAllNotifications}>
              Xóa tất cả
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="notifications-list">
          {filteredNotifications.length === 0 ? (
            <div className="empty-state">
              <p>Không có thông báo</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <div
                key={notification._id}
                className={`notification-card ${
                  !notification.isRead ? "unread" : ""
                }`}
              >
                <div className="notification-card-content">
                  <div className="notification-card-header">
                    <h3>{notification.title}</h3>
                    <span className={`priority-badge ${notification.priority}`}>
                      {notification.priority}
                    </span>
                  </div>

                  <p>{notification.message}</p>

                  <div className="notification-card-footer">
                    <small>
                      {new Date(notification.createdAt).toLocaleString("vi-VN")}
                    </small>
                    <small className="notification-type">
                      {notificationTypes[notification.type] ||
                        notification.type}
                    </small>
                  </div>
                </div>

                <div className="notification-card-actions">
                  {!notification.isRead && (
                    <button
                      className="btn-small"
                      onClick={() => markAsRead(notification._id)}
                    >
                      Đánh dấu đã đọc
                    </button>
                  )}

                  {notification.actionUrl && (
                    <a
                      href={notification.actionUrl}
                      className="btn-small btn-primary"
                    >
                      Xem chi tiết
                    </a>
                  )}

                  <button
                    className="btn-small btn-danger"
                    onClick={() => deleteNotification(notification._id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
