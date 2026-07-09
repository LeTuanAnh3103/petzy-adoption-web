import React, { useState } from "react";
import { Star, X, MessageCircle, CheckCircle, Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import "./FeedbackModal.css";
import { apiUrl } from "../config/api";

const FeedbackModal = ({
  isOpen,
  onClose,
  receiverName,
  receiverId,
  adoptionRequestId,
  petName,
  petId,
  onSubmitSuccess,
}) => {
  const { t } = useTranslation();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [criteria, setCriteria] = useState({
    communication: 0,
    responsibility: 0,
    petCare: 0,
  });
  const [hoverCriteria, setHoverCriteria] = useState({
    communication: 0,
    responsibility: 0,
    petCare: 0,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleRatingChange = (value) => {
    setRating(value);
  };

  const handleCriteriaChange = (criterion, value) => {
    setCriteria((prev) => ({
      ...prev,
      [criterion]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rating === 0) {
      setError(t("feedbackModal.requiredRating"));
      return;
    }

    setSubmitting(true);
    setError("");

    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        apiUrl("/adoption-feedback"),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: JSON.stringify({
            receiverId,
            petId,
            adoptionRequestId,
            rating,
            comment,
            criteria,
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.msg || "Failed to submit feedback");
      }

      // Success
      alert(t("feedbackModal.success"));
      if (onSubmitSuccess) onSubmitSuccess();
      resetForm();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setRating(0);
    setComment("");
    setCriteria({ communication: 0, responsibility: 0, petCare: 0 });
  };

  if (!isOpen) return null;

  return (
    <div className="feedback-modal-overlay" onClick={onClose}>
      <div className="feedback-modal" onClick={(e) => e.stopPropagation()}>
        <div className="feedback-modal-header">
          <h2>{t("feedbackModal.title", { name: receiverName })}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="feedback-form">
          {error && <div className="error-message">{error}</div>}

          {/* Pet & Receiver Info */}
          <div className="info-box">
            <p>
              <strong>{t("feedbackModal.pet")}</strong> {petName}
            </p>
            <p>
              <strong>{t("feedbackModal.receiver")}</strong> {receiverName}
            </p>
          </div>

          {/* Main Rating */}
          <div className="form-group">
            <label>
              <strong>{t("feedbackModal.overall")}</strong>
              <span className="rating-value">
                {rating > 0 && t("feedbackModal.stars", { rating })}
              </span>
            </label>
            <div className="star-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star ${
                    star <= (hoverRating || rating) ? "filled" : ""
                  }`}
                  onClick={() => handleRatingChange(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                >
                  <Star size={28} />
                </button>
              ))}
            </div>
          </div>

          {/* Criteria */}
          <div className="criteria-section">
            <label>
              <strong>{t("feedbackModal.details")}</strong>
            </label>

            <div className="criteria-item">
              <span>
                <MessageCircle
                  size={20}
                  style={{ display: "inline", marginRight: "8px" }}
                />{" "}
                {t("feedbackModal.communication")}
              </span>
              <div className="star-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star ${
                      star <=
                      (hoverCriteria.communication || criteria.communication)
                        ? "filled"
                        : ""
                    }`}
                    onClick={() => handleCriteriaChange("communication", star)}
                    onMouseEnter={() =>
                      setHoverCriteria((prev) => ({
                        ...prev,
                        communication: star,
                      }))
                    }
                    onMouseLeave={() =>
                      setHoverCriteria((prev) => ({
                        ...prev,
                        communication: 0,
                      }))
                    }
                  >
                    <Star size={28} />
                  </button>
                ))}
              </div>
            </div>

            <div className="criteria-item">
              <span>
                <CheckCircle
                  size={20}
                  style={{ display: "inline", marginRight: "8px" }}
                />{" "}
                {t("feedbackModal.responsibility")}
              </span>
              <div className="star-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star ${
                      star <=
                      (hoverCriteria.responsibility || criteria.responsibility)
                        ? "filled"
                        : ""
                    }`}
                    onClick={() => handleCriteriaChange("responsibility", star)}
                    onMouseEnter={() =>
                      setHoverCriteria((prev) => ({
                        ...prev,
                        responsibility: star,
                      }))
                    }
                    onMouseLeave={() =>
                      setHoverCriteria((prev) => ({
                        ...prev,
                        responsibility: 0,
                      }))
                    }
                  >
                    <Star size={28} />
                  </button>
                ))}
              </div>
            </div>

            <div className="criteria-item">
              <span>
                <Heart
                  size={20}
                  style={{ display: "inline", marginRight: "8px" }}
                />{" "}
                {t("feedbackModal.petCare")}
              </span>
              <div className="star-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star ${
                      star <= (hoverCriteria.petCare || criteria.petCare)
                        ? "filled"
                        : ""
                    }`}
                    onClick={() => handleCriteriaChange("petCare", star)}
                    onMouseEnter={() =>
                      setHoverCriteria((prev) => ({ ...prev, petCare: star }))
                    }
                    onMouseLeave={() =>
                      setHoverCriteria((prev) => ({ ...prev, petCare: 0 }))
                    }
                  >
                    <Star size={28} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Comment */}
          <div className="form-group">
            <label>
              <strong>{t("feedbackModal.comment")}</strong>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t("feedbackModal.commentPlaceholder")}
              rows="4"
              maxLength="500"
            />
            <small>{t("feedbackModal.characters", { count: comment.length })}</small>
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button
              type="button"
              onClick={onClose}
              className="btn-cancel"
              disabled={submitting}
            >
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={submitting || rating === 0}
            >
              {submitting ? t("feedbackModal.submitting") : t("feedbackModal.submit")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackModal;
