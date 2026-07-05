import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import DetailBanner from "../components/DetailBanner.jsx";
import FeedbackModal from "../components/FeedbackModal.jsx";
import { CheckCircle, XCircle, Clock, Trash2, Star } from "lucide-react";
import "../styles/adoptionRequests.css";
import { apiUrl, assetUrl } from "../config/api";

const MyAdoptionRequests = () => {
  const { t } = useTranslation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        apiUrl("/adoption-requests/my-requests"),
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

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: {
        label: "Chờ xét duyệt",
        color: "#f39c12",
        description: "Admin đang xem xét đơn của bạn",
      },
      admin_approved: {
        label: "Admin đã duyệt",
        color: "#3498db",
        description: "Chờ chủ thú cưng xem xét",
      },
      owner_approved: {
        label: "Được chấp nhận",
        color: "#27ae60",
        description: "Chúc mừng! Hãy liên hệ chủ thú cưng",
      },
      owner_rejected: {
        label: "Bị từ chối",
        color: "#e74c3c",
        description: "Chủ thú cưng không thể nhận nuôi cho bạn",
      },
      admin_rejected: {
        label: "Admin đã từ chối",
        color: "#c0392b",
        description: "Đơn không đáp ứng tiêu chí",
      },
    };

    const info = statusMap[status] || statusMap.pending;

    return (
      <div
        style={{
          padding: "12px",
          backgroundColor: info.color + "15",
          borderLeft: `4px solid ${info.color}`,
          borderRadius: "4px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "4px",
          }}
        >
          {status.includes("approved") && status.includes("owner") && (
            <CheckCircle size={18} color={info.color} />
          )}
          {status.includes("rejected") && (
            <XCircle size={18} color={info.color} />
          )}
          {status === "pending" ||
            (status === "admin_approved" && (
              <Clock size={18} color={info.color} />
            ))}
          <span style={{ fontWeight: "600", color: info.color }}>
            {info.label}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: "0.9rem", color: "#666" }}>
          {info.description}
        </p>
      </div>
    );
  };

  const getImageUrl = (url) => {
    if (!url) return "https://via.placeholder.com/150";
    return url.startsWith("http") ? url : assetUrl(url);
  };

  const handleOpenFeedback = (request) => {
    setSelectedRequest(request);
    setFeedbackModalOpen(true);
  };

  const handleFeedbackSuccess = () => {
    setFeedbackModalOpen(false);
    setSelectedRequest(null);
    // Refresh requests to update status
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
        title={t("adoption.myRequests", {
          defaultValue: "My Adoption Requests",
        })}
        description="Theo dõi các yêu cầu nhận nuôi của bạn"
        imageUrl="https://images.unsplash.com/photo-1552053831-71594a27c62d?w=800"
      />

      <div className="adoption-requests-container">
        {error && <div className="error-message">{error}</div>}

        {requests.length === 0 ? (
          <div style={{ textAlign: "center", padding: "50px" }}>
            <p style={{ fontSize: "1.1rem", color: "#999" }}>
              Bạn chưa gửi yêu cầu nhận nuôi nào
            </p>
            <p style={{ color: "#999" }}>
              Hãy duyệt qua các thú cưng và gửi yêu cầu nhận nuôi!
            </p>
          </div>
        ) : (
          <div className="my-requests-list">
            {requests.map((request) => (
              <div key={request._id} className="my-request-card">
                {/* Pet Info */}
                <div className="pet-info-section">
                  <img
                    src={getImageUrl(request.pet?.image)}
                    alt={request.pet?.name}
                    className="pet-image"
                  />
                  <div>
                    <h3 className="pet-name">🐾 {request.pet?.name}</h3>
                    <p className="owner-name">Chủ: {request.petOwner?.name}</p>
                  </div>
                </div>

                {/* Status */}
                <div className="status-section">
                  {getStatusBadge(request.status)}
                </div>

                {/* Request Details */}
                <div className="request-details-section">
                  <div className="detail-row">
                    <strong>Lý do muốn nhận nuôi:</strong>
                    <p>{request.reason}</p>
                  </div>

                  {request.experience && (
                    <div className="detail-row">
                      <strong>Kinh nghiệm nuôi:</strong>
                      <p>{request.experience}</p>
                    </div>
                  )}

                  <div className="detail-row">
                    <strong>Thông tin liên hệ:</strong>
                    <p>
                      📱 {request.phone} | 📍 {request.address}
                    </p>
                  </div>

                  {request.ownerNote && (
                    <div className="detail-row note-row">
                      <strong>Ghi chú từ chủ thú cưng:</strong>
                      <p style={{ color: "#e74c3c" }}>{request.ownerNote}</p>
                    </div>
                  )}

                  {request.adminNote && (
                    <div className="detail-row note-row">
                      <strong>Ghi chú từ admin:</strong>
                      <p style={{ color: "#3498db" }}>{request.adminNote}</p>
                    </div>
                  )}
                </div>

                {/* Timeline */}
                <div className="timeline-section">
                  <div className="timeline-item">
                    <div
                      className="timeline-dot"
                      style={{ backgroundColor: "#f39c12" }}
                    />
                    <div>
                      <p className="timeline-label">Gửi đơn</p>
                      <p className="timeline-date">
                        {new Date(request.createdAt).toLocaleDateString(
                          "vi-VN"
                        )}
                      </p>
                    </div>
                  </div>

                  {request.adminReviewDate && (
                    <div className="timeline-item">
                      <div
                        className="timeline-dot"
                        style={{
                          backgroundColor:
                            request.status === "admin_rejected"
                              ? "#c0392b"
                              : "#3498db",
                        }}
                      />
                      <div>
                        <p className="timeline-label">
                          {request.status === "admin_rejected"
                            ? "Admin từ chối"
                            : "Admin xem xét"}
                        </p>
                        <p className="timeline-date">
                          {new Date(request.adminReviewDate).toLocaleDateString(
                            "vi-VN"
                          )}
                        </p>
                      </div>
                    </div>
                  )}

                  {request.ownerReviewDate && (
                    <div className="timeline-item">
                      <div
                        className="timeline-dot"
                        style={{
                          backgroundColor:
                            request.status === "owner_rejected"
                              ? "#e74c3c"
                              : "#27ae60",
                        }}
                      />
                      <div>
                        <p className="timeline-label">
                          {request.status === "owner_rejected"
                            ? "Chủ từ chối"
                            : "Chủ chấp nhận"}
                        </p>
                        <p className="timeline-date">
                          {new Date(request.ownerReviewDate).toLocaleDateString(
                            "vi-VN"
                          )}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Button */}
                {request.status === "owner_approved" && (
                  <div className="action-section">
                    <button className="btn-contact">
                      📞 Liên hệ chủ thú cưng: {request.petOwner?.name}
                    </button>
                    <button
                      className="btn-feedback"
                      onClick={() => handleOpenFeedback(request)}
                    >
                      <Star size={16} /> Để lại đánh giá
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {selectedRequest && (
        <FeedbackModal
          isOpen={feedbackModalOpen}
          onClose={() => {
            setFeedbackModalOpen(false);
            setSelectedRequest(null);
          }}
          receiverId={selectedRequest.petOwner?._id}
          receiverName={selectedRequest.petOwner?.name}
          adoptionRequestId={selectedRequest._id}
          petName={selectedRequest.pet?.name}
          petId={selectedRequest.pet?._id}
          onSubmitSuccess={handleFeedbackSuccess}
        />
      )}
    </>
  );
};

export default MyAdoptionRequests;
