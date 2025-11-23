// frontend/src/pages/AdminPetManagement.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import AdminNav from "../components/AdminNav";
import { Link } from "react-router-dom";
import Pagination from "../components/Pagination";
import ConfirmationModal from "../components/ConfirmationModal";

const AdminPetManagement = () => {
  const { t } = useTranslation();
  const [allPets, setAllPets] = useState([]);
  const [filterSpecies, setFilterSpecies] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [petsPerPage] = useState(10);

  // State cho Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [petToDelete, setPetToDelete] = useState(null);

  // 1. Tải tất cả thú cưng
  useEffect(() => {
    const fetchAllPets = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          "http://localhost:5000/api/admin/all-pets",
          {
            headers: { "x-auth-token": token },
          }
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.msg || "Failed to fetch pets");
        setAllPets(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAllPets();
  }, []);

  // 2. Lọc danh sách
  const filteredPets = useMemo(() => {
    if (filterSpecies === "All") {
      return allPets;
    }
    return allPets.filter(
      (pet) => pet.species.toLowerCase() === filterSpecies.toLowerCase()
    );
  }, [allPets, filterSpecies]);

  // 3. Phân trang
  const indexOfLastPet = currentPage * petsPerPage;
  const indexOfFirstPet = indexOfLastPet - petsPerPage;
  const currentPets = filteredPets.slice(indexOfFirstPet, indexOfLastPet);
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Hàm trợ giúp URL ảnh
  const getImageUrl = (image_url) => {
    if (!image_url) return "";
    if (image_url.startsWith("http")) {
      return image_url;
    }
    return `http://localhost:5000${image_url}`;
  };

  // === SỬA LỖI TẠI ĐÂY: THÊM HÀM MỞ MODAL ===
  const handleDeleteClick = (petId) => {
    setPetToDelete(petId);
    setIsModalOpen(true);
  };

  // Hàm thực hiện xóa (khi bấm Xác nhận trong Modal)
  const handleConfirmDelete = async () => {
    if (!petToDelete) return;

    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/pets/${petToDelete}`,
        {
          method: "DELETE",
          headers: { "x-auth-token": token },
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to delete");

      // Cập nhật UI
      setAllPets((prevPets) =>
        prevPets.filter((pet) => pet._id !== petToDelete)
      );

      // Đóng modal
      setIsModalOpen(false);
      setPetToDelete(null);
    } catch (err) {
      setError(err.message);
      setIsModalOpen(false);
    }
  };

  if (loading) return <p>Loading all pets...</p>;

  return (
    <div className="admin-container">
      <AdminNav />
      <div className="admin-content">
        <h2>
          {t("admin.manageAllPets", { defaultValue: "Quản lý Thú cưng" })}
        </h2>
        {error && <p className="error-message">{error}</p>}

        <div className="filter-tabs">
          <button
            onClick={() => setFilterSpecies("All")}
            className={filterSpecies === "All" ? "active" : ""}
          >
            {t("admin.all", { defaultValue: "Tất cả" })} ({allPets.length})
          </button>
          <button
            onClick={() => setFilterSpecies("Dog")}
            className={filterSpecies === "Dog" ? "active" : ""}
          >
            {t("admin.dogs", { defaultValue: "Chó" })} (
            {allPets.filter((p) => p.species === "Dog").length})
          </button>
          <button
            onClick={() => setFilterSpecies("Cat")}
            className={filterSpecies === "Cat" ? "active" : ""}
          >
            {t("admin.cats", { defaultValue: "Mèo" })} (
            {allPets.filter((p) => p.species === "Cat").length})
          </button>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>{t("admin.image", { defaultValue: "Ảnh" })}</th>
              <th>{t("admin.name", { defaultValue: "Tên" })}</th>
              <th>{t("admin.species", { defaultValue: "Loài" })}</th>
              <th>{t("admin.status", { defaultValue: "Trạng thái" })}</th>
              <th>{t("admin.postedBy", { defaultValue: "Người đăng" })}</th>
              <th>{t("admin.actions", { defaultValue: "Hành động" })}</th>
            </tr>
          </thead>
          <tbody>
            {currentPets.map((pet) => (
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
                <td>{pet.species}</td>
                <td>
                  <span
                    className={`status-badge status-${pet.status?.toLowerCase()}`}
                  >
                    {pet.status}
                  </span>
                </td>
                <td>{pet.postedBy?.name || "N/A"}</td>
                <td>
                  <Link to={`/admin/edit-pet/${pet._id}`} className="btn-edit">
                    {t("admin.edit", { defaultValue: "Sửa" })}
                  </Link>

                  {/* === SỬA LỖI TẠI ĐÂY: Gọi handleDeleteClick === */}
                  <button
                    onClick={() => handleDeleteClick(pet._id)}
                    className="btn-delete"
                  >
                    {t("admin.delete", { defaultValue: "Xóa" })}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Pagination
          petsPerPage={petsPerPage}
          totalPets={filteredPets.length}
          paginate={paginate}
          currentPage={currentPage}
        />

        {/* Component Modal */}
        <ConfirmationModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onConfirm={handleConfirmDelete}
          title={t("admin.confirmDeleteTitle", {
            defaultValue: "Xác nhận xóa",
          })}
          message={t("admin.confirmDelete", {
            defaultValue:
              "Bạn có chắc chắn muốn xóa thú cưng này không? Hành động này không thể hoàn tác.",
          })}
        />
      </div>
    </div>
  );
};

export default AdminPetManagement;
