// src/components/AdoptionSection.js

import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom"; // 1. Import Link

const AdoptionSection = ({ allPets }) => {
  // Nhận 'allPets' từ props
  const [activeSpecies, setActiveSpecies] = useState("Dog");

  // Xóa useEffect fetch data ở đây vì App.js đã làm
  // ...

  const groupedPets = useMemo(() => {
    if (!allPets.length) return [];

    // ... logic nhóm pet của bạn không thay đổi
    const filteredBySpecies = allPets.filter(
      (pet) => pet.species === activeSpecies
    );

    const groups = {};
    filteredBySpecies.forEach((pet) => {
      if (!pet.breed || pet.breed === "N/A") return;
      if (!groups[pet.breed]) {
        groups[pet.breed] = {
          name: pet.breed,
          count: 0,
          image: pet.image_url,
        };
      }
      groups[pet.breed].count++;
    });
    return Object.values(groups);
  }, [allPets, activeSpecies]);

  return (
    <section className="adoption-section">
      <h2 className="section-title">Waiting Adoption</h2>
      <div className="filter-buttons">
        {/* Các nút bấm không thay đổi */}
        <button
          onClick={() => setActiveSpecies("Dog")}
          className={`filter-btn ${activeSpecies === "Dog" ? "active" : ""}`}
        >
          Dogs
        </button>
        <button
          onClick={() => setActiveSpecies("Cat")}
          className={`filter-btn ${activeSpecies === "Cat" ? "active" : ""}`}
        >
          Cats
        </button>
      </div>

      <div className="pet-grid">
        {groupedPets.map((group) => (
          // 2. Bọc thẻ div trong component Link
          <Link
            to={`/adoption/breed/${encodeURIComponent(group.name)}`}
            key={group.name}
            className="pet-card-link" // Thêm class để bỏ gạch chân nếu cần
          >
            <div className="pet-card">
              <img
                src={group.image}
                alt={group.name}
                className="pet-card-image"
              />
              <h3 className="pet-card-name">{group.name}</h3>
              <p className="pet-card-count">{group.count}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default AdoptionSection;
