import React, { useState, useEffect, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../context/AuthContext";
import DetailBanner from "./DetailBanner";
import RelatedPets from "./RelatedPets"; // Đảm bảo bạn đã có file này trong cùng thư mục hoặc chỉnh đường dẫn đúng

const PetDetailPage = ({ allPets }) => {
  const { t } = useTranslation();
  const { petId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // State
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [petOwner, setPetOwner] = useState(null);
  const [recommendation, setRecommendation] = useState([]); // State lưu danh sách gợi ý từ AI

  // 1. Fetch dữ liệu Pet + Recommendation
  useEffect(() => {
    const fetchPetData = async () => {
      setLoading(true);
      setError("");

      try {
        // LUÔN GỌI API để lấy dữ liệu mới nhất và danh sách gợi ý (recommendations)
        // Backend trả về: { ...petInfo, recommendations: [...] }
        const response = await fetch(`http://localhost:5000/api/pets/${petId}`);
        const data = await response.json();
        console.log("Fetched pet data:", data);
        console.log("Fetched pet recommendations:", data.recommendations);
        if (!response.ok) {
          throw new Error(data.msg || "Pet not found");
        }

        // Tách danh sách gợi ý ra khỏi thông tin pet
        const { recommendations: related, ...petInfo } = data;

        setPet(petInfo);
        setRecommendation(related || []); // Lưu gợi ý vào state
      } catch (err) {
        console.error("Error fetching pet:", err);
        // Fallback: Nếu API lỗi nhưng có data trong allPets thì dùng tạm (nhưng sẽ không có gợi ý)
        const petFromList = allPets.find((p) => p._id === petId);
        if (petFromList) {
          setPet(petFromList);
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPetData();
  }, [petId, allPets]);

  // 2. Fetch thông tin chủ sở hữu (Pet Owner)
  useEffect(() => {
    const fetchPetOwner = async () => {
      if (pet && pet.postedBy) {
        if (typeof pet.postedBy === "string") {
          // Nếu chỉ có ID, tạm thời set giả hoặc cần gọi API user
          setPetOwner({ _id: pet.postedBy, name: "Người Đăng Tin" });
        } else if (typeof pet.postedBy === "object") {
          // Nếu đã populate
          setPetOwner(pet.postedBy);
        }
      } else {
        setPetOwner(null);
      }
    };

    fetchPetOwner();
  }, [pet]);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        Loading pet details...
      </div>
    );
  }

  const handleStartChat = () => {
    if (petOwner && pet) {
      navigate("/chat", {
        state: {
          recipient: petOwner,
          petContext: pet,
        },
      });
    }
  };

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

  // Xử lý URL ảnh
  const imageUrl = pet.image_url?.startsWith("http")
    ? pet.image_url
    : `http://localhost:5000${pet.image_url}`;

  // Logic hiển thị ngày chờ
  const isWaiting =
    pet.status === "Available for adoption" || pet.status === "Approved";
  const hasWaitingDays =
    typeof pet.waiting_days === "number" && pet.waiting_days >= 0;

  // Dịch Yes/No
  const neuterText = pet.neuter
    ? t("common.yes", { defaultValue: "Yes" })
    : t("common.no", { defaultValue: "No" });
  const vaccineText = pet.vaccine
    ? t("common.yes", { defaultValue: "Yes" })
    : t("common.no", { defaultValue: "No" });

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

      {/* --- PHẦN GỢI Ý THÚ CƯNG (AI RECOMMENDATION) --- */}
      <div
        className="recommendation-section"
        style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 20px 40px" }}
      >
        <RelatedPets pets={recommendation} />
      </div>
    </>
  );
};

export default PetDetailPage;
