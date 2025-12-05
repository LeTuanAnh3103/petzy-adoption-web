// frontend/src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import AdminNav from "../components/AdminNav";
import AdminHeader from "../components/AdminHeader";
const AdminPetApproval = () => {
  const { t } = useTranslation();
  const [pendingPets, setPendingPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Hàm gọi API để lấy danh sách pet chờ duyệt
  const fetchPendingPets = async () => {
    setError("");
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/pending-pets",
        {
          headers: { "x-auth-token": token },
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to fetch");
      setPendingPets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Tải danh sách khi component được render
  useEffect(() => {
    fetchPendingPets();
  }, []);

  // Hàm xử lý khi bấm nút "Duyệt"
  const handleApprove = async (petId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/approve/${petId}`,
        {
          method: "PUT",
          headers: { "x-auth-token": token },
        }
      );
      if (!response.ok) throw new Error("Failed to approve");
      // Tải lại danh sách sau khi duyệt thành công
      fetchPendingPets();
    } catch (err) {
      setError(err.message);
    }
  };

  // Hàm xử lý khi bấm nút "Từ chối"
  const handleReject = async (petId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/reject/${petId}`,
        {
          method: "PUT",
          headers: { "x-auth-token": token },
        }
      );
      if (!response.ok) throw new Error("Failed to reject");
      // Tải lại danh sách
      fetchPendingPets();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="admin-loading-overlay">
        <div className="admin-loading-spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <>
      <AdminHeader />
      <div className="admin-layout">
        <AdminNav />
        <div className="admin-content">
          <div className="admin-dashboard">
            <h2>
              {t("admin.pendingTitle", {
                defaultValue: "Duyệt bài đăng thú cưng",
              })}
            </h2>
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Species</th>
                  <th>Posted By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingPets.map((pet) => (
                  <tr key={pet._id}>
                    <td>
                      <img
                        src={`${pet.image_url}`}
                        alt={pet.name}
                        width="100"
                      />
                    </td>
                    <td>{pet.name}</td>
                    <td>{pet.species}</td>
                    <td>{pet.postedBy?.name || "Unknown"}</td>
                    <td>
                      <button
                        onClick={() => handleApprove(pet._id)}
                        className="approve-btn"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(pet._id)}
                        className="reject-btn"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminPetApproval;
