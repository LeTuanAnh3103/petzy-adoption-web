// src/components/BreedDetailPage.js

import React, { useMemo, useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  Home,
  MapPin,
  User,
  Cake,
  Scissors,
  CheckCircle,
  Filter,
  X, // Icon đóng modal
} from "lucide-react";
import DetailBanner from "./DetailBanner";

const BreedDetailPage = ({ allPets }) => {
  const { t } = useTranslation();
  const { breedName } = useParams();
  const decodedBreedName = decodeURIComponent(breedName);

  // --- STATE CHÍNH (Áp dụng lên danh sách) ---
  const [filters, setFilters] = useState({
    province: "",
    age: "",
    neutered: "",
  });

  // --- STATE TẠM (Dùng trong Modal) ---
  const [tempFilters, setTempFilters] = useState({
    province: "",
    age: "",
    neutered: "",
  });

  // State điều khiển Modal
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Danh sách tỉnh thành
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

  // --- LOGIC: Mở Modal & Đồng bộ State ---
  const openModal = () => {
    setTempFilters({ ...filters }); // Reset state tạm về giống state hiện tại
    setIsModalOpen(true);
    // Khóa cuộn trang web khi mở modal
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setIsModalOpen(false);
    document.body.style.overflow = "unset";
  };

  const applyFilters = () => {
    setFilters({ ...tempFilters }); // Lưu state tạm vào state chính
    closeModal();
  };

  const resetTempFilters = () => {
    setTempFilters({
      province: "",
      age: "",
      neutered: "",
    });
  };

  // Helper chọn toggle dạng chip trong modal
  const handleTempChipClick = (field, value) => {
    setTempFilters((prev) => ({
      ...prev,
      [field]: prev[field] === value ? "" : value, // Nếu chọn rồi thì bỏ chọn
    }));
  };

  // --- LOGIC LỌC DỮ LIỆU (Dựa trên State CHÍNH 'filters') ---
  const petsOfBreed = useMemo(() => {
    if (!allPets) return [];

    return allPets.filter((pet) => {
      // 1. Status - Include all non-adopted pets
      const statusMatch = pet.status !== "Adopted" && pet.status !== "Rejected";

      // 2. Breed - Handle "Unknown Breed" and case-insensitive
      const petBreed = (pet.breed || "").trim().toLowerCase();
      const targetBreed = decodedBreedName.trim().toLowerCase();

      // If target is "unknown breed", match empty, null, or "unknown breed"
      let breedMatch;
      if (targetBreed === "unknown breed" || targetBreed === "unknown") {
        breedMatch =
          !petBreed || petBreed === "unknown breed" || petBreed === "unknown";
      } else {
        breedMatch = petBreed === targetBreed;
      }

      // 3. Các bộ lọc động
      const provinceMatch =
        !filters.province || pet.province === filters.province;
      const ageMatch = !filters.age || pet.age === filters.age;
      // Lưu ý: pet.neuter trong DB là boolean, cần ép kiểu
      const neuteredMatch =
        filters.neutered === "" || String(pet.neuter) === filters.neutered;

      return (
        statusMatch && breedMatch && provinceMatch && ageMatch && neuteredMatch
      );
    });
  }, [allPets, decodedBreedName, filters]);

  // Đếm số lượng kết quả dự kiến (để hiển thị trong nút Áp dụng nếu muốn)
  // (Ở đây mình giữ đơn giản là nút Áp dụng)

  const isFiltering = filters.province || filters.age || filters.neutered;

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
        {/* THANH CÔNG CỤ TRÊN CÙNG */}
        <div className="breed-detail-header">
          <Link to="/adopt" className="breed-detail-back-btn">
            <ArrowLeft size={20} />
            <span>{t("petDetail.back", { defaultValue: "Back" })}</span>
          </Link>

          {/* Nút Mở Bộ Lọc Modal */}
          <button className="open-filter-btn" onClick={openModal}>
            <Filter size={18} />
            {t("petDetail.breedFilter", { defaultValue: "Bộ lọc tìm kiếm" })}
            {isFiltering && <span className="filter-badge-dot"></span>}
          </button>
        </div>

        {/* --- DANH SÁCH THÚ CƯNG --- */}
        {petsOfBreed.length > 0 ? (
          <div className="pet-grid">
            {petsOfBreed.map((pet) => (
              <div key={pet._id} className="pet-card">
                <div className="pet-card-image-wrapper">
                  <img
                    src={pet.image_url}
                    alt={pet.name}
                    className="pet-card-image"
                  />
                  {pet.neuter && (
                    <span className="status-badge-neutered">Đã triệt sản</span>
                  )}
                </div>

                <div style={{ padding: "15px" }}>
                  <h3 className="pet-card-name">{pet.name}</h3>
                  <p className="pet-card-info">
                    <Home size={18} className="info-icon" />{" "}
                    {t("petDetail.breed", { defaultValue: "Breed" })}:{" "}
                    {pet.breed}
                  </p>
                  <p className="pet-card-info">
                    <MapPin size={18} className="info-icon" /> {pet.province}
                  </p>
                  <p className="pet-card-info">
                    <User size={18} className="info-icon" />{" "}
                    {t("petDetail.sex", { defaultValue: "Sex" })}:{" "}
                    {t(`petDetail.${pet.sex?.toLowerCase()}`, {
                      defaultValue: pet.sex,
                    })}
                  </p>
                  <p className="pet-card-info">
                    <Cake size={18} className="info-icon" />{" "}
                    {t("petDetail.age", { defaultValue: "Age" })}:{" "}
                    {t(`petDetail.${pet.age?.toLowerCase()}`, {
                      defaultValue: pet.age,
                    })}
                  </p>
                  <p className="pet-card-info">
                    <Scissors size={18} className="info-icon" />{" "}
                    {t("petDetail.neutered", { defaultValue: "Neutered" })}:{" "}
                    {pet.neuter
                      ? t("petDetail.yes", { defaultValue: "Yes" })
                      : t("petDetail.no", { defaultValue: "No" })}
                  </p>
                  <p className="pet-card-info">
                    <CheckCircle size={18} className="info-icon" />{" "}
                    {t("petDetail.vaccinated", { defaultValue: "Vaccinated" })}:{" "}
                    {pet.vaccine
                      ? t("petDetail.yes", { defaultValue: "Yes" })
                      : t("petDetail.no", { defaultValue: "No" })}
                  </p>

                  <Link
                    to={`/pet/${pet._id}`}
                    className="pet-card-view-details"
                  >
                    {t("petDetail.viewDetails", {
                      defaultValue: "View Details",
                    })}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-result-container">
            <Filter size={48} style={{ marginBottom: "15px", opacity: 0.5 }} />
            <p>Không tìm thấy thú cưng nào phù hợp.</p>
            <button
              onClick={() =>
                setFilters({ province: "", age: "", neutered: "" })
              }
              className="reset-btn"
            >
              Xóa bộ lọc
            </button>
          </div>
        )}
      </section>

      {/* --- MODAL BỘ LỌC --- */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            {/* Header Modal */}
            <div className="modal-header">
              <h3>Tất cả bộ lọc</h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <X size={24} />
              </button>
            </div>

            {/* Body Modal: Các nhóm lọc */}
            <div className="modal-body">
              {/* Nhóm 2: Độ tuổi */}
              <div className="filter-section">
                <div className="filter-label">Độ tuổi</div>
                <div className="filter-chips-wrapper">
                  {["Young", "Mature", "Senior"].map((item) => (
                    <button
                      key={item}
                      className={`modal-chip ${
                        tempFilters.age === item ? "active" : ""
                      }`}
                      onClick={() => handleTempChipClick("age", item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Nhóm 3: Triệt sản */}
              <div className="filter-section">
                <div className="filter-label">Tình trạng sức khỏe</div>
                <div className="filter-chips-wrapper">
                  <button
                    className={`modal-chip ${
                      tempFilters.neutered === "true" ? "active" : ""
                    }`}
                    onClick={() => handleTempChipClick("neutered", "true")}
                  >
                    Đã triệt sản
                  </button>
                  <button
                    className={`modal-chip ${
                      tempFilters.neutered === "false" ? "active" : ""
                    }`}
                    onClick={() => handleTempChipClick("neutered", "false")}
                  >
                    Chưa triệt sản
                  </button>
                </div>
              </div>

              {/* Nhóm 4: Địa điểm (Dropdown cho gọn) */}
              <div className="filter-section">
                <div className="filter-label">Khu vực / Tỉnh thành</div>
                <select
                  className="modal-select"
                  value={tempFilters.province}
                  onChange={(e) =>
                    setTempFilters({ ...tempFilters, province: e.target.value })
                  }
                >
                  <option value="">Tất cả tỉnh thành</option>
                  {provinces.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Footer Modal: Nút hành động */}
            <div className="modal-footer">
              <button className="modal-reset-btn" onClick={resetTempFilters}>
                Thiết lập lại
              </button>
              <button className="modal-apply-btn" onClick={applyFilters}>
                Xem kết quả
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BreedDetailPage;
