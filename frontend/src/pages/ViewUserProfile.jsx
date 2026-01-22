import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DetailBanner from "../components/DetailBanner.jsx";
import { Star, MapPin, Calendar, Award } from "lucide-react";
import "../styles/viewUserProfile.css";

const ViewUserProfile = () => {
  const { userId } = useParams();
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFeedbacks, setShowFeedbacks] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, [userId]);

  const fetchUserProfile = async () => {
    setLoading(true);
    setError("");
    try {
      // Lấy thông tin user
      const response = await fetch(`http://localhost:3000/api/auth/${userId}`);
      if (!response.ok) {
        throw new Error("User not found");
      }
      const userData = await response.json();
      setUser(userData);

      // Lấy feedback của user
      const feedbackResponse = await fetch(
        `http://localhost:3000/api/adoption-feedback/${userId}`
      );
      if (feedbackResponse.ok) {
        const feedbackData = await feedbackResponse.json();
        setFeedbacks(feedbackData);
      }

      // Lấy thống kê feedback
      const statsResponse = await fetch(
        `http://localhost:3000/api/adoption-feedback/stats/${userId}`
      );
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (url) => {
    if (!url) return "https://via.placeholder.com/150";
    return url.startsWith("http") ? url : `http://localhost:3000${url}`;
  };

  const calculateReliabilityScore = () => {
    if (!stats) return 5;
    const baseScore = stats.averageRating || 5;
    const adoptionBonus = Math.min((user?.successfulAdoptions || 0) * 0.1, 0.5);
    let score = baseScore + adoptionBonus;
    score = Math.min(score, 5);
    score = Math.max(score, 0);
    return Math.round(score * 10) / 10;
  };

  const getReliabilityColor = (score) => {
    if (score >= 4.5) return "#27ae60"; // Xanh đậm
    if (score >= 4) return "#2ecc71"; // Xanh
    if (score >= 3) return "#f39c12"; // Cam
    if (score >= 2) return "#e67e22"; // Cam đậm
    return "#e74c3c"; // Đỏ
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <p>{t("common.loading", { defaultValue: "Loading..." })}</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <p style={{ color: "red" }}>
          {error || t("common.notFound", { defaultValue: "Not found" })}
        </p>
      </div>
    );
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("vi-VN");
  };

  return (
    <>
      <DetailBanner
        title={t("profile.userProfile", { defaultValue: "User Profile" })}
        description={user.name}
        imageUrl={getImageUrl(user.avatarUrl)}
      />

      <div className="view-user-profile-container">
        <div className="profile-content">
          {/* Phần Header */}
          <div className="user-profile-header">
            <div className="avatar-wrapper">
              <img
                src={getImageUrl(user.avatarUrl)}
                alt={user.name}
                className="profile-avatar-large"
              />
            </div>

            <div className="user-info">
              <h1 className="user-name">{user.name}</h1>
              <p className="user-role">
                {user.role === "admin"
                  ? t("profile.admin", { defaultValue: "Admin" })
                  : t("profile.regularUser", { defaultValue: "User" })}
              </p>

              {user.bio && <p className="user-bio">{user.bio}</p>}

              <div className="info-items">
                {user.location && (
                  <div className="info-item">
                    <MapPin size={16} />
                    <span>{user.location}</span>
                  </div>
                )}
                <div className="info-item">
                  <Calendar size={16} />
                  <span>
                    {t("profile.joinedDate", { defaultValue: "Joined" })}:{" "}
                    {formatDate(user.createdAt)}
                  </span>
                </div>
                {user.phone && (
                  <div className="info-item">
                    <span>📞 {user.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Phần Reliability Score */}
          <div className="reliability-section">
            <h2 className="section-title">
              <Award size={20} style={{ marginRight: "8px" }} />
              {t("profile.trustScore", { defaultValue: "Reliability Score" })}
            </h2>

            <div className="reliability-card">
              <div className="reliability-score-display">
                <div className="score-section">
                  <div
                    className="score-circle"
                    style={{
                      borderColor: getReliabilityColor(
                        calculateReliabilityScore()
                      ),
                    }}
                  >
                    <span className="score-value">
                      {calculateReliabilityScore()}
                    </span>
                    <span className="score-max">/5</span>
                  </div>
                </div>

                <div className="reliability-details">
                  <div className="detail-item">
                    <label>
                      {t("profile.successfulAdoptions", {
                        defaultValue: "Successful Adoptions",
                      })}
                    </label>
                    <p className="detail-value">
                      <strong>{user.successfulAdoptions || 0}</strong>
                    </p>
                  </div>

                  <div className="detail-item">
                    <label>
                      {t("profile.averageRating", {
                        defaultValue: "Average Rating",
                      })}
                    </label>
                    <p className="detail-value">
                      <strong>
                        {stats?.averageRating?.toFixed(1) || "N/A"}
                      </strong>
                      <span style={{ marginLeft: "8px", color: "#f39c12" }}>
                        {[...Array(Math.round(stats?.averageRating || 5))].map(
                          (_, i) => (
                            <Star
                              key={i}
                              size={14}
                              fill="#f39c12"
                              color="#f39c12"
                            />
                          )
                        )}
                      </span>
                    </p>
                  </div>

                  <div className="detail-item">
                    <label>
                      {t("profile.feedbackCount", {
                        defaultValue: "Feedback Count",
                      })}
                    </label>
                    <p className="detail-value">
                      <strong>{stats?.totalFeedbacks || 0}</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Thanh tiến độ */}
              <div className="progress-bar-container">
                <div className="label-row">
                  <span>{t("profile.poor", { defaultValue: "Poor" })}</span>
                  <span>{t("profile.fair", { defaultValue: "Fair" })}</span>
                  <span>{t("profile.good", { defaultValue: "Good" })}</span>
                  <span>
                    {t("profile.veryGood", { defaultValue: "Very Good" })}
                  </span>
                  <span>
                    {t("profile.excellent", { defaultValue: "Excellent" })}
                  </span>
                </div>
                <div className="progress-bar-wrapper">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${(calculateReliabilityScore() / 5) * 100}%`,
                      backgroundColor: getReliabilityColor(
                        calculateReliabilityScore()
                      ),
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Phần Feedback */}
          <div className="feedback-section">
            <div className="feedback-header">
              <h2 className="section-title">
                {t("profile.feedback", { defaultValue: "Feedback" })}
              </h2>
              <button
                className="btn-toggle-feedbacks"
                onClick={() => setShowFeedbacks(!showFeedbacks)}
              >
                {showFeedbacks
                  ? t("common.hide", { defaultValue: "Hide" })
                  : t("common.show", { defaultValue: "Show" })}{" "}
                ({feedbacks.length})
              </button>
            </div>

            {showFeedbacks && (
              <div className="feedbacks-list">
                {feedbacks.length === 0 ? (
                  <p className="no-feedbacks">
                    {t("profile.noFeedback", {
                      defaultValue: "No feedback yet",
                    })}
                  </p>
                ) : (
                  feedbacks.map((feedback) => (
                    <div key={feedback._id} className="feedback-item">
                      <div className="feedback-header-info">
                        <div className="feedback-author">
                          <img
                            src={getImageUrl(feedback.adopterId.avatarUrl)}
                            alt={feedback.adopterId.name}
                            className="feedback-avatar"
                          />
                          <div className="author-info">
                            <p className="author-name">
                              {feedback.adopterId.name}
                            </p>
                            <p className="feedback-date">
                              {formatDate(feedback.createdAt)}
                            </p>
                          </div>
                        </div>
                        <div className="feedback-rating">
                          {[...Array(feedback.rating)].map((_, i) => (
                            <Star
                              key={i}
                              size={16}
                              style={{ color: "#f39c12", fill: "#f39c12" }}
                            />
                          ))}
                          {[...Array(5 - feedback.rating)].map((_, i) => (
                            <Star
                              key={`empty-${i}`}
                              size={16}
                              style={{ color: "#ddd" }}
                            />
                          ))}
                        </div>
                      </div>

                      {feedback.comment && (
                        <p className="feedback-comment">{feedback.comment}</p>
                      )}

                      {feedback.criteria &&
                        (feedback.criteria.communication ||
                          feedback.criteria.responsibility ||
                          feedback.criteria.petCare) && (
                          <div className="feedback-criteria">
                            {feedback.criteria.communication && (
                              <span>
                                Communication:{" "}
                                {[
                                  ...Array(feedback.criteria.communication),
                                ].map((_, i) => (
                                  <Star
                                    key={i}
                                    size={12}
                                    style={{
                                      color: "#f39c12",
                                      fill: "#f39c12",
                                    }}
                                  />
                                ))}
                              </span>
                            )}
                            {feedback.criteria.responsibility && (
                              <span>
                                Responsibility:{" "}
                                {[
                                  ...Array(feedback.criteria.responsibility),
                                ].map((_, i) => (
                                  <Star
                                    key={i}
                                    size={12}
                                    style={{
                                      color: "#f39c12",
                                      fill: "#f39c12",
                                    }}
                                  />
                                ))}
                              </span>
                            )}
                            {feedback.criteria.petCare && (
                              <span>
                                Pet Care:{" "}
                                {[...Array(feedback.criteria.petCare)].map(
                                  (_, i) => (
                                    <Star
                                      key={i}
                                      size={12}
                                      style={{
                                        color: "#f39c12",
                                        fill: "#f39c12",
                                      }}
                                    />
                                  )
                                )}
                              </span>
                            )}
                          </div>
                        )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ViewUserProfile;
