// src/components/PetDetailPage.jsx
import React, { useState, useEffect, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next"; // 1. Import hook dịch
import { AuthContext } from "../context/AuthContext";
import DetailBanner from "./DetailBanner";

const PetDetailPage = ({ allPets }) => {
  const { t } = useTranslation(); // 2. Lấy hàm dịch
  const { petId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  // 3. Tạo state riêng cho trang này
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [petOwner, setPetOwner] = useState(null); // State để lưu chủ pet

  // 4. Dùng useEffect để tìm hoặc fetch pet
  useEffect(() => {
    const findPet = async () => {
      setLoading(true);
      setError("");

      // Bước A: Thử tìm pet trong danh sách allPets (tải nhanh)
      const petFromList = allPets.find((p) => p._id === petId);

      if (petFromList) {
        setPet(petFromList);
        setLoading(false);
      } else {
        // Bước B: Nếu không tìm thấy (là pet mới), gọi API để fetch
        try {
          const response = await fetch(
            `http://localhost:5000/api/pets/${petId}`
          );
          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.msg || "Pet not found");
          }
          setPet(data);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      }
    };

    findPet();
  }, [petId, allPets]); // Chạy lại khi petId hoặc allPets thay đổi
  useEffect(() => {
    const fetchPetOwner = async () => {
      if (pet && pet.postedBy) {
        // pet.postedBy có thể là một ObjectId (chuỗi) hoặc một object (nếu đã populate)

        // Nếu postedBy chưa phải là object (chỉ là ID)
        if (typeof pet.postedBy === "string") {
          try {
            // Chúng ta cần một API để lấy thông tin user
            // Tạm thời, chúng ta sẽ tạo một object giả
            // LƯU Ý: Bạn sẽ cần tạo API GET /api/users/:id để lấy tên
            setPetOwner({ _id: pet.postedBy, name: "Người Đăng Tin" });
          } catch (e) {
            setPetOwner(null);
          }
        }
        // Nếu API đã populate sẵn (tốt nhất)
        else if (typeof pet.postedBy === "object") {
          setPetOwner(pet.postedBy);
        }
      } else {
        // Nếu pet là data cào về (không có postedBy)
        setPetOwner(null);
      }
    };

    fetchPetOwner();
  }, [pet]);
  // 5. Hiển thị trạng thái loading
  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        Loading pet details...
      </div>
    );
  }

  const handleStartChat = () => {
    if (petOwner) {
      navigate("/chat", { state: { recipient: petOwner } });
    }
  };

  // 6. Hiển thị lỗi
  if (error || !pet) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <h2>{t("petDetail.notFound", { defaultValue: "Pet not found!" })}</h2>
        <Link to="/">
          {t("petDetail.backToHome", { defaultValue: "Back to Home" })}
        </Link>
      </div>
    );
  }

  // 7. SỬA LỖI LINK ẢNH: Tự động thêm prefix cho ảnh upload
  const imageUrl = pet.image_url.startsWith("http")
    ? pet.image_url
    : `http://localhost:5000${pet.image_url}`;

  // 8. SỬA LỖI 0 NGÀY: Kiểm tra logic rõ ràng
  const isWaiting =
    pet.status === "Available for adoption" || pet.status === "Approved";
  const hasWaitingDays =
    typeof pet.waiting_days === "number" && pet.waiting_days >= 0;

  // 9. Dịch các giá trị Yes/No
  const neuterText = pet.neuter
    ? t("common.yes", { defaultValue: "Yes" })
    : t("common.no", { defaultValue: "No" });
  const vaccineText = pet.vaccine
    ? t("common.yes", { defaultValue: "Yes" })
    : t("common.no", { defaultValue: "No" });

  // 10. Nếu thành công, hiển thị nội dung trang chi tiết
  return (
    <>
      <DetailBanner pet={pet} />
      <section className="pet-detail-page">
        <div className="detail-container">
          <div className="detail-images">
            <img src={imageUrl} alt={pet.name} className="main-image" />
          </div>
          <div className="detail-info-content">
            <h1>{pet.name}</h1>
            <div className="info-grid">
              <p>
                <strong>{t("petDetail.sex", { defaultValue: "Sex" })}:</strong>{" "}
                {pet.sex}
              </p>
              <p>
                <strong>{t("petDetail.age", { defaultValue: "Age" })}:</strong>{" "}
                {pet.age}
              </p>
              <p>
                <strong>
                  {t("petDetail.neuter", { defaultValue: "Neuter" })}:
                </strong>{" "}
                {neuterText}
              </p>
              <p>
                <strong>
                  {t("petDetail.vaccine", { defaultValue: "Vaccine" })}:
                </strong>{" "}
                {vaccineText}
              </p>
            </div>

            {/* Áp dụng logic kiểm tra mới */}
            {isWaiting && hasWaitingDays && (
              <p className="waiting-days">
                {t("petDetail.waiting", {
                  defaultValue: "I've been waiting: ",
                })}
                <strong>
                  {pet.waiting_days}{" "}
                  {t("petDetail.days", { defaultValue: "days" })}
                </strong>
              </p>
            )}

            <div className="description">
              {/* Thêm style để giữ định dạng xuống dòng của mô tả */}
              <p style={{ whiteSpace: "pre-line" }}>{pet.description}</p>
            </div>

            {user && petOwner && user._id !== petOwner._id && (
              <button onClick={handleStartChat} className="chat-button">
                {t("chat.chatWith", { defaultValue: "Chat with Owner" })}
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default PetDetailPage;
