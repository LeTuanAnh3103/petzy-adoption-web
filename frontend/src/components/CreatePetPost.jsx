// frontend/src/components/CreatePetPost.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
// import './AuthForm.css'; // Đảm bảo dùng CSS chung

const CreatePetPost = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: "",
    species: "Dog",
    breed: "",
    age: "Young",
    sex: "Male",
    neuter: false,
    vaccine: false,
    description: "",
    status: "Pending",
  });
  const [imageFile, setImageFile] = useState(null);
  const [existingImage, setExistingImage] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const { petId } = useParams();

  const isEditMode = Boolean(petId);

  // Tải dữ liệu pet nếu ở chế độ Sửa
  useEffect(() => {
    if (isEditMode) {
      setLoading(true);
      const fetchPetData = async () => {
        try {
          const response = await fetch(
            `http://localhost:5000/api/pets/${petId}`
          );
          const data = await response.json();
          if (!response.ok) throw new Error(data.msg || "Pet not found");

          setFormData({
            name: data.name,
            species: data.species,
            breed: data.breed || "",
            age: data.age,
            sex: data.sex,
            neuter: data.neuter,
            vaccine: data.vaccine,
            description: data.description,
            status: data.status,
          });
          setExistingImage(data.image_url);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchPetData();
    }
  }, [isEditMode, petId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    const token = localStorage.getItem("token");
    const postFormData = new FormData();

    // Thêm các trường text vào FormData
    for (const key in formData) {
      postFormData.append(key, formData[key]);
    }
    // Thêm file ảnh (nếu người dùng chọn file mới)
    if (imageFile) {
      postFormData.append("image", imageFile);
    }

    try {
      const apiUrl = isEditMode
        ? `http://localhost:5000/api/admin/pets/${petId}` // API Sửa
        : "http://localhost:5000/api/pets"; // API Tạo mới
      const apiMethod = isEditMode ? "PUT" : "POST";

      const response = await fetch(apiUrl, {
        method: apiMethod,
        headers: { "x-auth-token": token },
        body: postFormData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Action failed");

      if (isEditMode) {
        setSuccessMessage(
          t("admin.updateSuccess", { defaultValue: "Cập nhật thành công!" })
        );
        // Tùy chọn: Chuyển hướng sau khi Sửa
        setTimeout(() => navigate("/admin/all-pets"), 1500);
      } else {
        setSuccessMessage(
          t("createPet.successMessage", {
            defaultValue:
              "Đăng tin thành công! Tin của bạn đang chờ được duyệt.",
          })
        );
        // Reset form
        setFormData({ name: "", species: "Dog" });
        setImageFile(null);
        if (fileInputRef.current) fileInputRef.current.value = null;
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // === SỬA LỖI ẢNH ===
  // Hàm trợ giúp sửa lỗi link ảnh
  const getImageUrl = (url) => {
    if (!url) return "";
    // Nếu link đã là URL đầy đủ (bắt đầu bằng http) thì dùng luôn
    if (url.startsWith("http")) {
      return url;
    }
    // Nếu là link upload (bắt đầu bằng /), thêm prefix
    return `http://localhost:5000${url}`;
  };

  if (loading) return <p>Loading pet data...</p>;

  return (
    <div className="auth-container">
      <form
        onSubmit={handleSubmit}
        className="auth-form"
        encType="multipart/form-data"
      >
        <h2>
          {isEditMode
            ? t("admin.editPet", { defaultValue: "Chỉnh sửa Thú cưng" })
            : t("createPet.title", { defaultValue: "Đăng tin Nhận nuôi" })}
        </h2>

        {error && <div className="error-message">{error}</div>}
        {successMessage && (
          <div className="success-message">{successMessage}</div>
        )}

        {/* === SỬA LỖI 2: THÊM LẠI CÁC TRƯỜNG BỊ THIẾU === */}
        <div className="form-group">
          <label htmlFor="name">{t("createPet.name")}*</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="species">{t("createPet.species")}*</label>
          <select
            id="species"
            name="species"
            value={formData.species}
            onChange={handleChange}
            required
          >
            <option value="Dog">{t("createPet.dog")}</option>
            <option value="Cat">{t("createPet.cat")}</option>
            <option value="Other">{t("createPet.other")}</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="breed">{t("createPet.breed")}</label>
          <input
            type="text"
            id="breed"
            name="breed"
            value={formData.breed}
            onChange={handleChange}
            placeholder={t("createPet.breedPlaceholder")}
          />
        </div>
        <div className="form-group-row">
          <div className="form-group">
            <label htmlFor="age">{t("createPet.age")}</label>
            <select
              id="age"
              name="age"
              value={formData.age}
              onChange={handleChange}
            >
              <option value="Young">{t("createPet.young")}</option>
              <option value="Mature">{t("createPet.mature")}</option>
              <option value="Senior">{t("createPet.senior")}</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="sex">{t("createPet.sex")}</label>
            <select
              id="sex"
              name="sex"
              value={formData.sex}
              onChange={handleChange}
            >
              <option value="Male">{t("createPet.male")}</option>
              <option value="Female">{t("createPet.female")}</option>
              <option value="Dont know">{t("createPet.dontKnow")}</option>
            </select>
          </div>
        </div>
        <div className="form-group checkbox-group">
          <label>
            <input
              type="checkbox"
              name="neuter"
              checked={formData.neuter}
              onChange={handleChange}
            />{" "}
            {t("createPet.neutered")}
          </label>
          <label>
            <input
              type="checkbox"
              name="vaccine"
              checked={formData.vaccine}
              onChange={handleChange}
            />{" "}
            {t("createPet.vaccinated")}
          </label>
        </div>
        <div className="form-group">
          <label htmlFor="description">{t("createPet.description")}*</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="5"
            placeholder={t("createPet.descPlaceholder")}
            required
          ></textarea>
        </div>
        {/* --- KẾT THÚC CÁC TRƯỜNG BỊ THIẾU --- */}

        {/* Trường Status (Chỉ Admin thấy khi Sửa) */}
        {isEditMode && (
          <div className="form-group">
            <label htmlFor="status">
              {t("admin.status", { defaultValue: "Trạng thái" })}
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Adopted">Adopted</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="image">
            {isEditMode
              ? t("admin.changeImage", { defaultValue: "Thay đổi ảnh" })
              : t("createPet.imageUpload", {
                  defaultValue: "Tải ảnh đại diện",
                })}
            *
          </label>
          <input
            type="file"
            id="image"
            name="image"
            accept="image/jpeg,image/png,image/gif"
            onChange={handleImageChange}
            ref={fileInputRef}
            required={!isEditMode} // Chỉ bắt buộc khi tạo mới
          />

          {/* Sửa lỗi hiển thị ảnh cũ */}
          {isEditMode && !imageFile && existingImage && (
            <div style={{ marginTop: "10px" }}>
              <p>
                {t("admin.currentImage", { defaultValue: "Ảnh hiện tại:" })}
              </p>
              <img
                src={getImageUrl(existingImage)}
                alt="Current pet"
                width="100"
                style={{ borderRadius: "5px" }}
              />
            </div>
          )}
          {imageFile && (
            <p style={{ marginTop: "5px", fontSize: "0.9em", color: "#555" }}>
              {t("createPet.selectedFile")} {imageFile.name}
            </p>
          )}
        </div>

        <button type="submit" className="submit-button">
          {isEditMode
            ? t("admin.update", { defaultValue: "Cập nhật" })
            : t("createPet.submit", { defaultValue: "Đăng tin" })}
        </button>
      </form>
    </div>
  );
};

export default CreatePetPost;
