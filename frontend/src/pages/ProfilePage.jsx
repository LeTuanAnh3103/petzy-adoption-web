import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import DetailBanner from "../components/DetailBanner.jsx";
import FeedbackModal from "../components/FeedbackModal.jsx";
import { MeetingScheduleModal } from "../components/MeetingScheduleModal.jsx";
import StatusDisplay from "../components/StatusDisplay.jsx";
import {
  User,
  Lock,
  FileText,
  Camera,
  Edit3,
  Package,
  Check,
  X,
  Star,
  Heart,
  AlertCircle,
  Phone,
  Zap,
  Eye,
  Calendar,
} from "lucide-react"; // Import Icon

// Hàm trợ giúp lấy URL ảnh
const getImageUrl = (url) => {
  if (!url) return "https://via.placeholder.com/150"; // Ảnh mặc định nếu chưa có avatar
  return url.startsWith("http") ? url : `http://localhost:3000${url}`;
};

// === COMPONENT CON: SỬA HỒ SƠ ===
const EditProfile = ({ user, onProfileUpdate }) => {
  const { t } = useTranslation();
  const [name, setName] = useState(user.name);
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    const token = localStorage.getItem("token");

    const formData = new FormData();
    formData.append("name", name);
    if (avatarFile) {
      formData.append("avatar", avatarFile);
    }

    try {
      const response = await fetch("http://localhost:3000/api/auth/me", {
        method: "PUT",
        headers: { "x-auth-token": token },
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Update failed");

      setSuccess(
        t("profile.updateSuccess", { defaultValue: "Cập nhật thành công!" })
      );
      onProfileUpdate(data);
      setAvatarFile(null);
      setPreview(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="profile-form-content">
      <h3 className="section-title">
        {t("profile.editProfile", { defaultValue: "Sửa Hồ sơ" })}
      </h3>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* Avatar Section */}
      <div className="avatar-section">
        <div style={{ position: "relative" }}>
          <img
            src={preview || getImageUrl(user.avatarUrl)}
            alt="Avatar"
            className="profile-avatar"
          />
          <label
            htmlFor="avatar-upload"
            style={{
              position: "absolute",
              bottom: "0",
              right: "0",
              background: "#2A9D8F",
              color: "white",
              padding: "8px",
              borderRadius: "50%",
              cursor: "pointer",
              border: "3px solid white",
            }}
          >
            <Camera size={18} />
          </label>
        </div>
        <input
          type="file"
          id="avatar-upload"
          accept="image/*"
          onChange={handleAvatarChange}
          style={{ display: "none" }}
        />
        <p style={{ marginTop: "10px", color: "#888", fontSize: "0.9rem" }}>
          {t("profile.changeAvatar", {
            defaultValue: "Click icon to change avatar",
          })}
        </p>
      </div>

      <div className="form-group">
        <label className="form-label">
          {t("profile.name", { defaultValue: "Tên hiển thị" })}
        </label>
        <input
          type="text"
          className="form-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">
          {t("profile.email", { defaultValue: "Email" })}
        </label>
        <input
          type="email"
          className="form-input"
          value={user.email}
          disabled
          style={{ background: "#f9f9f9", cursor: "not-allowed" }}
        />
      </div>

      <button type="submit" className="btn-save" disabled={loading}>
        {loading
          ? "Wait a moment..."
          : t("profile.save", { defaultValue: "Lưu thay đổi" })}
      </button>
    </form>
  );
};

// === COMPONENT CON: ĐỔI MẬT KHẨU ===
const ChangePassword = () => {
  const { t } = useTranslation();
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (passwords.newPassword.length < 6) {
      return setError(
        t("profile.passLengthError", {
          defaultValue: "Mật khẩu mới phải có ít nhất 6 ký tự",
        })
      );
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      return setError(
        t("profile.passMismatch", { defaultValue: "Mật khẩu mới không khớp" })
      );
    }

    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        "http://localhost:3000/api/auth/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: JSON.stringify({
            oldPassword: passwords.oldPassword,
            newPassword: passwords.newPassword,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.msg || "Failed to change password");

      setSuccess(data.msg);
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3 className="section-title">
        {t("profile.changePassTitle", { defaultValue: "Đổi Mật khẩu" })}
      </h3>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="form-group">
        <label className="form-label">
          {t("profile.oldPass", { defaultValue: "Mật khẩu cũ" })}
        </label>
        <input
          type="password"
          className="form-input"
          name="oldPassword"
          value={passwords.oldPassword}
          onChange={handleChange}
          required
        />
      </div>
      <div className="form-group">
        <label className="form-label">
          {t("profile.newPass", { defaultValue: "Mật khẩu mới" })}
        </label>
        <input
          type="password"
          className="form-input"
          name="newPassword"
          value={passwords.newPassword}
          onChange={handleChange}
          required
        />
      </div>
      <div className="form-group">
        <label className="form-label">
          {t("profile.confirmPass", { defaultValue: "Xác nhận mật khẩu mới" })}
        </label>
        <input
          type="password"
          className="form-input"
          name="confirmPassword"
          value={passwords.confirmPassword}
          onChange={handleChange}
          required
        />
      </div>

      <button type="submit" className="btn-save">
        {t("profile.updatePass", { defaultValue: "Cập nhật Mật khẩu" })}
      </button>
    </form>
  );
};

