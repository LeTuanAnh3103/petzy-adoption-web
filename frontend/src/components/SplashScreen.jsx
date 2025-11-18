// frontend/src/components/SplashScreen.jsx
import React from "react";
import PawImage from "../assets/paw.png"; // Đảm bảo đường dẫn này đúng

// isFadingOut là prop để điều khiển hiệu ứng mờ dần
const SplashScreen = ({ isFadingOut }) => {
  return (
    <div className={`splash-screen ${isFadingOut ? "fade-out" : ""}`}>
      <div className="splash-content">
        <img src={PawImage} alt="Petzy Logo" className="splash-logo" />
        <h1 className="splash-title">Petzy</h1>
        <i className="fas fa-spinner fa-spin splash-spinner"></i>
      </div>
    </div>
  );
};

export default SplashScreen;
