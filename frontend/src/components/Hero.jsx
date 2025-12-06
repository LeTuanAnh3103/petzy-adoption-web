// src/components/Hero.jsx
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import heroImage from "../assets/pets-cuddling.png";
import heroImage2 from "../assets/cat-and-dog.png";
import HeroShapes from "./HeroShapes";

const Hero = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    type: "",
    breed: "",
    location: "",
  });

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (filters.type) params.append("type", filters.type);
    if (filters.breed) params.append("breed", filters.breed);
    if (filters.location) params.append("location", filters.location);
    navigate(`/adopt?${params.toString()}`);
  };

  return (
    <section className="hero-modern">
      <div className="hero-modern__container">
        <div className="hero-modern__content">
          <h1 className="hero-modern__title">
            Don't Buy, <span className="hero-modern__highlight">Adopt.</span>
            <br />
            Save a Life Today.
          </h1>
          <p className="hero-modern__subtitle">
            Hàng ngàn thú cưng đang yêu dạng chờ đợi một cái ấm.
            <br />
            Hãy tìm người bạn tri kỳ của bạn ngay hôm nay tại Petzy.
          </p>

          <div className="hero-modern__actions">
            <button
              className="hero-btn hero-btn--primary"
              onClick={() => navigate("/adopt")}
            >
              Find a Pet Now
            </button>
          </div>
        </div>

        <div className="hero-modern__image">
          <img src={heroImage2} alt="Dog and Cat" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
