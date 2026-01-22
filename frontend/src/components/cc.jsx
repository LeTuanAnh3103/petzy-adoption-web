// src/components/BreedDetailPage.js

import React, { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Filter, // Thêm icon filter cho đẹp
} from "lucide-react";
import DetailBanner from "./DetailBanner";

// Đưa danh sách tỉnh ra ngoài component để tránh khởi tạo lại mỗi lần render
const PROVINCES = [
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

const BreedDetailPage = ({ allPets }) => {
  const { breedName } = useParams();
  const decodedBreedName = decodeURIComponent(breedName);

  // State cho bộ lọc
  const [selectedProvince, setSelectedProvince] = useState("");
  const [selectedAge, setSelectedAge] = useState("");

  // Logic lọc dữ liệu
  const petsOfBreed = useMemo(() => {
    return allPets.filter((pet) => {
      // So sánh không phân biệt hoa thường để an toàn hơn
      const breedMatch =
        pet.breed?.toLowerCase() === decodedBreedName.toLowerCase();
      const provinceMatch =
        !selectedProvince || pet.province === selectedProvince;
      const ageMatch = !selectedAge || pet.age === selectedAge;

      return breedMatch && provinceMatch && ageMatch;
    });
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
        {/* --- HEADER & FILTERS --- */}
        <div className="breed-detail-header">
          <Link to="/adopt" className="breed-detail-back-btn">
            <ArrowLeft size={20} />
            <span>Back</span>
          </Link>

          <div className="additional-filters">
            <div className="filter-group">
              <Filter size={16} color="#666" style={{ marginRight: 5 }} />
              <select
                value={selectedProvince}
                onChange={(e) => setSelectedProvince(e.target.value)}
                className="filter-select"
              >
                <option value="">Tất cả tỉnh thành</option>
                {PROVINCES.map((province) => (
                  <option key={province} value={province}>
                    {province}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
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
            </div>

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

        {/* --- DANH SÁCH THÚ CƯNG --- */}
        {petsOfBreed.length > 0 ? (
          <div className="pet-grid">
            {petsOfBreed.map((pet) => (
              <div key={pet._id} className="pet-card">
                {/* 1. Ảnh */}
                <div className="pet-image-container">
                  <img
                    src={pet.image_url}
                    alt={pet.name}
                    className="pet-card-image" // Class cũ của bạn, nhớ đổi tên class CSS nếu dùng code mới của tôi
                    // Hoặc đổi thành className="pet-image" cho khớp CSS bài trước
                  />
                </div>

                <div className="pet-card-body">
                  {/* 2. Tên & Giống */}
                  <div>
                    <h3 className="pet-card-name">{pet.name}</h3>
                    <p className="pet-card-breed">{pet.breed}</p>
                  </div>

                  {/* 3. Badges thông tin (Thay thế cho danh sách dài dòng cũ) */}
                  <div className="pet-card-badges">
                    {/* Badge Giới tính */}
                    <span className="info-badge sex">
                      <i
                        className={`fas fa-${
                          pet.sex === "Male" ? "mars" : "venus"
                        }`}
                      ></i>
                      {pet.sex}
                    </span>

                    {/* Badge Tuổi */}
                    <span className="info-badge age">
                      <i className="fas fa-birthday-cake"></i>
                      {pet.age}
                    </span>
                  </div>

                  {/* 4. Địa điểm */}
                  <div className="pet-card-location">
                    <MapPin size={14} />
                    {pet.province}
                  </div>

                  {/* 5. Nút Xem chi tiết (Đã sửa thành Link) */}
                  <Link
                    to={`/pet/${pet._id}`}
                    className="pet-card-view-details"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-results">
            <p>Không tìm thấy thú cưng nào phù hợp với bộ lọc.</p>
            <button
              onClick={() => {
                setSelectedProvince("");
                setSelectedAge("");
              }}
              style={{
                color: "var(--secondary)",
                textDecoration: "underline",
                border: "none",
                background: "none",
                cursor: "pointer",
              }}
            >
              Xóa bộ lọc để thử lại
            </button>
          </div>
        )}
      </section>
    </>
  );
};

export default BreedDetailPage;
