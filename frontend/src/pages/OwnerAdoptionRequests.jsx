import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import DetailBanner from "../components/DetailBanner.jsx";
import FeedbackModal from "../components/FeedbackModal.jsx";
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  Phone,
  MapPin,
  FileText,
  Star,
} from "lucide-react";
import "../styles/adoptionRequests.css";

const OwnerAdoptionRequests = () => {
  const { t } = useTranslation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [action, setAction] = useState(null); // 'approve' or 'reject'
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [selectedForFeedback, setSelectedForFeedback] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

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

  const handleReview = async (requestId, status) => {
    const token = localStorage.getItem("token");
    setSubmitting(true);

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

      // Update local state
      setRequests((prev) =>
        prev.map((req) =>
          req._id === requestId ? { ...req, status, ownerNote: note } : req
        )
      );

      // Reset form
      setSelectedRequest(null);
      setAction(null);
      setNote("");
      alert(t("common.success", { defaultValue: "Cập nhật thành công!" }));
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { label: "Chờ xét duyệt", color: "#f39c12", icon: Clock },
      admin_approved: {
        label: "Admin đã duyệt",
        color: "#3498db",
        icon: CheckCircle,
      },
      owner_approved: {
        label: "Bạn đã duyệt",
        color: "#27ae60",
        icon: CheckCircle,
      },
      owner_rejected: {
        label: "Bạn đã từ chối",
        color: "#e74c3c",
        icon: XCircle,
      },
      admin_rejected: {
        label: "Admin đã từ chối",
        color: "#e74c3c",
        icon: XCircle,
      },
    };

    const info = statusMap[status] || statusMap.pending;
    const IconComponent = info.icon;

    return (
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <IconComponent size={16} color={info.color} />
        <span style={{ color: info.color, fontWeight: "600" }}>
          {info.label}
        </span>
      </div>
    );
  };

  const getImageUrl = (url) => {
    if (!url) return "https://via.placeholder.com/150";
    return url.startsWith("http") ? url : `http://localhost:3000${url}`;
  };

  const handleOpenFeedback = (request) => {
    setSelectedForFeedback(request);
    setFeedbackModalOpen(true);
  };

  const handleFeedbackSuccess = () => {
    setFeedbackModalOpen(false);
    setSelectedForFeedback(null);
    fetchRequests();
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>Loading...</div>
    );
  }

  return (
    <>
      <DetailBanner
        title={t("adoption.ownerRequests", {
          defaultValue: "Adoption Requests",
        })}
        description="Quản lý yêu cầu nhận nuôi thú cưng của bạn"
        imageUrl="https://images.unsplash.com/photo-1552053831-71594a27c62d?w=800"
      />

      <div className="adoption-requests-container">
        {error && <div className="error-message">{error}</div>}

        {requests.length === 0 ? (
          <div style={{ textAlign: "center", padding: "50px" }}>
            <p>
              {t("adoption.noRequests", {
                defaultValue: "No adoption requests yet",
              })}
            </p>
          </div>
        ) : (
          <div className="requests-grid">
            {requests.map((request) => (
              <div key={request._id} className="request-card">
                <div className="request-header">
                  <div className="requester-info">
                    <img
                      src={getImageUrl(request.requester?.avatarUrl)}
                      alt={request.requester?.name}
                      className="requester-avatar"
                    />
                    <div>
                      <h3>{request.requester?.name}</h3>
                      <p className="pet-name">🐾 {request.pet?.name}</p>
                    </div>
                  </div>
                  {getStatusBadge(request.status)}
                </div>

                <div className="request-body">
                  <div className="info-group">
                    <div className="info-item">
                      <User size={16} />
                      <span>{request.fullName}</span>
                    </div>
                    <div className="info-item">
                      <Phone size={16} />
                      <span>{request.phone}</span>
                    </div>
                    <div className="info-item">
                      <MapPin size={16} />
                      <span>{request.address}</span>
                    </div>
                  </div>

                  <div className="reason-section">
                    <label>
                      {t("adoption.reasonWantAdopt", {
                        defaultValue: "Lý do muốn nhận nuôi:",
                      })}
                    </label>
                    <p>{request.reason}</p>
                  </div>

                  {request.experience && (
                    <div className="reason-section">
                      <label>
                        {t("adoption.experience", {
                          defaultValue: "Kinh nghiệm nuôi:",
                        })}
                      </label>
                      <p>{request.experience}</p>
                    </div>
                  )}

                  {request.ownerNote && (
                    <div className="note-section">
                      <label>
                        {t("adoption.ownerNote", {
                          defaultValue: "Ghi chú của bạn:",
                        })}
                      </label>
                      <p>{request.ownerNote}</p>
                    </div>
                  )}
                </div>

                <div className="request-footer">
                  {["pending", "admin_approved"].includes(request.status) ? (
                    <>
                      <button
                        onClick={() => {
                          setSelectedRequest(request._id);
                          setAction("approve");
                        }}
                        className="btn-approve"
                      >
                        ✓ Chấp nhận
                      </button>
                      <button
                        onClick={() => {
                          setSelectedRequest(request._id);
                          setAction("reject");
                        }}
                        className="btn-reject"
                      >
                        ✗ Từ chối
                      </button>
                    </>
                  ) : request.status === "owner_approved" ? (
                    <button
                      className="btn-feedback"
                      onClick={() => handleOpenFeedback(request)}
                    >
                      <Star size={16} /> Để lại đánh giá
                    </button>
                  ) : (
                    <p style={{ color: "#999" }}>Đã xử lý</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Review */}
      {selectedRequest && (
        <div className="modal-overlay" onClick={() => setSelectedRequest(null)}>
          <div className="review-modal" onClick={(e) => e.stopPropagation()}>
            <h3>
              {action === "approve"
                ? "✓ Chấp nhận yêu cầu"
                : "✗ Từ chối yêu cầu"}
            </h3>

            <div className="form-group">
              <label>Ghi chú (tùy chọn):</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nhập ghi chú của bạn..."
                rows="4"
              />
            </div>

            <div className="modal-actions">
              <button
                onClick={() => setSelectedRequest(null)}
                className="btn-cancel"
              >
                Hủy
              </button>
              <button
                onClick={() =>
                  handleReview(
                    selectedRequest,
                    action === "approve" ? "owner_approved" : "owner_rejected"
                  )
                }
                disabled={submitting}
                className={action === "approve" ? "btn-approve" : "btn-reject"}
              >
                {submitting
                  ? "Đang xử lý..."
                  : action === "approve"
                  ? "✓ Chấp nhận"
                  : "✗ Từ chối"}
              </button>
            </div>
          </div>
        </div>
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
      )}
    </>
  );
};

export default OwnerAdoptionRequests;
