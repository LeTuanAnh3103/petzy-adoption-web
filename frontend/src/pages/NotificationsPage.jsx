// frontend/src/pages/NotificationsPage.jsx
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNotification } from "../hooks/useNotification";
import "../styles/NotificationsPage.css";

export const NotificationsPage = () => {
  const { t, i18n } = useTranslation();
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

  const notificationTypes = [
    "adoption_request_received",
    "adoption_request_approved",
    "adoption_request_rejected",
    "adoption_follow_up_reminder",
    "qa_question_answered",
    "qa_answer_marked_helpful",
    "pet_post_approved",
    "pet_post_rejected",
    "message_received",
    "feedback_response",
    "pet_adopted",
    "admin_alert",
    "system_alert",
  ];

  return (
    <div className="notifications-page">
      <div className="notifications-container">
        <div className="notifications-header">
          <h1>{t("notification.title")}</h1>
          {notifications.some((n) => !n.isRead) && (
            <button className="btn-primary" onClick={markAllAsRead}>
              {t("notification.markAllRead")}
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="notifications-filters">
          <div className="filter-group">
            <label>{t("notification.type")}</label>
            <select
              value={filterType || ""}
              onChange={(e) => setFilterType(e.target.value || null)}
            >
              <option value="">{t("notification.all")}</option>
              {notificationTypes.map((key) => (
                <option key={key} value={key}>
                  {t(`notification.types.${key}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>{t("notification.status")}</label>
            <select
              value={filterRead === null ? "" : filterRead}
              onChange={(e) =>
                setFilterRead(
                  e.target.value === "" ? null : e.target.value === "true"
                )
              }
            >
              <option value="">{t("notification.all")}</option>
              <option value="false">{t("notification.unread")}</option>
              <option value="true">{t("notification.read")}</option>
            </select>
          </div>

          {filteredNotifications.length > 0 && (
            <button className="btn-danger" onClick={deleteAllNotifications}>
              {t("notification.deleteAll")}
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="notifications-list">
          {filteredNotifications.length === 0 ? (
            <div className="empty-state">
              <p>{t("notification.empty")}</p>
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
                      {new Date(notification.createdAt).toLocaleString(i18n.language)}
                    </small>
                    <small className="notification-type">
                      {t(`notification.types.${notification.type}`)}
                    </small>
                  </div>
                </div>

                <div className="notification-card-actions">
                  {!notification.isRead && (
                    <button
                      className="btn-small"
                      onClick={() => markAsRead(notification._id)}
                    >
                      {t("notification.markRead")}
                    </button>
                  )}

                  {notification.actionUrl && (
                    <a
                      href={notification.actionUrl}
                      className="btn-small btn-primary"
                    >
                      {t("notification.viewDetails")}
                    </a>
                  )}

                  <button
                    className="btn-small btn-danger"
                    onClick={() => deleteNotification(notification._id)}
                  >
                    {t("notification.delete")}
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
