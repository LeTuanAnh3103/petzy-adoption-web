// src/components/BreedDetailPage.js

import React, { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  MapPin,
  User,
  Cake,
  Scissors,
  CheckCircle,
} from "lucide-react";
import DetailBanner from "./DetailBanner";

const BreedDetailPage = ({ allPets }) => {
  // 1. Lấy tên giống từ URL
  const { breedName } = useParams();
  const decodedBreedName = decodeURIComponent(breedName);

  // State cho bộ lọc
  const [selectedProvince, setSelectedProvince] = useState("");
  const [selectedAge, setSelectedAge] = useState("");

  // Danh sách 34 tỉnh thành
  const provinces = [
    "Tỉnh Tuyên Quang",
    "Tỉnh Lào Cai",
    "Tỉnh Thái Nguyên",
    "Tỉnh Phú Thọ",
    "Tỉnh Bắc Ninh",
    "Tỉnh Hưng Yên",
    "Thành phố Hải Phòng",
    "Tỉnh Ninh Bình",
    "Tỉnh Quảng Trị",
    "Thành phố Đà Nẵng",
    "Tỉnh Quảng Ngãi",
    "Tỉnh Gia Lai",
    "Tỉnh Khánh Hòa",
    "Tỉnh Lâm Đồng",
    "Tỉnh Đắk Lắk",
    "Thành phố Hồ Chí Minh",
    "Tỉnh Đồng Nai",
    "Tỉnh Tây Ninh",
    "Thành phố Cần Thơ",
    "Tỉnh Vĩnh Long",
    "Tỉnh Đồng Tháp",
    "Tỉnh Cà Mau",
    "Tỉnh An Giang",
    "Thành phố Hà Nội",
    "Thành phố Huế",
    "Tỉnh Lai Châu",
    "Tỉnh Điện Biên",
    "Tỉnh Sơn La",
    "Tỉnh Lạng Sơn",
    "Tỉnh Quảng Ninh",
    "Tỉnh Thanh Hóa",
    "Tỉnh Nghệ An",
    "Tỉnh Hà Tĩnh",
    "Tỉnh Cao Bằng",
  ];

  // 2. Lọc ra danh sách pet chỉ thuộc giống này và áp dụng bộ lọc
  const petsOfBreed = useMemo(() => {
    const filtered = allPets.filter((pet) => {
      const breedMatch = pet.breed === decodedBreedName;
      const provinceMatch =
        !selectedProvince || pet.province === selectedProvince;
      const ageMatch = !selectedAge || pet.age === selectedAge;

      return breedMatch && provinceMatch && ageMatch;
    });
    console.log("Breed Name:", decodedBreedName);
    console.log("All Pets:", allPets);
    console.log("Filtered Pets:", filtered);
    return filtered;
  }, [allPets, decodedBreedName, selectedProvince, selectedAge]);

  const bannerBreadcrumbs = [
    { name: "Home", link: "/" },
    { name: "Adopt", link: "/adopt" },
    { name: decodedBreedName },
  ];

  return (
    <>
      <DetailBanner
        title={`Pets of breed: ${decodedBreedName}`}
        breadcrumbs={bannerBreadcrumbs}
      />
      <section className="breed-detail-section">
        {/* Bộ lọc + Back Button */}
        <div className="breed-detail-header">
          <Link to="/adopt" className="breed-detail-back-btn">
            <ArrowLeft size={20} />
            <span>Back</span>
          </Link>

          <div className="additional-filters">
            <select
              value={selectedProvince}
              onChange={(e) => setSelectedProvince(e.target.value)}
              className="filter-select"
            >
              <option value="">Tất cả tỉnh thành</option>
              {provinces.map((province) => (
                <option key={province} value={province}>
                  {province}
                </option>
              ))}
            </select>

            <select
              value={selectedAge}
              onChange={(e) => setSelectedAge(e.target.value)}
              className="filter-select"
            >
              <option value="">Tất cả độ tuổi</option>
              <option value="Young">Young (Trẻ)</option>
              <option value="Mature">Mature (Trưởng thành)</option>
              <option value="Senior">Senior (Già)</option>
            </select>

            {(selectedProvince || selectedAge) && (
              <button
                onClick={() => {
                  setSelectedProvince("");
                  setSelectedAge("");
                }}
                className="clear-filters-btn"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>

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
                <div style={{ padding: "15px" }}>
                  <h3 className="pet-card-name">{pet.name}</h3>
                  <p className="pet-card-info">
                    <Home
                      size={18}
                      style={{
                        display: "inline",
                        marginRight: "8px",
                        verticalAlign: "middle",
                        color: "var(--secondary)",
                      }}
                    />
                    Breed: {pet.breed}
                  </p>
                  <p className="pet-card-info">
                    <MapPin
                      size={18}
                      style={{
                        display: "inline",
                        marginRight: "8px",
                        verticalAlign: "middle",
                        color: "var(--secondary)",
                      }}
                    />
                    Location: {pet.province}
                  </p>
                  <p className="pet-card-info">
                    <User
                      size={18}
                      style={{
                        display: "inline",
                        marginRight: "8px",
                        verticalAlign: "middle",
                        color: "var(--secondary)",
                      }}
                    />
                    Sex: {pet.sex}
                  </p>
                  <p className="pet-card-info">
                    <Cake
                      size={18}
                      style={{
                        display: "inline",
                        marginRight: "8px",
                        verticalAlign: "middle",
                        color: "var(--secondary)",
                      }}
                    />
                    Age: {pet.age}
                  </p>
                  <p className="pet-card-info">
                    <Scissors
                      size={18}
                      style={{
                        display: "inline",
                        marginRight: "8px",
                        verticalAlign: "middle",
                        color: "var(--secondary)",
                      }}
                    />
                    Neutered: {pet.neutered ? "Yes" : "No"}
                  </p>
                  <p className="pet-card-info">
                    <CheckCircle
                      size={18}
                      style={{
                        display: "inline",
                        marginRight: "8px",
                        verticalAlign: "middle",
                        color: "var(--secondary)",
                      }}
                    />
                    Vaccinated: {pet.vaccinated ? "Yes" : "No"}
                  </p>
                  <a href={`/pet/${pet._id}`} className="pet-card-view-details">
                    View Details
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p
            style={{
              textAlign: "center",
              padding: "40px 20px",
              fontSize: "1.1rem",
              color: "#888",
            }}
          >
            Không tìm thấy thú cưng nào phù hợp với bộ lọc.
          </p>
        )}
      </section>
    </>
  );
};

export default BreedDetailPage;
