import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DetailBanner from "./DetailBanner";

const CreatePetPost = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { petId } = useParams();
  const fileInputRef = useRef(null);

  const isEditMode = Boolean(petId);

  // State dữ liệu form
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
  // Removed fetch loading state to avoid any 'loading all pet' text
  const [uploadLoading, setUploadLoading] = useState(false); // For uploading image

  // State Popup (Thay thế cho error/successMessage cũ)
  const [popup, setPopup] = useState({
    show: false,
    type: "", // 'success' hoặc 'error'
    title: "",
    message: "",
  });

  // Tải dữ liệu nếu là Edit Mode
  useEffect(() => {
    if (isEditMode) {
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
          // Nếu lỗi khi load dữ liệu edit, hiện popup báo lỗi
          setPopup({
            show: true,
            type: "error",
            title: "Lỗi tải dữ liệu",
            message: err.message,
          });
        } finally {
          // no-op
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

  // Hàm đóng popup và xử lý điều hướng
  const closePopup = () => {
    setPopup({ ...popup, show: false });

    // Nếu là thông báo thành công -> Thực hiện hành động tiếp theo
    if (popup.type === "success") {
      if (isEditMode) {
        // Nếu đang sửa -> Quay về trang quản lý
        navigate("/admin/all-pets");
      } else {
        // Nếu tạo mới -> Reset form
        setFormData({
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
        setImageFile(null);
        setExistingImage("");
        if (fileInputRef.current) fileInputRef.current.value = null;
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploadLoading(true); // Show loading state

    const token = localStorage.getItem("token");
    const postFormData = new FormData();

    for (const key in formData) {
      postFormData.append(key, formData[key]);
    }
    if (imageFile) {
      postFormData.append("image", imageFile);
    }

    try {
      const apiUrl = isEditMode
        ? `http://localhost:5000/api/admin/pets/${petId}`
        : "http://localhost:5000/api/pets";
      const apiMethod = isEditMode ? "PUT" : "POST";

      const response = await fetch(apiUrl, {
        method: apiMethod,
        headers: { "x-auth-token": token },
        body: postFormData,
      });

      const data = await response.json();

      // Nếu backend trả lỗi (ví dụ AI chặn)
      if (!response.ok) throw new Error(data.msg || "Action failed");

      // --- THÀNH CÔNG ---
      setPopup({
        show: true,
        type: "success",
        title: isEditMode
          ? "Cập nhật thành công! 🎉"
          : "Đăng tin thành công! 🎉",
        message: isEditMode
          ? t("admin.updateSuccess", {
              defaultValue: "Thông tin thú cưng đã được cập nhật.",
            })
          : t("createPet.successMessage", {
              defaultValue: "Tin của bạn đang chờ được duyệt.",
            }),
      });
    } catch (err) {
      // --- THẤT BẠI ---
      setPopup({
        show: true,
        type: "error",
        title: isEditMode ? "Cập nhật thất bại ⚠️" : "Đăng tin thất bại ⚠️",
        message: err.message || "Có lỗi xảy ra",
      });
    } finally {
      setUploadLoading(false); // Hide loading after completion
    }
  };

  const getImageUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `http://localhost:5000${url}`;
  };

  // Removed fetch loading text/state entirely

  return (
    <>
      {/* Banner trang */}
      <DetailBanner
        title={isEditMode ? "Edit Pet" : "Owner Surrender"}
        breadcrumbs={
          isEditMode
            ? [
                { name: "Home", link: "/" },
                { name: "Admin", link: "/admin/dashboard" },
                { name: "Edit Pet", link: null },
              ]
            : [
                { name: "Home", link: "/" },
                { name: "Surrender", link: null },
              ]
        }
      />

      <div className="auth-container">
        {/* --- LOADING OVERLAY --- */}
        {uploadLoading && (
          <div className="loading-overlay">
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>⏳Hang on</p>
              <small>Vui lòng chờ trong giây lát</small>
            </div>
          </div>
        )}

        {/* --- POPUP MODAL --- */}
        {popup.show && (
          <div className="modal-overlay">
            <div className={`modal-box ${popup.type}`}>
              <span className="modal-icon">
                {popup.type === "success" ? "🐶✅" : "🤖🚫"}
              </span>
              <h3>{popup.title}</h3>
              <p>{popup.message}</p>
              <button className="btn-close" onClick={closePopup}>
                {popup.type === "success" ? "Tuyệt vời" : "Để tôi xem lại"}
              </button>
            </div>
          </div>
        )}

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

          {/* Các trường nhập liệu */}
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
              required
              placeholder={t("createPet.descPlaceholder")}
            ></textarea>
          </div>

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
                  })}{" "}
              *
            </label>
            <input
              type="file"
              id="image"
              name="image"
              accept="image/jpeg,image/png,image/gif"
              onChange={handleImageChange}
              ref={fileInputRef}
              required={!isEditMode}
            />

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

          <button
            type="submit"
            className="submit-button"
            disabled={uploadLoading}
          >
            {uploadLoading
              ? "⏳ Đang tải ảnh lên..."
              : isEditMode
              ? t("admin.update", { defaultValue: "Cập nhật" })
              : t("createPet.submit", { defaultValue: "Đăng tin" })}
          </button>
        </form>
      </div>
    </>
  );
};

export default CreatePetPost;
