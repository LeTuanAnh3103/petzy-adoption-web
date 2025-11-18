// src/components/BreedDetailPage.js

import React, { useMemo } from "react";
import { useParams, Link } from "react-router-dom";

const BreedDetailPage = ({ allPets }) => {
  // 1. Lấy tên giống từ URL
  const { breedName } = useParams();
  const decodedBreedName = decodeURIComponent(breedName);

  // 2. Lọc ra danh sách pet chỉ thuộc giống này
  const petsOfBreed = useMemo(() => {
    return allPets.filter((pet) => pet.breed === decodedBreedName);
  }, [allPets, decodedBreedName]);

  return (
    <section className="breed-detail-section">
      <Link to="/adoption" className="back-button">
        &larr; Back to all breeds
      </Link>
      <h2 className="section-title">Pets of breed: {decodedBreedName}</h2>

      {petsOfBreed.length > 0 ? (
        <div className="pet-grid">
          {/* 3. Hiển thị từng thú cưng */}
          {petsOfBreed.map((pet) => (
            <div key={pet._id} className="pet-card">
              <img
                src={pet.image_url}
                alt={pet.name}
                className="pet-card-image"
              />
              <h3 className="pet-card-name">{pet.name}</h3>
              <p className="pet-card-info">Age: {pet.age}</p>
              <p className="pet-card-info">Sex: {pet.sex}</p>
            </div>
          ))}
        </div>
      ) : (
        <p>No pets found for this breed.</p>
      )}
    </section>
  );
};

export default BreedDetailPage;
