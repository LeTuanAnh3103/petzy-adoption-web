// frontend/src/components/ConfirmationModal.jsx
import React from "react";
import { useTranslation } from "react-i18next";

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="confirm-modal">
        <div className="confirm-header">
          <h3>{title}</h3>
          <button onClick={onClose} className="close-btn">
            &times;
          </button>
        </div>
        <div className="confirm-body">
          <p>{message}</p>
        </div>
        <div className="confirm-footer">
          <button onClick={onClose} className="btn-cancel">
            {t("common.cancel", { defaultValue: "Hủy" })}
          </button>
          <button onClick={onConfirm} className="btn-confirm-delete">
            {t("common.confirm", { defaultValue: "Xác nhận" })}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
