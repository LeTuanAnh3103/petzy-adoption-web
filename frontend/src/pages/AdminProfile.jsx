import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import AdminNav from "../components/AdminNav";
import AdminHeader from "../components/AdminHeader";
import { AuthContext } from "../context/AuthContext";
import { apiUrl } from "../config/api";

const AdminProfile = () => {
  const { user, updateUserData } = useContext(AuthContext);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user]);

  const handleSaveName = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("name", name);
      const res = await axios.put(
        apiUrl("/auth/me"),
        formData,
        {
          headers: { "x-auth-token": token },
        }
      );
      updateUserData(res.data);
      setMessage("Updated name successfully");
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to update name");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setChanging(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        apiUrl("/auth/change-password"),
        { currentPassword, newPassword },
        { headers: { "x-auth-token": token } }
      );
      setMessage("Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to change password");
    } finally {
      setChanging(false);
    }
  };

  return (
    <>
      <AdminHeader />
      <div className="admin-layout">
        <AdminNav />
        <div className="admin-content">
          <div className="admin-profile-page">
            <h1>Admin Profile</h1>

            {message && <div className="admin-alert success">{message}</div>}
            {error && <div className="admin-alert error">{error}</div>}

            <div className="admin-profile-grid">
              <div className="admin-card">
                <h2>Update name</h2>
                <form onSubmit={handleSaveName} className="admin-form">
                  <label>Display name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    required
                  />
                  <button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save"}
                  </button>
                </form>
              </div>

              <div className="admin-card">
                <h2>Change password</h2>
                <form onSubmit={handleChangePassword} className="admin-form">
                  <label>Current password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    required
                  />
                  <label>New password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password"
                    required
                  />
                  <button type="submit" disabled={changing}>
                    {changing ? "Changing..." : "Update password"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminProfile;
