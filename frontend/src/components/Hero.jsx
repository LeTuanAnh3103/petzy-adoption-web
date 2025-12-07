// src/components/Hero.jsx
import React, { useState, useRef } from "react";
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

  const heroRef = useRef(null);

  const handleScrollDown = () => {
    // 3. Tính toán vị trí cần cuộn đến (bằng chiều cao của Hero)
    if (heroRef.current) {
      window.scrollTo({
        top: heroRef.current.offsetHeight - 50, // Cuộn xuống đúng bằng chiều cao của Hero
        behavior: "smooth", // Hiệu ứng trượt mượt
      });
    }
  };

  return (
    <section className="hero-container" ref={heroRef}>
      {/* --- CỘT TRÁI: NỘI DUNG TEXT --- */}
      <div className="hero-content">
        {/* Tiêu đề chính */}
        <h1 className="hero-title">
          Don't Buy,
          <span className="highlight-text blue-tone"> Adopt</span>
          <br />
          Save a <span className="highlight-text purple-tone">Life </span>
          today!
        </h1>

        {/* Đoạn văn mô tả */}
        <p className="hero-description">
          Lorem Ipsum is simply dummy text of the printing and typesetting
          industry. Lorem Ipsum has been the industry's standard dummy text ever
          since the 1500s.
        </p>

        {/* Nút Scroll Down (Vòng tròn xoay) */}
        <div className="scroll-down-container" onClick={handleScrollDown}>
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
        </div>

        {/* Ngôi sao trang trí bên trái */}
        <div className="deco-star star-purple-left">✦</div>
        <div className="deco-star star-red-bottom">✶</div>
      </div>

      {/* --- CỘT PHẢI: HÌNH ẢNH NGHỆ THUẬT --- */}
      <div className="hero-visuals">
        {/* Đường dây mảnh màu đen nối các ảnh */}
        {/* ViewBox 600x600 giúp dễ căn tọa độ */}
        <svg className="connecting-line" viewBox="0 0 700 650">
          <path
            /* Giải thích đường vẽ (d):
         M 180,200: Điểm bắt đầu (gần ảnh Mèo vàng)
         Q 160,350 200,420: Đường cong xuống phía ảnh Chó (Bottom Left)
         C 350,550 500,300 500,200: Đường cong lớn vòng lên ảnh Cô gái (Top Right)
      */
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

        {/* Ảnh 1: Mèo & Nền vàng (Top Left) */}
        <div className="visual-item item-cat-yellow">
          <div className="yellow-bg"></div>
          <img
            src="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=300&q=80"
            alt="Cat"
          />
        </div>

        {/* Ảnh 2: Chó Corgi (Bottom Left) */}
        <div className="visual-item item-dogs-circle">
          <img
            src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=400&q=80"
            alt="Dogs"
          />
        </div>

        {/* Ảnh 3: Cô gái vuốt mèo (Top Right) */}
        <div className="visual-item item-girl-oval">
          <img
            src="https://images.unsplash.com/photo-1520560321666-4b36560e7979?auto=format&fit=crop&w=400&q=80"
            alt="Girl petting cat"
          />
        </div>

        {/* Ảnh 4: Mèo nền xanh (Bottom Right - Đứng độc lập) */}
        <div className="visual-item item-cat-blue">
          <img
            src="https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=500&q=80"
            alt="Kittens"
          />
        </div>

        {/* Các ngôi sao trang trí */}
        <div className="deco-star star-red">✦</div>
        <div className="deco-star star-yellow">✦</div>
        <div className="deco-star star-blue">✦</div>
      </div>
    </section>
  );
};

export default Hero;
