// src/components/Hero.jsx
import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
// 1. IMPORT HÌNH NỀN TẠI ĐÂY
import heroBg from "../assets/BG.png";
import { HeartPulse } from "lucide-react";
const Hero = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    type: "",
    breed: "",
    location: "",
  });

  const heroRef = useRef(null);

  const handleScrollDown = () => {
    if (heroRef.current) {
      window.scrollTo({
        top: heroRef.current.offsetHeight - 50,
        behavior: "smooth",
      });
    }
  };

  return (
    <section
      className="hero-container"
      ref={heroRef}
      // 2. THÊM STYLE ĐỂ HIỂN THỊ BACKGROUND
      style={{
        backgroundImage: `url(${heroBg})`,
        backgroundSize: "cover", // Đảm bảo ảnh phủ kín khung hình
        backgroundPosition: "center", // Căn giữa ảnh
        backgroundRepeat: "no-repeat", // Không lặp lại ảnh
      }}
    >
      {/* --- CỘT TRÁI: NỘI DUNG TEXT --- */}
      <div className="hero-content">
        <h1 className="hero-title">
          Don't Buy,
          <span className="highlight-text "> Adopt !</span>
          <br />
          Save a <span className="highlight-text"> Life!</span>
        </h1>

        <p className="hero-description">
          Adopting a pet means giving an abandoned animal a second chance at
          life.
        </p>

        <div className="cta-group">
          <Link to="/adopt" className="btn-adopt">
            Adopt Now
          </Link>
          <Link
            to="/about"
            className="btn-learn-more"
            style={{ marginLeft: "15px" }}
          >
            Learn More
          </Link>
        </div>

        {/* <div className="scroll-down-container" onClick={handleScrollDown}>
          <div className="scroll-circle">
            <svg viewBox="0 0 100 100" width="100" height="100">
              <path
                id="circlePath"
                d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                fill="transparent"
              />
              <text>
                <textPath
                  href="#circlePath"
                  startOffset="0%"
                  className="scroll-text"
                >
                  • SCROLL • DOWN • SCROLL • DOWN
                </textPath>
              </text>
            </svg>
            <div className="arrow-down">↓</div>
          </div>
        </div> */}

        <div className="deco-star star-purple-left">✦</div>
        <div className="deco-star star-red-bottom">✶</div>
      </div>

      {/* --- CỘT PHẢI: HÌNH ẢNH NGHỆ THUẬT --- */}
      {/* <div className="hero-visuals">
        <svg className="connecting-line" viewBox="0 0 700 650">
          <path
            d="M 80 150
            C 240 80 520 140 540 240
            C 560 320 360 320 260 330
            C 140 340 170 520 320 570
            C 460 620 620 580 700 560"
            fill="none"
            stroke="#1e1e1e"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="visual-item item-cat-yellow">
          <div className="yellow-bg"></div>
          <img
            src="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=300&q=80"
            alt="Cat"
          />
        </div>

        <div className="visual-item item-dogs-circle">
          <img
            src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=400&q=80"
            alt="Dogs"
          />
        </div>

        <div className="visual-item item-girl-oval">
          <img
            src="https://images.unsplash.com/photo-1520560321666-4b36560e7979?auto=format&fit=crop&w=400&q=80"
            alt="Girl petting cat"
          />
        </div>

        <div className="visual-item item-cat-blue">
          <img
            src="https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=500&q=80"
            alt="Kittens"
          />
        </div>

        <div className="deco-star star-red">✦</div>
        <div className="deco-star star-yellow">✦</div>
        <div className="deco-star star-blue">✦</div>
      </div> */}

      <div className="deco-star star-red">✦</div>
      <div className="deco-star star-yellow">✦</div>
      <div className="deco-star star-blue">✦</div>
    </section>
  );
};

export default Hero;
