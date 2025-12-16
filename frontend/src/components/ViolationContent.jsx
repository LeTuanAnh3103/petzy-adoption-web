// frontend/src/components/ViolationContent.jsx
import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const ViolationContent = ({ content }) => {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <div className="violation-content-wrapper">
      {isRevealed ? (
        <div className="violation-content-revealed">
          <div className="violation-content-text">{content}</div>
          <button
            onClick={() => setIsRevealed(false)}
            className="btn-hide-violation"
          >
            <EyeOff size={16} />
            Hide Content
          </button>
        </div>
      ) : (
        <div className="violation-content-hidden">
          <div className="violation-warning">
            <span className="violation-icon">⚠️</span>
            <span className="violation-text">Nội dung không phù hợp</span>
          </div>
          <button
            onClick={() => setIsRevealed(true)}
            className="btn-reveal-violation"
          >
            <Eye size={16} />
            Xem nội dung
          </button>
        </div>
      )}
    </div>
  );
};

export default ViolationContent;
