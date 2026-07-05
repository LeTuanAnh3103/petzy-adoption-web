import { assetUrl } from "../config/api";
// src/components/PetCard.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next"; // 1. Import hook dịch
import { motion } from "framer-motion";
import { Sparkles, Cake, Syringe, Hourglass } from "lucide-react";
const PetCard = ({ pet, species, breed }) => {
  const { t } = useTranslation(); // 2. Lấy hàm dịch

  // Xây dựng URL động dựa trên context
  const petUrl =
    species && breed
      ? `/adopt/${species}/${encodeURIComponent(pet.name)}`
      : `/pet/${pet._id}`;

  // 3. SỬA LỖI LINK ẢNH: Tự động thêm prefix cho ảnh upload
  const imageUrl = pet.image_url.startsWith("http")
    ? pet.image_url
    : assetUrl(pet.image_url);

  // 4. SỬA LỖI 0 NGÀY: Kiểm tra logic rõ ràng
  const isWaiting =
    pet.status === "Available for adoption" || pet.status === "Approved";
  // Kiểm tra xem waiting_days có phải là một con số (kể cả 0)
  const hasWaitingDays =
    typeof pet.waiting_days === "number" && pet.waiting_days >= 0;

  return (
    <Link to={petUrl} className="pet-card-link">
      <motion.div
        className="pet-detail-card"
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        viewport={{ once: true }}
        // Hiệu ứng Hover (Nổi lên)
        whileHover={{
          y: -10, // Bay lên 10px
          boxShadow: "0px 10px 20px rgba(0,0,0,0.15)", // Đổ bóng đậm hơn
        }}
      >
        {/* Banner "ADOPTED" (Code của bạn - đã giữ lại) */}
        {pet.status === "Adopted" && (
          <div className="adopted-banner">
            {t("petCard.adopted", { defaultValue: "ADOPTED" })}
          </div>
        )}

        <img src={imageUrl} alt={pet.name} className="pet-detail-image" />

        <div className="pet-detail-info">
          <h3 className="pet-detail-name">{pet.name}</h3>
          <p className="pet-detail-breed">{pet.breed}</p>
          <hr className="divider" />
          <div className="pet-attributes">
            <p>
              <Sparkles size={16} color="#2A9D8F" />{" "}
              {t("petCard.sex", { defaultValue: "Sex" })}:{" "}
              <span>{pet.sex}</span>
            </p>
            <p>
              <Cake size={16} color="#2A9D8F" />{" "}
              {t("petCard.age", { defaultValue: "Age" })}:{" "}
              <span>{pet.age}</span>
            </p>
            <p>
              <Syringe size={16} color="#2A9D8F" />{" "}
              {t("petCard.neuter", { defaultValue: "Neuter" })}:{" "}
              <span>
                {pet.neuter
                  ? t("common.yes", { defaultValue: "Yes" })
                  : t("common.no", { defaultValue: "No" })}
              </span>
            </p>

            {/* 5. ÁP DỤNG LOGIC MỚI: Hiển thị nếu isWaiting VÀ hasWaitingDays */}
            {isWaiting && hasWaitingDays && (
              <p className="home-waiting-days">
                <Hourglass size={16} color="#2A9D8F" />{" "}
                {t("petCard.waiting", { defaultValue: "Waiting" })}:{" "}
                <span>
                  {pet.waiting_days}{" "}
                  {t("petDetail.days", { defaultValue: "days" })}
                </span>
              </p>
            )}

            {/* Chữ "I have a new home!" (Code của bạn - đã giữ lại và dịch) */}
            {pet.status === "Adopted" && (
              <p className="adopted-text">
                {t("petCard.adoptedHome", {
                  defaultValue: "I have a new home!",
                })}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

export default PetCard;
