import React from "react";
import { Link } from "react-router-dom";

const RelatedPets = ({ pets }) => {
  if (!pets || pets.length === 0) {
    return null;
  }

  return (
    <div className="related-pets-container">
      <h3 className="related-title">Có thể bạn cũng thích 🐾</h3>

      <div className="related-grid">
        {pets.map((pet) => (
          <Link
            to={`/pet/${pet._id}`}
            key={pet._id}
            className="pet-card"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <div className="card-image-wrapper">
              <img
                src={
                  pet.image_url?.startsWith("http")
                    ? pet.image_url
                    : `http://localhost:5000${pet.image_url}`
                }
                alt={pet.name}
                className="card-image"
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/300?text=Pet";
                }}
              />

              {pet.status === "Adopted" && (
                <span className="status-badge">Adopted</span>
              )}
            </div>

            <div className="card-info">
              <div className="card-header">
                <h4 className="pet-name">{pet.name}</h4>
                <span className="pet-breed">{pet.breed}</span>
              </div>

              <div className="pet-details">
                <span>{pet.age}</span>
                <span className="dot-separator"></span>
                <span>{pet.sex === "Male" ? "Đực ♂" : "Cái ♀"}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default RelatedPets;
