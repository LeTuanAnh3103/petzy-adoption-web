// src/components/BreedListPage.jsx
import React, { useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import PetCard from "./PetCard"; // Tái sử dụng PetCard

const BreedListPage = ({ allPets }) => {
  // 1. Dùng useParams để lấy tên giống từ URL
  const { breedName } = useParams();
  // 2. Giải mã lại tên giống (ví dụ: 'Vietnamese%20native%20dog' -> 'Vietnamese native dog')
  const decodedBreedName = decodeURIComponent(breedName);

  // 3. Lọc ra danh sách pet chỉ thuộc giống này và đang chờ nhận nuôi
  const petsOfBreed = useMemo(() => {
    return allPets.filter(
      (pet) =>
        pet.breed === decodedBreedName &&
        (pet.status === "Available for adoption" || pet.status === "Approved")
    );
  }, [allPets, decodedBreedName]);

  return (
    <section className="pet-list-section">
      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <Link to="/adopt" style={{ textDecoration: "none", color: "#8a7463" }}>
          &larr; Back to All Breeds
        </Link>
      </div>
      <h2 className="section-title">Adoption: {decodedBreedName}</h2>

      {petsOfBreed.length > 0 ? (
        <div className="pet-detail-grid">
          {/* 4. Hiển thị từng thú cưng bằng component PetCard */}
          {petsOfBreed.map((pet) => (
            <PetCard key={pet._id} pet={pet} />
          ))}
        </div>
      ) : (
        <p style={{ textAlign: "center" }}>No pets found for this breed.</p>
      )}
    </section>
  );
};

export default BreedListPage;
