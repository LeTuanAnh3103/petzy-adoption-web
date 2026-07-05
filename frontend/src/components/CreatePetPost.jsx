import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Camera, Loader, CheckCircle, AlertCircle } from "lucide-react";
import DetailBanner from "./DetailBanner";
import { apiUrl as buildApiUrl, assetUrl } from "../config/api";

const CreatePetPost = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { petId } = useParams();
  const fileInputRef = useRef(null);

  const isEditMode = Boolean(petId);

  // State cho multi-step form
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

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
    ownerName: "",
    phone: "",
    email: "",
    province: "",
  });

  // Danh sách 63 tỉnh thành Việt Nam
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
            buildApiUrl(`/pets/${petId}`)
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

  const showErrorPopup = (message, title = t("createPet.failureTitle")) => {
    setPopup({
      show: true,
      type: "error",
      title,
      message,
    });
  };

  const validateStep = (step) => {
    if (step === 1 && !formData.phone.trim()) {
      return t("createPet.validationPhone", {
        defaultValue: "Vui lòng nhập số điện thoại liên hệ.",
      });
    }

    if (step === 2) {
      if (!formData.name.trim()) {
        return t("createPet.validationName", {
          defaultValue: "Vui lòng nhập tên thú cưng.",
        });
      }
      if (!formData.species) {
        return t("createPet.validationSpecies", {
          defaultValue: "Vui lòng chọn loài thú cưng.",
        });
      }
    }

    if (step === 3 && !formData.description.trim()) {
      return t("createPet.validationDescription", {
        defaultValue: "Vui lòng mô tả tính cách hoặc câu chuyện của thú cưng.",
      });
    }

    if (step === 4 && !isEditMode && !imageFile) {
      return t("createPet.validationImage", {
        defaultValue: "Vui lòng chọn ảnh thú cưng.",
      });
    }

    return "";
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
          ownerName: "",
          phone: "",
          email: "",
          province: "",
        });
        setImageFile(null);
        setExistingImage("");
        if (fileInputRef.current) fileInputRef.current.value = null;
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Chỉ submit khi ở bước cuối
    if (currentStep < totalSteps) {
      const validationMessage = validateStep(currentStep);
      if (validationMessage) {
        showErrorPopup(validationMessage);
        return;
      }
      setCurrentStep(currentStep + 1);
      return;
    }

    for (let step = 1; step <= totalSteps; step += 1) {
      const validationMessage = validateStep(step);
      if (validationMessage) {
        showErrorPopup(validationMessage);
        setCurrentStep(step);
        return;
      }
    }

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
      const endpointUrl = isEditMode
        ? buildApiUrl(`/admin/pets/${petId}`)
        : buildApiUrl("/pets");
      const apiMethod = isEditMode ? "PUT" : "POST";

      const response = await fetch(endpointUrl, {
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
          ? t("createPet.updateSuccess")
          : t("createPet.successTitle"),
        message: isEditMode
          ? t("createPet.updateSuccess")
          : t("createPet.successMessage"),
      });
    } catch (err) {
      // --- THẤT BẠI ---
      setPopup({
        show: true,
        type: "error",
        title: isEditMode
          ? t("createPet.updateFailureTitle")
          : t("createPet.failureTitle"),
        message:
          err.message ||
          (isEditMode
            ? t("createPet.updateFailureMessage")
            : t("createPet.failureMessage")),
      });
    } finally {
      setUploadLoading(false); // Hide loading after completion
    }
  };

  const getImageUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return assetUrl(url);
  };

  // Removed fetch loading text/state entirely

  // Hàm render nội dung từng bước
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <>
            <div className="form-group">
              <input
                type="text"
                id="ownerName"
                name="ownerName"
                value={formData.ownerName}
                onChange={handleChange}
                placeholder={t("createPet.ownerName")}
              />
            </div>
            <div className="form-group">
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder={t("createPet.phone")}
                required
              />
            </div>
            <div className="form-group">
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder={t("createPet.email")}
              />
            </div>
            <div className="form-group">
              <select
                id="province"
                name="province"
                value={formData.province}
                onChange={handleChange}
              >
                <option value="">{t("createPet.province")}</option>
                {provinces.map((province) => (
                  <option key={province} value={province} required>
                    {province}
                  </option>
                ))}
              </select>
            </div>
          </>
        );
      case 2:
        return (
          <>
            <div className="form-group">
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder={t("createPet.name")}
                required
              />
            </div>
            <div className="form-group">
              <select
                id="species"
                name="species"
                value={formData.species}
                onChange={handleChange}
                required
              >
                <option value="">{t("createPet.species")}</option>
                <option value="Dog">{t("createPet.dog")}</option>
                <option value="Cat">{t("createPet.cat")}</option>
                <option value="Other">{t("createPet.other")}</option>
              </select>
            </div>
            <div className="form-group">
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
                <select
                  id="age"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                >
                  <option value="">{t("createPet.age")}</option>
                  <option value="Young">{t("createPet.young")}</option>
                  <option value="Mature">{t("createPet.mature")}</option>
                  <option value="Senior">{t("createPet.senior")}</option>
                </select>
              </div>
              <div className="form-group">
                <select
                  id="sex"
                  name="sex"
                  value={formData.sex}
                  onChange={handleChange}
                >
                  <option value="">{t("createPet.sex")}</option>
                  <option value="Male">{t("createPet.male")}</option>
                  <option value="Female">{t("createPet.female")}</option>
                  <option value="Dont know">{t("createPet.dontKnow")}</option>
                </select>
              </div>
            </div>
          </>
        );
      case 3:
        return (
          <>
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
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="5"
                placeholder={t("createPet.descriptionPlaceholder")}
              ></textarea>
            </div>
          </>
        );
      case 4:
        return (
          <>
            {isEditMode && (
              <div className="form-group">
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
              <label htmlFor="image" className="file-upload-label">
                <Camera
                  size={20}
                  style={{
                    display: "inline-block",
                    marginRight: "8px",
                    verticalAlign: "middle",
                  }}
                />
                {isEditMode
                  ? t("createPet.changePhoto")
                  : t("createPet.selectPhoto")}
              </label>
              <input
                type="file"
                id="image"
                name="image"
                accept="image/jpeg,image/png,image/gif"
                onChange={handleImageChange}
                ref={fileInputRef}
                required={!isEditMode}
                style={{ display: "none" }}
              />
              {isEditMode && !imageFile && existingImage && (
                <div style={{ marginTop: "10px" }}>
                  <p>{t("createPet.currentPhoto")}:</p>
                  <img
                    src={getImageUrl(existingImage)}
                    alt="Current pet"
                    width="100"
                    style={{ borderRadius: "5px" }}
                  />
                </div>
              )}
              {imageFile && (
                <p
                  style={{
                    marginTop: "10px",
                    fontSize: "0.9em",
                    color: "#10b981",
                    fontWeight: 600,
                  }}
                >
                  ✓ {imageFile.name}
                </p>
              )}
            </div>
          </>
        );
      default:
        return null;
    }
  };

  const getStepTitle = (step) => {
    switch (step) {
      case 1:
        return t("createPet.step1Title");
      case 2:
        return t("createPet.step2Title");
      case 3:
        return t("createPet.step3Title");
      case 4:
        return t("createPet.step4Title");
      default:
        return "";
    }
  };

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
              <Loader
                size={48}
                style={{
                  color: "#10b981",
                  animation: "spin 1s linear infinite",
                  marginBottom: "20px",
                }}
              />
              <p>{t("createPet.loading", { defaultValue: "Hang on" })}</p>
              <small>
                {t("createPet.loadingMessage", {
                  defaultValue: "Please wait a moment",
                })}
              </small>
            </div>
          </div>
        )}

        {/* --- POPUP MODAL --- */}
        {popup.show && (
          <div className="modal-overlay">
            <div className={`modal-box ${popup.type}`}>
              {popup.type === "success" ? (
                <CheckCircle
                  size={48}
                  style={{ color: "#10b981", marginBottom: "20px" }}
                />
              ) : (
                <AlertCircle
                  size={48}
                  style={{ color: "#ef4444", marginBottom: "20px" }}
                />
              )}
              <h3>{popup.title}</h3>
              <p>{popup.message}</p>
              <button className="btn-close" onClick={closePopup}>
                {popup.type === "success"
                  ? t("createPet.agree")
                  : t("createPet.tryAgain")}
              </button>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="auth-form multi-step-form"
          encType="multipart/form-data"
        >
          <h2>
            {isEditMode
              ? t("createPet.editPet", { defaultValue: "Chỉnh sửa Thú cưng" })
              : t("createPet.helpFindHome")}
          </h2>

          {/* Step Indicator */}
          <div className="step-indicator">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`step-item ${currentStep === step ? "active" : ""} ${
                  currentStep > step ? "completed" : ""
                }`}
              >
                <div className="step-number">{step}</div>
                <div className="step-label">{getStepTitle(step)}</div>
              </div>
            ))}
          </div>

          {/* Form Content */}
          <div className="form-content">{renderStepContent()}</div>

          {/* Navigation Buttons */}
          <div className="form-navigation">
            {currentStep > 1 && (
              <button
                type="button"
                className="btn-prev"
                onClick={() => setCurrentStep(currentStep - 1)}
              >
                {t("createPet.previous")}
              </button>
            )}
            <button type="submit" className="btn-next" disabled={uploadLoading}>
              {uploadLoading
                ? "⏳ " + t("common.loading")
                : currentStep === totalSteps
                ? isEditMode
                  ? t("createPet.update")
                  : t("createPet.submit")
                : t("createPet.next") +
                  ": " +
                  getStepTitle(currentStep + 1) +
                  " ›"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default CreatePetPost;
