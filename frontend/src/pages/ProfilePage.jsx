import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import DetailBanner from "../components/DetailBanner.jsx";
import { User, Lock, FileText, Camera, Edit3 } from "lucide-react"; // Import Icon

// Hàm trợ giúp lấy URL ảnh
const getImageUrl = (url) => {
  if (!url) return "https://via.placeholder.com/150"; // Ảnh mặc định nếu chưa có avatar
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
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    const token = localStorage.getItem("token");

    const formData = new FormData();
    formData.append("name", name);
    if (avatarFile) {
      formData.append("avatar", avatarFile);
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
      onProfileUpdate(data);
      setAvatarFile(null);
      setPreview(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="profile-form-content">
      <h3 className="section-title">
        {t("profile.editProfile", { defaultValue: "Sửa Hồ sơ" })}
      </h3>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* Avatar Section */}
      <div className="avatar-section">
        <div style={{ position: "relative" }}>
          <img
            src={preview || getImageUrl(user.avatarUrl)}
            alt="Avatar"
            className="profile-avatar"
          />
          <label
            htmlFor="avatar-upload"
            style={{
              position: "absolute",
              bottom: "0",
              right: "0",
              background: "#2A9D8F",
              color: "white",
              padding: "8px",
              borderRadius: "50%",
              cursor: "pointer",
              border: "3px solid white",
            }}
          >
            <Camera size={18} />
          </label>
        </div>
        <input
          type="file"
          id="avatar-upload"
          accept="image/*"
          onChange={handleAvatarChange}
          style={{ display: "none" }}
        />
        <p style={{ marginTop: "10px", color: "#888", fontSize: "0.9rem" }}>
          {t("profile.changeAvatar", {
            defaultValue: "Click icon to change avatar",
          })}
        </p>
      </div>

      <div className="form-group">
        <label className="form-label">
          {t("profile.name", { defaultValue: "Tên hiển thị" })}
        </label>
        <input
          type="text"
          className="form-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">
          {t("profile.email", { defaultValue: "Email" })}
        </label>
        <input
          type="email"
          className="form-input"
          value={user.email}
          disabled
          style={{ background: "#f9f9f9", cursor: "not-allowed" }}
        />
      </div>

      <button type="submit" className="btn-save" disabled={loading}>
        {loading
          ? "Wait a moment..."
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
    <form onSubmit={handleSubmit}>
      <h3 className="section-title">
        {t("profile.changePassTitle", { defaultValue: "Đổi Mật khẩu" })}
      </h3>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="form-group">
        <label className="form-label">
          {t("profile.oldPass", { defaultValue: "Mật khẩu cũ" })}
        </label>
        <input
          type="password"
          className="form-input"
          name="oldPassword"
          value={passwords.oldPassword}
          onChange={handleChange}
          required
        />
      </div>
      <div className="form-group">
        <label className="form-label">
          {t("profile.newPass", { defaultValue: "Mật khẩu mới" })}
        </label>
        <input
          type="password"
          className="form-input"
          name="newPassword"
          value={passwords.newPassword}
          onChange={handleChange}
          required
        />
      </div>
      <div className="form-group">
        <label className="form-label">
          {t("profile.confirmPass", { defaultValue: "Xác nhận mật khẩu mới" })}
        </label>
        <input
          type="password"
          className="form-input"
          name="confirmPassword"
          value={passwords.confirmPassword}
          onChange={handleChange}
          required
        />
      </div>

      <button type="submit" className="btn-save">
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
      <h3 className="section-title">
        {t("profile.myPosts", { defaultValue: "My Pet Posts" })}
      </h3>

      {!myPets.length ? (
        <p>
          {t("profile.noPosts", {
            defaultValue: "You have not posted any pets yet.",
          })}
        </p>
      ) : (
        <table className="posts-table">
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
                    className="table-img"
                  />
                </td>
                <td className="table-pet-name">
                  <Link
                    to={`/pet/${pet._id}`}
                    target="_blank"
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    {pet.name}
                  </Link>
                </td>
                <td>
                  <span
                    className={`status-badge ${pet.status
                      ?.toLowerCase()
                      .replace(/\s/g, "-")}`}
                  >
                    {pet.status || "Unknown"}
                  </span>
                </td>
                <td>
                  <Link to={`/edit-pet/${pet._id}`} className="btn-action-edit">
                    {t("profile.edit", { defaultValue: "Edit" })}{" "}
                    <Edit3 size={12} style={{ marginLeft: 4 }} />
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

// === COMPONENT CHA: PROFILE PAGE ===
const ProfilePage = () => {
  const { t } = useTranslation();
  const { user, updateUserData } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("profile");

  if (!user) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        Loading user data...
      </div>
    );
  }

  return (
    <>
      <div className="profile-page-container">
        {/* --- SIDEBAR MENU --- */}
        <div className="profile-sidebar">
          <div
            className={`sidebar-menu-item ${
              activeTab === "profile" ? "active" : ""
            }`}
            onClick={() => setActiveTab("profile")}
          >
            <User className="sidebar-icon" />
            <span>
              {t("profile.editProfile", { defaultValue: "Sửa Hồ sơ" })}
            </span>
          </div>

          <div
            className={`sidebar-menu-item ${
              activeTab === "posts" ? "active" : ""
            }`}
            onClick={() => setActiveTab("posts")}
          >
            <FileText className="sidebar-icon" />
            <span>
              {t("profile.myPosts", { defaultValue: "Bài đăng của tôi" })}
            </span>
          </div>

          <div
            className={`sidebar-menu-item ${
              activeTab === "settings" ? "active" : ""
            }`}
            onClick={() => setActiveTab("settings")}
          >
            <Lock className="sidebar-icon" />
            <span>
              {t("profile.settings", { defaultValue: "Đổi mật khẩu" })}
            </span>
          </div>
        </div>

        {/* --- CONTENT AREA --- */}
        <div className="profile-content">
          {activeTab === "profile" && (
            <EditProfile user={user} onProfileUpdate={updateUserData} />
          )}
          {activeTab === "posts" && <MyPosts userId={user._id} />}
          {activeTab === "settings" && <ChangePassword />}
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
