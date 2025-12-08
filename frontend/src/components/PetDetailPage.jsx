import React, { useState, useEffect, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../context/AuthContext";
import DetailBanner from "./DetailBanner";
import RelatedPets from "./RelatedPets";
import {
  Mars,
  Venus,
  Calendar,
  Scissors,
  Syringe,
  Clock,
  Heart,
  MessageCircle,
} from "lucide-react";

const PetDetailPage = ({ allPets }) => {
  const { t } = useTranslation();
  const { petId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // --- 1. KHAI BÁO STATE TRƯỚC ---
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [petOwner, setPetOwner] = useState(null);
  const [recommendation, setRecommendation] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);

  // --- 2. TÍNH TOÁN BIẾN (Dựa trên State) ---
  // Phải để sau khi khai báo state 'pet'
  const maxLength = 200;
  const descriptionText = pet?.description || "";
  const isTooLong = descriptionText.length > maxLength;

  // --- 3. FETCH DỮ LIỆU ---
  useEffect(() => {
    const fetchPetData = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`http://localhost:5000/api/pets/${petId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.msg || "Pet not found");
        }

        const { recommendations: related, ...petInfo } = data;

        setPet(petInfo);
        setRecommendation(related || []);
      } catch (err) {
        console.error("Error fetching pet:", err);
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

  // Fetch Owner
  useEffect(() => {
    const fetchPetOwner = async () => {
      if (pet && pet.postedBy) {
        if (typeof pet.postedBy === "string") {
          setPetOwner({ _id: pet.postedBy, name: "Người Đăng Tin" });
        } else if (typeof pet.postedBy === "object") {
          setPetOwner(pet.postedBy);
        }
      } else {
        setPetOwner(null);
      }
    };

    fetchPetOwner();
  }, [pet]);

  // --- 4. RENDER UI ---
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

  // Logic hiển thị
  const isWaiting =
    pet.status === "Available for adoption" || pet.status === "Approved";
  const hasWaitingDays =
    typeof pet.waiting_days === "number" && pet.waiting_days >= 0;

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
          {/* --- CỘT TRÁI: ẢNH --- */}
          <div className="detail-images">
            <img src={imageUrl} alt={pet.name} className="main-image" />
          </div>

          {/* --- CỘT PHẢI: THÔNG TIN --- */}
          <div className="detail-info-content">
            <h1 className="pet-detail-name" style={{ fontSize: "3rem" }}>
              {pet.name}
            </h1>
            <span className="pet-code">
              ID: {pet.code || `#${pet._id.slice(-6).toUpperCase()}`}
            </span>

            {/* Badges */}
            <div className="pet-stats-grid">
              <div className="stat-badge teal">
                {pet.sex === "Male" ? <Mars size={18} /> : <Venus size={18} />}
                <span>
                  {t("petDetail.sex", { defaultValue: "Sex" })}: {pet.sex}
                </span>
              </div>

              <div className="stat-badge teal">
                <Calendar size={18} />
                <span>
                  {t("petDetail.age", { defaultValue: "Age" })}: {pet.age}
                </span>
              </div>

              <div className="stat-badge teal">
                <Scissors size={18} />
                <span>
                  {t("petDetail.neuter", { defaultValue: "Neuter" })}:{" "}
                  {neuterText}
                </span>
              </div>

              <div className="stat-badge teal">
                <Syringe size={18} />
                <span>
                  {t("petDetail.vaccine", { defaultValue: "Vaccine" })}:{" "}
                  {vaccineText}
                </span>
              </div>
            </div>

            {/* Waiting Alert */}
            {isWaiting && hasWaitingDays && (
              <div className="waiting-alert">
                <Clock size={20} style={{ marginRight: "10px" }} />
                {t("petDetail.waiting", {
                  defaultValue: "I've been waiting: ",
                })}
                <span>
                  {pet.waiting_days}{" "}
                  {t("petDetail.days", { defaultValue: "days" })}
                </span>
              </div>
            )}

            {/* Description với logic Xem thêm */}
            <div className="description pet-story">
              <p style={{ whiteSpace: "pre-line", display: "inline" }}>
                {isExpanded || !isTooLong
                  ? descriptionText
                  : `${descriptionText.slice(0, maxLength)}... `}
              </p>

              {isTooLong && (
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="see-more-btn"
                >
                  {isExpanded ? "Thu gọn" : "Xem thêm"}
                </button>
              )}
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              <button className="btn-adopt">ADOPTION CONTACT</button>

              {user && petOwner && user._id !== petOwner._id && (
                <button onClick={handleStartChat} className="chat-button">
                  <MessageCircle size={20} />
                  {t("chat.chatWith", { defaultValue: "Chat with Owner" })}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Recommendation */}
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
