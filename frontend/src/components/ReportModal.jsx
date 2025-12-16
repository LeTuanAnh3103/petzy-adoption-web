// frontend/src/components/ReportModal.jsx
import React, { useState } from "react";
import { X } from "lucide-react";

const ReportModal = ({ isOpen, onClose, onSubmit, loading = false }) => {
  const [reason, setReason] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) return;
    onSubmit(reason);
    setReason("");
  };

  if (!isOpen) return null;

  return (
    <div className="report-modal-overlay">
      <div className="report-modal-container">
        <div className="report-modal-header">
          <h3>Report Content</h3>
          <button
            onClick={() => {
              onClose();
              setReason("");
            }}
            className="report-modal-close"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="report-modal-form">
          <div className="report-modal-body">
            <p className="report-modal-subtitle">
              Help us keep our community safe by providing a reason for your
              report
            </p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please describe the issue..."
              maxLength="500"
              rows="6"
              className="report-textarea"
              required
            />
            <div className="report-char-count">{reason.length}/500</div>
          </div>

          <div className="report-modal-footer">
            <button
              type="button"
              onClick={() => {
                onClose();
                setReason("");
              }}
              className="report-btn-cancel"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="report-btn-submit"
              disabled={!reason.trim() || loading}
            >
              {loading ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportModal;
