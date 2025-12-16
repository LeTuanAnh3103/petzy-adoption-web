// frontend/src/components/AdoptionRequestModal.jsx
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import "./AdoptionRequestModal.css";

const AdoptionRequestModal = ({ isOpen, onClose, pet, onSubmit }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    reason: "",
    experience: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Name is required";
    if (!formData.phone.trim()) newErrors.phone = "Phone is required";
    if (!formData.address.trim()) newErrors.address = "Address is required";
    if (!formData.reason.trim()) newErrors.reason = "Reason is required";
    if (formData.reason.length > 1000) newErrors.reason = "Max 1000 characters";
    if (formData.experience.length > 1000)
      newErrors.experience = "Max 1000 characters";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      // Reset form
      setFormData({
        fullName: "",
        phone: "",
        address: "",
        reason: "",
        experience: "",
      });
      onClose();
    } catch (error) {
      console.error("Error submitting:", error);
      alert(error.message || "Failed to submit request");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="adoption-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🐾 Adoption Request for {pet?.name}</h2>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="adoption-form">
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Your full name"
              className={errors.fullName ? "error" : ""}
            />
            {errors.fullName && (
              <span className="error-text">{errors.fullName}</span>
            )}
          </div>

          <div className="form-group">
            <label>Phone Number *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Your phone number"
              className={errors.phone ? "error" : ""}
            />
            {errors.phone && <span className="error-text">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label>Address *</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Your full address"
              className={errors.address ? "error" : ""}
            />
            {errors.address && (
              <span className="error-text">{errors.address}</span>
            )}
          </div>

          <div className="form-group">
            <label>Why do you want to adopt this pet? *</label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Tell us why you want to adopt..."
              rows="4"
              maxLength="1000"
              className={errors.reason ? "error" : ""}
            />
            <small>{formData.reason.length}/1000</small>
            {errors.reason && (
              <span className="error-text">{errors.reason}</span>
            )}
          </div>

          <div className="form-group">
            <label>Experience with pets (optional)</label>
            <textarea
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              placeholder="Your experience with pets..."
              rows="3"
              maxLength="1000"
            />
            <small>{formData.experience.length}/1000</small>
            {errors.experience && (
              <span className="error-text">{errors.experience}</span>
            )}
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="btn-cancel">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-submit"
            >
              {isSubmitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdoptionRequestModal;
