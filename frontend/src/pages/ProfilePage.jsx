// frontend/src/pages/ProfilePage.jsx
import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import DetailBanner from "../components/DetailBanner.jsx";
// Hàm trợ giúp lấy URL ảnh
const getImageUrl = (url) => {
  if (!url) return "";
  return url.startsWith("http") ? url : `http://localhost:5000${url}`;
};

// === COMPONENT CON: SỬA HỒ SƠ ===
const EditProfile = ({ user, onProfileUpdate }) => {
  const { t } = useTranslation();
  const [name, setName] = useState(user.name);
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setPreview(URL.createObjectURL(file)); // Tạo link xem trước ảnh
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true); // Show loading during upload
    const token = localStorage.getItem("token");

    const formData = new FormData();
    formData.append("name", name);
    if (avatarFile) {
      formData.append("avatar", avatarFile); // 'avatar' phải khớp với middleware (upload.single('avatar'))
    }

    try {
      const response = await fetch("http://localhost:5000/api/auth/me", {
        method: "PUT",
        headers: { "x-auth-token": token },
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Update failed");

      setSuccess(
        t("profile.updateSuccess", { defaultValue: "Cập nhật thành công!" })
      );
      onProfileUpdate(data); // Cập nhật lại user trong AuthContext
      setAvatarFile(null); // Xóa file đã chọn
      setPreview(null); // Xóa preview
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false); // Stop loading
    }
  };
  const bannerBreadcrumbs = [
    { name: "Home", link: "/" },
    { name: "My Profile", link: "/profile" },
  ];
  return (
    <form onSubmit={handleSubmit} className="profile-form">
      {/* Loading overlay */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>⏳ Đang update avatar...</p>
          </div>
        </div>
      )}
      <h3>{t("profile.editProfile", { defaultValue: "Sửa Hồ sơ" })}</h3>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="form-group avatar-group">
        <label>{t("profile.avatar", { defaultValue: "Ảnh đại diện" })}</label>
        <img
          src={preview || getImageUrl(user.avatarUrl)}
          alt="Avatar"
          className="profile-avatar-preview"
        />
        <input type="file" accept="image/*" onChange={handleAvatarChange} />
      </div>

      <div className="form-group">
        <label htmlFor="name">
          {t("profile.name", { defaultValue: "Tên" })}
        </label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="email">
          {t("profile.email", { defaultValue: "Email" })}
        </label>
        <input type="email" id="email" value={user.email} disabled />
      </div>
      <button type="submit" className="submit-button" disabled={loading}>
        {loading
          ? "⏳ Đang upload..."
          : t("profile.save", { defaultValue: "Lưu thay đổi" })}
      </button>
    </form>
  );
};

// === COMPONENT CON: ĐỔI MẬT KHẨU ===
const ChangePassword = () => {
  const { t } = useTranslation();
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (passwords.newPassword.length < 6) {
      return setError(
        t("profile.passLengthError", {
          defaultValue: "Mật khẩu mới phải có ít nhất 6 ký tự",
        })
      );
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      return setError(
        t("profile.passMismatch", { defaultValue: "Mật khẩu mới không khớp" })
      );
    }

    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: JSON.stringify({
            oldPassword: passwords.oldPassword,
            newPassword: passwords.newPassword,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.msg || "Failed to change password");

      setSuccess(data.msg);
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="profile-form">
      <h3>{t("profile.changePassTitle", { defaultValue: "Đổi Mật khẩu" })}</h3>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
      <div className="form-group">
        <label htmlFor="oldPassword">
          {t("profile.oldPass", { defaultValue: "Mật khẩu cũ" })}
        </label>
        <input
          type="password"
          id="oldPassword"
          name="oldPassword"
          value={passwords.oldPassword}
          onChange={handleChange}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="newPassword">
          {t("profile.newPass", { defaultValue: "Mật khẩu mới" })}
        </label>
        <input
          type="password"
          id="newPassword"
          name="newPassword"
          value={passwords.newPassword}
          onChange={handleChange}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="confirmPassword">
          {t("profile.confirmPass", { defaultValue: "Xác nhận mật khẩu mới" })}
        </label>
        <input
          type="password"
          id="confirmPassword"
          name="confirmPassword"
          value={passwords.confirmPassword}
          onChange={handleChange}
          required
        />
      </div>
      <button type="submit" className="submit-button">
        {t("profile.updatePass", { defaultValue: "Cập nhật Mật khẩu" })}
      </button>
    </form>
  );
};

// === COMPONENT CON: BÀI ĐĂNG CỦA TÔI ===
const MyPosts = ({ userId }) => {
  const { t } = useTranslation();
  const [myPets, setMyPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getImageUrl = (url) =>
    url.startsWith("http") ? url : `http://localhost:5000${url}`;

  useEffect(() => {
    const fetchMyPets = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch("http://localhost:5000/api/pets/myposts", {
          headers: { "x-auth-token": token },
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.msg || "Failed to fetch posts");
        setMyPets(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchMyPets();
  }, [userId]);

  if (loading) return <p>Loading posts...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div>
      <h3>{t("profile.myPosts", { defaultValue: "My Pet Posts" })}</h3>
      {!myPets.length ? (
        <p>
          {t("profile.noPosts", {
            defaultValue: "You have not posted any pets yet.",
          })}
        </p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>{t("profile.image", { defaultValue: "Image" })}</th>
              <th>{t("profile.name", { defaultValue: "Name" })}</th>
              <th>{t("profile.status", { defaultValue: "Status" })}</th>
              <th>{t("profile.actions", { defaultValue: "Actions" })}</th>
            </tr>
          </thead>
          <tbody>
            {myPets.map((pet) => (
              <tr key={pet._id}>
                <td>
                  <img
                    src={getImageUrl(pet.image_url)}
                    alt={pet.name}
                    width="100"
                  />
                </td>
                <td>
                  <Link to={`/pet/${pet._id}`} target="_blank">
                    {pet.name}
                  </Link>
                </td>
                <td>
                  <span
                    className={`status-badge status-${pet.status?.toLowerCase()}`}
                  >
                    {pet.status}
                  </span>
                </td>
                <td>
                  <Link to={`/edit-pet/${pet._id}`} className="btn-edit">
                    {t("profile.edit", { defaultValue: "Edit" })}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

// === COMPONENT CHA ===
const ProfilePage = () => {
  const { t } = useTranslation();
  const { user, updateUserData } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("profile");

  if (!user) {
    return <p>Loading user data...</p>;
  }

  return (
    <div className="profile-page-container">
      <div className="profile-nav">
        <button
          onClick={() => setActiveTab("profile")}
          className={activeTab === "profile" ? "active" : ""}
        >
          {t("profile.editProfile", { defaultValue: "Sửa Hồ sơ" })}
        </button>
        <button
          onClick={() => setActiveTab("posts")}
          className={activeTab === "posts" ? "active" : ""}
        >
          {t("profile.myPosts", { defaultValue: "Bài đăng" })}
        </button>
        <button
          onClick={() => setActiveTab("settings")}
          className={activeTab === "settings" ? "active" : ""}
        >
          {t("profile.settings", { defaultValue: "Đổi mật khẩu" })}
        </button>
      </div>

      <div className="profile-content">
        {activeTab === "profile" && (
          <EditProfile user={user} onProfileUpdate={updateUserData} />
        )}
        {activeTab === "posts" && <MyPosts userId={user._id} />}
        {activeTab === "settings" && <ChangePassword />}
      </div>
    </div>
  );
};

export default ProfilePage;
