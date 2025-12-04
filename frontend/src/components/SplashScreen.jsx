// frontend/src/components/SplashScreen.jsx
import React from "react";
import PawImage from "../assets/paw.png";
import { Loader2 } from "lucide-react";

// isFadingOut là prop để điều khiển hiệu ứng mờ dần
const SplashScreen = ({ isFadingOut }) => {
  return (
    <div className={`splash-screen ${isFadingOut ? "fade-out" : ""}`}>
      <div className="splash-content">
        <img src={PawImage} alt="Petzy Logo" className="splash-logo" />
        <h1 className="splash-title">Petzy</h1>
        <Loader2 className="splash-spinner" size={40} />
      </div>
    </div>
  );
};

export default SplashScreen;
