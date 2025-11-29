// src/components/BreedListPage.jsx
import React, { useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import PetCard from "./PetCard"; // Tái sử dụng PetCard
import DetailBanner from "./DetailBanner";

const BreedListPage = ({ allPets }) => {
  // 1. Dùng useParams để lấy tên giống và species từ URL
  const { breedName, species: urlSpecies } = useParams();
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

  // Xác định species từ URL hoặc từ danh sách pets lọc được
  const species = urlSpecies || petsOfBreed[0]?.species || "";
  let lastCrumb = decodedBreedName;
  let adoptLink = "/adopt";
  if (species.toLowerCase() === "dog" || species.toLowerCase() === "dogs") {
    lastCrumb = "Dogs ready for adoption";
    adoptLink = "/adopt?species=dog";
  } else if (
    species.toLowerCase() === "cat" ||
    species.toLowerCase() === "cats"
  ) {
    lastCrumb = "Cats ready for adoption";
    adoptLink = "/adopt?species=cat";
  }

  const breadcrumbs = [
    { name: "Home", link: "/" },
    { name: "Adopt", link: adoptLink },
    { name: lastCrumb },
  ];

  return (
    <>
      <DetailBanner title={decodedBreedName} breadcrumbs={breadcrumbs} />
      <section className="pet-list-section">
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <Link
            to="/adopt"
            style={{ textDecoration: "none", color: "#8a7463" }}
          ></Link>
        </div>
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
    </>
  );
};

export default BreedListPage;
