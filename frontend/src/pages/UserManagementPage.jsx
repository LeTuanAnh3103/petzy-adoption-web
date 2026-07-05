import { apiUrl } from "../config/api";
// frontend/src/pages/UserManagementPage.jsx
import React, { useState, useEffect, useContext } from "react";
import { useTranslation } from "react-i18next";
import AdminNav from "../components/AdminNav";
import AdminHeader from "../components/AdminHeader";
import { AuthContext } from "../context/AuthContext";

const UserManagementPage = () => {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user: currentUser } = useContext(AuthContext); // Lấy user admin hiện tại

  // Hàm tải danh sách users
  const fetchUsers = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(apiUrl("/admin/users"), {
        headers: { "x-auth-token": token },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to fetch users");
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Hàm gọi API (dùng chung cho các hành động)
  const callUserApi = async (method, endpoint) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        apiUrl(`/admin/users${endpoint}`),
        {
          method,
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: method !== "GET" ? JSON.stringify({}) : undefined, // Thêm body nếu cần
        }
      );
      if (!response.ok) throw new Error("Action failed");
      fetchUsers(); // Tải lại danh sách
    } catch (err) {
      setError(err.message);
    }
  };

  // Các hàm xử lý
  const handleChangeRole = (userId, currentRole) => {
    if (userId === currentUser.id) {
      alert("Bạn không thể thay đổi vai trò của chính mình.");
      return;
    }
    const newRole = currentRole === "admin" ? "user" : "admin";
    callUserApi("PUT", `/${userId}/role`, { role: newRole });
  };

  const handleToggleStatus = (userId, currentStatus) => {
    if (userId === currentUser.id) {
      alert("Bạn không thể cấm (ban) chính mình.");
      return;
    }
    callUserApi("PUT", `/${userId}/status`);
  };

  const handleDelete = (userId) => {
    if (userId === currentUser.id) {
      alert("Bạn không thể xóa chính mình.");
      return;
    }
    if (
      window.confirm(
        "Bạn có chắc chắn muốn XÓA người dùng này? Hành động này không thể hoàn tác."
      )
    ) {
      callUserApi("DELETE", `/${userId}`);
    }
  };

  if (loading) return null;

  return (
    <>
      <AdminHeader />
      <div className="admin-layout">
        <AdminNav />
        <div className="admin-content">
          <h2>
            {t("admin.manageUsers", { defaultValue: "Quản lý Người Dùng" })}
          </h2>
          {error && <p className="error-message">{error}</p>}
          <table className="user-table">
            <thead>
              <tr>
                <th>{t("admin.name", { defaultValue: "Tên" })}</th>
                <th>{t("admin.email", { defaultValue: "Email" })}</th>
                <th>{t("admin.role", { defaultValue: "Vai trò" })}</th>
                <th>{t("admin.status", { defaultValue: "Trạng thái" })}</th>
                <th>{t("admin.actions", { defaultValue: "Hành động" })}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>{user.isActive ? "Active" : "Banned"}</td>
                  <td>
                    <button
                      className="btn-role"
                      onClick={() => handleChangeRole(user._id, user.role)}
                      disabled={user._id === currentUser.id}
                    >
                      {user.role === "admin" ? "Set as User" : "Set as Admin"}
                    </button>
                    <button
                      className="btn-ban"
                      onClick={() =>
                        handleToggleStatus(user._id, user.isActive)
                      }
                      disabled={user._id === currentUser.id}
                    >
                      {user.isActive ? "Ban" : "Unban"}
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(user._id)}
                      disabled={user._id === currentUser.id}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default UserManagementPage;
