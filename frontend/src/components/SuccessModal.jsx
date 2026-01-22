import React from "react";
import { useTranslation } from "react-i18next";
import { Loader } from "lucide-react";
import "./SuccessModal.css";

const SuccessModal = ({ isOpen, title, message }) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div className="success-modal-overlay">
      <div className="success-modal-content">
        <div className="success-spinner">
          <Loader size={48} className="spinner-icon" />
        </div>
        <h2>
          {title || t("adoption.processingTitle", { defaultValue: "Hang on" })}
        </h2>
        <p>
          {message ||
            t("adoption.processingMessage", {
              defaultValue: "Please wait a moment",
            })}
        </p>
      </div>
    </div>
  );
};

export default SuccessModal;
