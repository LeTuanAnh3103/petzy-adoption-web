import { apiUrl } from "../config/api";
// frontend/src/pages/AdminFeedback.jsx
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Mail, Phone } from "lucide-react";
import AdminNav from "../components/AdminNav";
import AdminHeader from "../components/AdminHeader";
// import './AdminFeedback.css'; // Đã chuyển CSS sang App.css

const AdminFeedback = () => {
  const { t } = useTranslation();
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFeedback = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(apiUrl("/admin/feedback"), {
        headers: { "x-auth-token": token },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to fetch");
      setFeedbackList(data);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const handleMarkAsRead = async (id) => {
    const token = localStorage.getItem("token");
    try {
      await fetch(apiUrl(`/admin/feedback/${id}/read`), {
        method: "PUT",
        headers: { "x-auth-token": token },
      });
      fetchFeedback(); // Tải lại danh sách
    } catch (err) {
      console.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="admin-loading-overlay">
        <div className="admin-loading-spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <>
      <AdminHeader />
      <div className="admin-layout">
        <AdminNav />
        <div className="admin-content">
          <h2>{t("admin.feedback", { defaultValue: "Hòm thư Góp ý" })}</h2>
          <div className="feedback-list">
            {feedbackList.length === 0 ? (
              <p>
                {t("admin.noFeedback", { defaultValue: "Không có góp ý nào." })}
              </p>
            ) : (
              feedbackList.map((fb) => (
                // === CẤU TRÚC MỚI ĐÃ SẮP XẾP LẠI ===
                <div
                  key={fb._id}
                  className={`feedback-item ${fb.isRead ? "is-read" : ""}`}
                >
                  {/* Phần Header: Tên và Ngày tháng */}
                  <div className="feedback-header">
                    <strong>{fb.fullName}</strong>{" "}
                    {/* Sửa từ fb.name thành fb.fullName */}
                    <small>{new Date(fb.createdAt).toLocaleString()}</small>
                  </div>

                  {/* Phần Thông tin liên hệ: Email và SĐT */}
                  <div className="feedback-contact-info">
                    {fb.email && (
                      <span>
                        <Mail size={16} /> {fb.email}
                      </span>
                    )}
                    {fb.phone && (
                      <span>
                        <Phone size={16} /> {fb.phone}
                      </span>
                    )}
                  </div>

                  {/* Nội dung tin nhắn */}
                  <p className="feedback-message">{fb.message}</p>

                  {/* Nút hành động */}
                  {!fb.isRead && (
                    <button
                      onClick={() => handleMarkAsRead(fb._id)}
                      className="btn-mark-read"
                    >
                      {t("admin.markAsRead", {
                        defaultValue: "Đánh dấu đã đọc",
                      })}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminFeedback;
