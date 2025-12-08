// src/components/RelatedPets.js

import React from "react";
import { Link } from "react-router-dom";
import { Mars, Venus, Zap, PawPrint } from "lucide-react";

const RelatedPets = ({ pets }) => {
  if (!pets || pets.length === 0) return null;

  return (
    <div className="related-pets-container">
      {/* Header Section */}
      <div className="related-header">
        <h2 className="related-title">
          Có thể bạn cũng thích <PawPrint size={28} color="#F6912F" />
        </h2>
        <div className="related-title-underline"></div>
      </div>

      {/* Grid Layout */}
      <div className="related-grid">
        {pets.map((pet) => (
          <div key={pet._id} className="related-card">
            {/* Ảnh Vuông */}
            <div className="related-img-wrapper">
              <img src={pet.image_url} alt={pet.name} className="related-img" />
            </div>

            {/* Nội dung */}
            <div className="related-card-body">
              <h3 className="related-pet-name">{pet.name}</h3>

              {/* --- DÒNG 1: Giống loài (Cam) --- */}
              <div className="badge-group-breed">
                <span className="pet-badge orange">{pet.breed}</span>
              </div>

              {/* --- DÒNG 2: Giới tính & Tuổi (Teal) --- */}
              <div className="badge-group-info">
                <span className="pet-badge teal">
                  {pet.sex === "Male" ? (
                    <Mars size={14} />
                  ) : (
                    <Venus size={14} />
                  )}
                  {pet.sex}
                </span>

                <span className="pet-badge teal">
                  <Zap size={14} /> {pet.age}
                </span>
              </div>

              {/* Nút Xem chi tiết */}
              <Link to={`/pet/${pet._id}`} className="related-btn-view">
                View Details
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RelatedPets;