// === COMPONENT CON: BÀI ĐĂNG CỦA TÔI ===
const MyPosts = ({ userId }) => {
  const { t } = useTranslation();
  const [myPets, setMyPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getImageUrl = (url) =>
    url.startsWith("http") ? url : `http://localhost:3000${url}`;

  useEffect(() => {
    const fetchMyPets = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch("http://localhost:3000/api/pets/myposts", {
          headers: { "x-auth-token": token },
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.msg || "Failed to fetch posts");
        setMyPets(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchMyPets();
  }, [userId]);

  if (loading) return <p>Loading posts...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div>
      <h3 className="section-title">
        {t("profile.myPosts", { defaultValue: "My Pet Posts" })}
      </h3>

      {!myPets.length ? (
        <p>
          {t("profile.noPosts", {
            defaultValue: "You have not posted any pets yet.",
          })}
        </p>
      ) : (
        <table className="posts-table">
          <thead>
            <tr>
              <th>{t("profile.image", { defaultValue: "Image" })}</th>
              <th>{t("profile.name", { defaultValue: "Name" })}</th>
              <th>{t("profile.status", { defaultValue: "Status" })}</th>
              <th>{t("profile.actions", { defaultValue: "Actions" })}</th>
            </tr>
          </thead>
          <tbody>
            {myPets.map((pet) => (
              <tr key={pet._id}>
                <td>
                  <img
                    src={getImageUrl(pet.image_url)}
                    alt={pet.name}
                    className="table-img"
                  />
                </td>
                <td className="table-pet-name">
                  <Link
                    to={`/pet/${pet._id}`}
                    target="_blank"
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    {pet.name}
                  </Link>
                </td>
                <td>
                  <span
                    className={`status-badge ${pet.status
                      ?.toLowerCase()
                      .replace(/\s/g, "-")}`}
                  >
                    {pet.status || "Unknown"}
                  </span>
                </td>
                <td>
                  <Link to={`/edit-pet/${pet._id}`} className="btn-action-edit">
                    {t("profile.edit", { defaultValue: "Edit" })}{" "}
                    <Edit3 size={12} style={{ marginLeft: 4 }} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

// === COMPONENT CON: OWNER ADOPTION REQUESTS ===
const OwnerAdoptionRequestsWidget = ({ userId }) => {
  const { t } = useTranslation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [action, setAction] = useState(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [selectedForFeedback, setSelectedForFeedback] = useState(null);
  const [meetingModalOpen, setMeetingModalOpen] = useState(false);
  const [selectedForMeeting, setSelectedForMeeting] = useState(null);
  const [ratedRequests, setRatedRequests] = useState(new Set());

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    // Check feedback status for each approved request
    checkFeedbackStatus();
  }, [requests]);

  const fetchRequests = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        "http://localhost:3000/api/adoption-requests/owner-requests",
        { headers: { "x-auth-token": token } }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to fetch");
      setRequests(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const checkFeedbackStatus = async () => {
    const token = localStorage.getItem("token");
    const rated = new Set();

    for (const request of requests) {
      if (request.status === "approved" && request.requester?._id) {
        try {
          const response = await fetch(
            `http://localhost:3000/api/adoption-feedback/check/${request.requester._id}`,
            { headers: { "x-auth-token": token } }
          );
          const data = await response.json();
          if (data.hasFeedback) {
            rated.add(request._id);
          }
        } catch (err) {
          console.error("Error checking feedback:", err);
        }
      }
    }
    setRatedRequests(rated);
  };

  const handleReview = async (requestId, status) => {
    const token = localStorage.getItem("token");
    setSubmitting(true);

    console.log("handleReview called with status:", status);

    try {
      const response = await fetch(
        `http://localhost:3000/api/adoption-requests/${requestId}/owner-review`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: JSON.stringify({ status, ownerNote: note }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to update");

      setRequests((prev) =>
        prev.map((req) =>
          req._id === requestId ? { ...req, status, ownerNote: note } : req
        )
      );

      setSelectedRequest(null);
      setAction(null);
      setNote("");
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFeedbackSuccess = () => {
    setFeedbackModalOpen(false);
    if (selectedForFeedback?._id) {
      setRatedRequests((prev) => new Set([...prev, selectedForFeedback._id]));
    }
    setSelectedForFeedback(null);
    fetchRequests();
  };

  const getImageUrl = (url) => {
    if (!url) return "https://via.placeholder.com/100";
    return url.startsWith("http") ? url : `http://localhost:3000${url}`;
  };

  if (loading) return <p>Loading requests...</p>;

  return (
    <div>
      <h3 className="section-title">
        {t("adoption.ownerRequests", { defaultValue: "Yêu cầu nhận nuôi" })}
      </h3>
      {error && <div className="error-message">{error}</div>}
      {requests.length === 0 ? (
        <p style={{ textAlign: "center", color: "#999" }}>
          {t("adoption.noPetRequests", {
            defaultValue: "Bạn chưa có yêu cầu nhận nuôi nào",
          })}
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {requests.map((request) => (
            <div
              key={request._id}
              style={{
                border: "none",
                borderRadius: "16px",
                padding: "24px",
                backgroundColor: "white",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 8px 24px rgba(0, 0, 0, 0.12)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(0, 0, 0, 0.08)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  marginBottom: "16px",
                  alignItems: "flex-start",
                }}
              >
                <img
                  src={getImageUrl(request.requester?.avatarUrl)}
                  alt={request.requester?.name}
                  style={{
                    width: "60px",
                    height: "60px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    cursor: "pointer",
                  }}
                  onClick={() =>
                    (window.location.href = `/user/${request.requester?._id}`)
                  }
                />
                <div style={{ flex: 1 }}>
                  <h4
                    style={{
                      margin: "0 0 4px",
                      fontSize: "1.1rem",
                      color: "#333",
                    }}
                  >
                    {request.requester?.name}
                  </h4>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      color: "#666",
                      fontSize: "0.9rem",
                      margin: "0 0 4px",
                    }}
                  >
                    <Heart size={16} />
                    {request.pet?.name}
                  </div>
                  <p
                    style={{ margin: "0", color: "#999", fontSize: "0.85rem" }}
                  >
                    {new Date(request.createdAt).toLocaleDateString("vi-VN")}
                  </p>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "8px 16px",
                    borderRadius: "25px",
                    fontSize: "0.9rem",
                    fontWeight: "700",
                    letterSpacing: "0.3px",
                    backgroundColor:
                      request.status === "pending"
                        ? "#fff3cd"
                        : request.status === "under_review"
                        ? "#e3f2fd"
                        : request.status === "interview_scheduled"
                        ? "#f3e5f5"
                        : request.status === "approved"
                        ? "#d4edda"
                        : request.status === "adopted"
                        ? "#e0f2f1"
                        : "#f8d7da",
                    color:
                      request.status === "pending"
                        ? "#856404"
                        : request.status === "under_review"
                        ? "#01579b"
                        : request.status === "interview_scheduled"
                        ? "#4a148c"
                        : request.status === "approved"
                        ? "#155724"
                        : request.status === "adopted"
                        ? "#004d40"
                        : "#721c24",
                  }}
                >
                  {request.status === "pending" && (
                    <>
                      <AlertCircle size={14} />
                      {t("adoption.pending", { defaultValue: "Chờ xét duyệt" })}
                    </>
                  )}
                  {request.status === "under_review" && (
                    <>
                      <Eye size={14} />
                      {t("adoption.underReview", {
                        defaultValue: "Đang xem xét",
                      })}
                    </>
                  )}
                  {request.status === "interview_scheduled" && (
                    <>
                      <Calendar size={14} />
                      {t("adoption.interviewScheduled", {
                        defaultValue: "Hẹn phỏng vấn",
                      })}
                    </>
                  )}
                  {request.status === "approved" && (
                    <>
                      <Check size={14} />
                      {t("adoption.approved", { defaultValue: "Đã duyệt" })}
                    </>
                  )}
                  {request.status === "adopted" && (
                    <>
                      <Heart
                        className="heart-adoption"
                        size={14}
                        style={{ verticalAlign: "middle" }}
                      />
                      {t("adoption.adopted", { defaultValue: "Đã nhận nuôi" })}
                    </>
                  )}
                  {request.status === "rejected" && (
                    <>
                      <X size={14} />
                      {t("adoption.rejected", { defaultValue: "Từ chối" })}
                    </>
                  )}
                  {request.status === "admin_approved" && (
                    <>
                      <Check size={14} />
                      Admin duyệt
                    </>
                  )}
                </div>
              </div>

              {/* Reason */}
              <p
                style={{ margin: "12px 0", fontSize: "0.95rem", color: "#333" }}
              >
                <strong style={{ color: "#2a9d8f" }}>
                  {t("adoption.reason", { defaultValue: "Lý do:" })}
                </strong>{" "}
                {request.reason}
              </p>

              {request.ownerNote && (
                <p
                  style={{
                    margin: "12px 0",
                    padding: "12px",
                    backgroundColor: "#fff3cd",
                    borderLeft: "3px solid #f39c12",
                    borderRadius: "4px",
                    fontSize: "0.95rem",
                    color: "#856404",
                  }}
                >
                  <strong>
                    {t("adoption.ownerNote", {
                      defaultValue: "Ghi chú của bạn:",
                    })}
                  </strong>{" "}
                  {request.ownerNote}
                </p>
              )}

              {/* Action Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  marginTop: "16px",
                  flexWrap: "wrap",
                }}
              >
                {["pending", "admin_approved"].includes(request.status) && (
                  <>
                    <button
                      onClick={() => {
                        setSelectedRequest(request._id);
                        setAction("approve");
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        flex: 1,
                        padding: "10px 16px",
                        backgroundColor: "#27ae60",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "0.95rem",
                        fontWeight: "600",
                        transition: "all 0.3s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor = "#229954")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = "#27ae60")
                      }
                    >
                      <Check size={18} /> Chấp nhận
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRequest(request._id);
                        setAction("reject");
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        flex: 1,
                        padding: "10px 16px",
                        backgroundColor: "#e74c3c",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "0.95rem",
                        fontWeight: "600",
                        transition: "all 0.3s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor = "#c0392b")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = "#e74c3c")
                      }
                    >
                      <X size={18} /> Từ chối
                    </button>
                  </>
                )}{" "}
                {request.status === "approved" && (
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      flexDirection: "row",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      onClick={() => {
                        setSelectedForMeeting(request);
                        setMeetingModalOpen(true);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        flex: 1,
                        padding: "8px 14px",
                        backgroundColor: "#00bcd4",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        whiteSpace: "nowrap",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 8px rgba(0, 188, 212, 0.3)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#0097a7";
                        e.currentTarget.style.boxShadow =
                          "0 4px 12px rgba(0, 188, 212, 0.4)";
                        e.currentTarget.style.transform = "translateY(-2px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#00bcd4";
                        e.currentTarget.style.boxShadow =
                          "0 2px 8px rgba(0, 188, 212, 0.3)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      <Phone size={18} />{" "}
                      {t("adoption.contact", { defaultValue: "Liên lạc" })}
                    </button>
                    <button
                      onClick={() => {
                        if (!ratedRequests.has(request._id)) {
                          setSelectedForFeedback(request);
                          setFeedbackModalOpen(true);
                        }
                      }}
                      disabled={ratedRequests.has(request._id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        flex: 1,
                        padding: "8px 14px",
                        backgroundColor: ratedRequests.has(request._id)
                          ? "#ccc"
                          : "#ff9800",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: ratedRequests.has(request._id)
                          ? "not-allowed"
                          : "pointer",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        whiteSpace: "nowrap",
                        transition: "all 0.3s ease",
                        boxShadow: ratedRequests.has(request._id)
                          ? "0 2px 8px rgba(200, 200, 200, 0.3)"
                          : "0 2px 8px rgba(255, 152, 0, 0.3)",
                        opacity: ratedRequests.has(request._id) ? 0.7 : 1,
                      }}
                      onMouseEnter={(e) => {
                        if (!ratedRequests.has(request._id)) {
                          e.currentTarget.style.backgroundColor = "#f57c00";
                          e.currentTarget.style.boxShadow =
                            "0 4px 12px rgba(255, 152, 0, 0.4)";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!ratedRequests.has(request._id)) {
                          e.currentTarget.style.backgroundColor = "#ff9800";
                          e.currentTarget.style.boxShadow =
                            "0 2px 8px rgba(255, 152, 0, 0.3)";
                          e.currentTarget.style.transform = "translateY(0)";
                        }
                      }}
                    >
                      <Star size={18} />{" "}
                      {ratedRequests.has(request._id)
                        ? t("adoption.alreadyRated", {
                            defaultValue: "Đã đánh giá",
                          })
                        : t("adoption.rate", { defaultValue: "Đánh giá" })}
                    </button>
                    <button
                      onClick={async () => {
                        const token = localStorage.getItem("token");
                        try {
                          const response = await fetch(
                            `http://localhost:3000/api/adoption-requests/${request._id}/owner-review`,
                            {
                              method: "PUT",
                              headers: {
                                "Content-Type": "application/json",
                                "x-auth-token": token,
                              },
                              body: JSON.stringify({
                                status: "interview_scheduled",
                                ownerNote: "Đã xác nhận phỏng vấn ứng viên",
                              }),
                            }
                          );
                          if (response.ok) {
                            fetchRequests();
                          }
                        } catch (err) {
                          console.error("Error:", err);
                        }
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        flex: 1,
                        padding: "8px 14px",
                        backgroundColor: "#9C27B0",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        whiteSpace: "nowrap",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 8px rgba(156, 39, 176, 0.3)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#7b1fa2";
                        e.currentTarget.style.boxShadow =
                          "0 4px 12px rgba(156, 39, 176, 0.4)";
                        e.currentTarget.style.transform = "translateY(-2px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#9C27B0";
                        e.currentTarget.style.boxShadow =
                          "0 2px 8px rgba(156, 39, 176, 0.3)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      <Calendar size={18} />{" "}
                      {t("adoption.scheduleInterview", {
                        defaultValue: "Hẹn phỏng vấn",
                      })}
                    </button>
                    <button
                      onClick={async () => {
                        const token = localStorage.getItem("token");
                        try {
                          const response = await fetch(
                            `http://localhost:3000/api/adoption-requests/${request._id}/owner-review`,
                            {
                              method: "PUT",
                              headers: {
                                "Content-Type": "application/json",
                                "x-auth-token": token,
                              },
                              body: JSON.stringify({
                                status: "adopted",
                                ownerNote:
                                  "Đã xác nhận giao thú cưng cho người nhận nuôi",
                              }),
                            }
                          );
                          if (response.ok) {
                            fetchRequests();
                          }
                        } catch (err) {}
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        flex: 1,
                        padding: "8px 14px",
                        backgroundColor: "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        whiteSpace: "nowrap",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 8px rgba(76, 175, 80, 0.3)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#45a049";
                        e.currentTarget.style.boxShadow =
                          "0 4px 12px rgba(76, 175, 80, 0.4)";
                        e.currentTarget.style.transform = "translateY(-2px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#4CAF50";
                        e.currentTarget.style.boxShadow =
                          "0 2px 8px rgba(76, 175, 80, 0.3)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      <Check size={18} />{" "}
                      {t("adoption.confirmTransfer", {
                        defaultValue: "Xác nhận đã trao pet",
                      })}
                    </button>
                  </div>
                )}
                {request.status === "interview_scheduled" && (
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      flexDirection: "row",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      onClick={async () => {
                        const token = localStorage.getItem("token");
                        try {
                          const response = await fetch(
                            `http://localhost:3000/api/adoption-requests/${request._id}/owner-review`,
                            {
                              method: "PUT",
                              headers: {
                                "Content-Type": "application/json",
                                "x-auth-token": token,
                              },
                              body: JSON.stringify({
                                status: "adopted",
                                ownerNote:
                                  "Đã xác nhận giao thú cưng cho người nhận nuôi",
                              }),
                            }
                          );
                          if (response.ok) {
                            fetchRequests();
                          }
                        } catch (err) {}
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        flex: 1,
                        padding: "8px 14px",
                        backgroundColor: "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        whiteSpace: "nowrap",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 8px rgba(76, 175, 80, 0.3)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#45a049";
                        e.currentTarget.style.boxShadow =
                          "0 4px 12px rgba(76, 175, 80, 0.4)";
                        e.currentTarget.style.transform = "translateY(-2px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#4CAF50";
                        e.currentTarget.style.boxShadow =
                          "0 2px 8px rgba(76, 175, 80, 0.3)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      <Check size={18} /> Xác nhận đã trao pet
                    </button>
                    <button
                      onClick={async () => {
                        const token = localStorage.getItem("token");
                        try {
                          const response = await fetch(
                            `http://localhost:3000/api/adoption-requests/${request._id}/owner-review`,
                            {
                              method: "PUT",
                              headers: {
                                "Content-Type": "application/json",
                                "x-auth-token": token,
                              },
                              body: JSON.stringify({
                                status: "rejected",
                                ownerNote: "Từ chối yêu cầu nhận nuôi",
                              }),
                            }
                          );
                          if (response.ok) {
                            fetchRequests();
                          }
                        } catch (err) {
                          console.error("Error:", err);
                        }
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        flex: 1,
                        padding: "8px 14px",
                        backgroundColor: "#e74c3c",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        whiteSpace: "nowrap",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 8px rgba(231, 76, 60, 0.3)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#c0392b";
                        e.currentTarget.style.boxShadow =
                          "0 4px 12px rgba(231, 76, 60, 0.4)";
                        e.currentTarget.style.transform = "translateY(-2px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#e74c3c";
                        e.currentTarget.style.boxShadow =
                          "0 2px 8px rgba(231, 76, 60, 0.3)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      <X size={18} />{" "}
                      {t("adoption.reject", { defaultValue: "Từ chối" })}
                    </button>
                  </div>
                )}
                {request.status === "rejected" && (
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      flexDirection: "row",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      onClick={() => {
                        if (!ratedRequests.has(request._id)) {
                          setSelectedForFeedback(request);
                          setFeedbackModalOpen(true);
                        }
                      }}
                      disabled={ratedRequests.has(request._id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        flex: 1,
                        padding: "8px 14px",
                        backgroundColor: ratedRequests.has(request._id)
                          ? "#ccc"
                          : "#ff9800",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: ratedRequests.has(request._id)
                          ? "not-allowed"
                          : "pointer",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        whiteSpace: "nowrap",
                        transition: "all 0.3s ease",
                        boxShadow: ratedRequests.has(request._id)
                          ? "0 2px 8px rgba(200, 200, 200, 0.3)"
                          : "0 2px 8px rgba(255, 152, 0, 0.3)",
                        opacity: ratedRequests.has(request._id) ? 0.7 : 1,
                      }}
                      onMouseEnter={(e) => {
                        if (!ratedRequests.has(request._id)) {
                          e.currentTarget.style.backgroundColor = "#f57c00";
                          e.currentTarget.style.boxShadow =
                            "0 4px 12px rgba(255, 152, 0, 0.4)";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!ratedRequests.has(request._id)) {
                          e.currentTarget.style.backgroundColor = "#ff9800";
                          e.currentTarget.style.boxShadow =
                            "0 2px 8px rgba(255, 152, 0, 0.3)";
                          e.currentTarget.style.transform = "translateY(0)";
                        }
                      }}
                    >
                      <Star size={18} />{" "}
                      {ratedRequests.has(request._id)
                        ? t("adoption.alreadyRated", {
                            defaultValue: "Đã đánh giá",
                          })
                        : t("adoption.rate", { defaultValue: "Đánh giá" })}
                    </button>
                  </div>
                )}
                {request.status === "adopted" && (
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      flexDirection: "row",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      onClick={() => {
                        if (!ratedRequests.has(request._id)) {
                          setSelectedForFeedback(request);
                          setFeedbackModalOpen(true);
                        }
                      }}
                      disabled={ratedRequests.has(request._id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        flex: 1,
                        padding: "8px 14px",
                        backgroundColor: ratedRequests.has(request._id)
                          ? "#ccc"
                          : "#ff9800",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: ratedRequests.has(request._id)
                          ? "not-allowed"
                          : "pointer",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                        whiteSpace: "nowrap",
                        transition: "all 0.3s ease",
                        boxShadow: ratedRequests.has(request._id)
                          ? "0 2px 8px rgba(200, 200, 200, 0.3)"
                          : "0 2px 8px rgba(255, 152, 0, 0.3)",
                        opacity: ratedRequests.has(request._id) ? 0.7 : 1,
                      }}
                      onMouseEnter={(e) => {
                        if (!ratedRequests.has(request._id)) {
                          e.currentTarget.style.backgroundColor = "#f57c00";
                          e.currentTarget.style.boxShadow =
                            "0 4px 12px rgba(255, 152, 0, 0.4)";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!ratedRequests.has(request._id)) {
                          e.currentTarget.style.backgroundColor = "#ff9800";
                          e.currentTarget.style.boxShadow =
                            "0 2px 8px rgba(255, 152, 0, 0.3)";
                          e.currentTarget.style.transform = "translateY(0)";
                        }
                      }}
                    >
                      <Star size={18} />{" "}
                      {ratedRequests.has(request._id)
                        ? t("adoption.alreadyRated", {
                            defaultValue: "Đã đánh giá",
                          })
                        : t("adoption.rate", { defaultValue: "Đánh giá" })}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Modal Review */}
      {selectedRequest && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setSelectedRequest(null)}
        >
          <div
            style={{
              background: "white",
              borderRadius: "8px",
              padding: "24px",
              maxWidth: "500px",
              width: "90%",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: "0 0 16px" }}>
              {action === "approve" ? "Chấp nhận yêu cầu" : "Từ chối yêu cầu"}
            </h3>

            <div style={{ marginBottom: "16px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "600",
                  color: "#333",
                }}
              >
                Ghi chú (tùy chọn):
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nhập ghi chú của bạn..."
                rows="4"
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "2px solid #e0e0e0",
                  borderRadius: "6px",
                  fontSize: "0.95rem",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                  transition: "border-color 0.3s",
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "#2a9d8f")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "#e0e0e0")}
              />
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={() => setSelectedRequest(null)}
                style={{
                  flex: 1,
                  padding: "10px",
                  border: "2px solid #e0e0e0",
                  background: "white",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "0.95rem",
                  fontWeight: "600",
                  color: "#333",
                  transition: "all 0.3s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#2a9d8f";
                  e.currentTarget.style.color = "#2a9d8f";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#e0e0e0";
                  e.currentTarget.style.color = "#333";
                }}
              >
                Hủy
              </button>
              <button
                onClick={() =>
                  handleReview(
                    selectedRequest,
                    action === "approve" ? "approved" : "rejected"
                  )
                }
                disabled={submitting}
                style={{
                  flex: 1,
                  padding: "10px",
                  backgroundColor: action === "approve" ? "#27ae60" : "#e74c3c",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: submitting ? "not-allowed" : "pointer",
                  fontSize: "0.95rem",
                  fontWeight: "600",
                  opacity: submitting ? 0.7 : 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  transition: "all 0.3s",
                }}
                onMouseEnter={(e) =>
                  !submitting &&
                  (e.currentTarget.style.transform = "translateY(-2px)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.transform = "translateY(0)")
                }
              >
                {action === "approve" ? (
                  <>
                    <Check size={18} />
                    {submitting ? "Đang xử lý..." : "Chấp nhận"}
                  </>
                ) : (
                  <>
                    <X size={18} />
                    {submitting ? "Đang xử lý..." : "Từ chối"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Meeting Schedule Modal */}
      {selectedForMeeting && (
        <MeetingScheduleModal
          isOpen={meetingModalOpen}
          onClose={() => {
            setMeetingModalOpen(false);
            setSelectedForMeeting(null);
          }}
          requestId={selectedForMeeting._id}
          petName={selectedForMeeting.pet?.name}
          onSuccess={fetchRequests}
        />
      )}
      {/* Feedback Modal */}
      {selectedForFeedback && (
        <FeedbackModal
          isOpen={feedbackModalOpen}
          onClose={() => {
            setFeedbackModalOpen(false);
            setSelectedForFeedback(null);
          }}
          receiverId={selectedForFeedback.requester?._id}
          receiverName={selectedForFeedback.requester?.name}
          adoptionRequestId={selectedForFeedback._id}
          petName={selectedForFeedback.pet?.name}
          petId={selectedForFeedback.pet?._id}
          onSubmitSuccess={handleFeedbackSuccess}
        />
      )}{" "}
    </div>
  );
};

// === COMPONENT CON: TRACK STATUS ===
const TrackStatus = ({ userId }) => {
  const { t } = useTranslation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        "http://localhost:3000/api/adoption-requests/my-requests",
        {
          headers: { "x-auth-token": token },
        }
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.msg || "Failed to fetch requests");

      const requestsData = result.data || result;
      const requestsArray = Array.isArray(requestsData) ? requestsData : [];

      setRequests(requestsArray);
      if (requestsArray.length > 0 && !selectedRequestId) {
        setSelectedRequestId(requestsArray[0]._id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <p>Loading adoption requests...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (requests.length === 0) {
    return (
      <div>
        <h3 className="section-title">
          {t("profile.trackStatus", { defaultValue: "Track Adoption Status" })}
        </h3>
        <p style={{ color: "#666", marginTop: "16px" }}>
          {t("profile.noTrackingRequests", {
            defaultValue:
              "You haven't sent any adoption requests yet. Browse the pet list and submit a request!",
          })}
        </p>
      </div>
    );
  }

  const selectedRequest = requests.find((r) => r._id === selectedRequestId);

  return (
    <div>
      <h3 className="section-title">
        {t("profile.trackStatus", { defaultValue: "Track Adoption Status" })}
      </h3>

      {/* Request Selector */}
      <div style={{ marginBottom: "24px" }}>
        <label
          style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}
        >
          {t("profile.selectRequest", { defaultValue: "Select request:" })}
        </label>
        <select
          value={selectedRequestId || ""}
          onChange={(e) => setSelectedRequestId(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            border: "2px solid #e0e0e0",
            borderRadius: "6px",
            fontSize: "0.95rem",
            cursor: "pointer",
          }}
        >
          {requests.map((req) => (
            <option key={req._id} value={req._id}>
              {req.pet?.name || "Unknown Pet"} -{" "}
              {new Date(req.createdAt).toLocaleDateString("vi-VN")}
            </option>
          ))}
        </select>
      </div>

      {/* Status Display */}
      {selectedRequest && <StatusDisplay adoptionRequest={selectedRequest} />}
    </div>
  );
};

// === COMPONENT CHA: PROFILE PAGE ===
const ProfilePage = () => {
  const { t } = useTranslation();
  const { user, updateUserData } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState("profile");

  // Set activeTab from query parameter if provided
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  if (!user) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        Loading user data...
      </div>
    );
  }

  return (
    <>
      <div className="profile-page-container">
        {/* --- SIDEBAR MENU --- */}
        <div className="profile-sidebar">
          <div
            className={`sidebar-menu-item ${
              activeTab === "profile" ? "active" : ""
            }`}
            onClick={() => setActiveTab("profile")}
          >
            <User className="sidebar-icon" />
            <span>
              {t("profile.editProfile", { defaultValue: "Sửa Hồ sơ" })}
            </span>
          </div>

          <div
            className={`sidebar-menu-item ${
              activeTab === "posts" ? "active" : ""
            }`}
            onClick={() => setActiveTab("posts")}
          >
            <FileText className="sidebar-icon" />
            <span>
              {t("profile.myPosts", { defaultValue: "Bài đăng của tôi" })}
            </span>
          </div>

          <div
            className={`sidebar-menu-item ${
              activeTab === "settings" ? "active" : ""
            }`}
            onClick={() => setActiveTab("settings")}
          >
            <Lock className="sidebar-icon" />
            <span>
              {t("profile.settings", { defaultValue: "Đổi mật khẩu" })}
            </span>
          </div>

          <div
            className={`sidebar-menu-item ${
              activeTab === "adoption-requests" ? "active" : ""
            }`}
            onClick={() => setActiveTab("adoption-requests")}
          >
            <Package className="sidebar-icon" />
            <span>
              {t("profile.adoptionRequests", {
                defaultValue: "Yêu cầu nhận nuôi",
              })}
            </span>
          </div>

          <div
            className={`sidebar-menu-item ${
              activeTab === "track-status" ? "active" : ""
            }`}
            onClick={() => setActiveTab("track-status")}
          >
            <Zap className="sidebar-icon" />
            <span>
              {t("profile.trackStatus", {
                defaultValue: "Theo dõi trạng thái",
              })}
            </span>
          </div>
        </div>

        {/* --- CONTENT AREA --- */}
        <div className="profile-content">
          {activeTab === "profile" && (
            <EditProfile user={user} onProfileUpdate={updateUserData} />
          )}
          {activeTab === "posts" && <MyPosts userId={user._id} />}
          {activeTab === "settings" && <ChangePassword />}
          {activeTab === "adoption-requests" && (
            <OwnerAdoptionRequestsWidget userId={user._id} />
          )}
          {activeTab === "track-status" && <TrackStatus userId={user._id} />}
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
