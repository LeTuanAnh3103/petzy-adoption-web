// frontend/src/pages/AdminPetManagement.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import AdminNav from "../components/AdminNav";
import AdminHeader from "../components/AdminHeader";
import { Link } from "react-router-dom";
import { Plus, Eye, CheckCircle, Trash2, Dog, Cat, X } from "lucide-react";
import Pagination from "../components/Pagination";
import ConfirmationModal from "../components/ConfirmationModal";

const AdminPetManagement = () => {
  const { t } = useTranslation();
  const [allPets, setAllPets] = useState([]);
  const [filterSpecies, setFilterSpecies] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [petsPerPage] = useState(10);

  // State cho Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [petToDelete, setPetToDelete] = useState(null);
  const [showPetDetail, setShowPetDetail] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);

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
    let filtered = allPets;

    // Filter by species
    if (filterSpecies !== "All") {
      filtered = filtered.filter(
        (pet) => pet.species.toLowerCase() === filterSpecies.toLowerCase()
      );
    }

    // Filter by approval type
    if (filterType !== "All") {
      if (filterType === "Available") {
        // "Sẵn sàng nhận nuôi" = Approved OR Available
        filtered = filtered.filter(
          (pet) =>
            pet.status.toLowerCase() === "approved" ||
            pet.status.toLowerCase() === "available for adoption"
        );
      } else {
        filtered = filtered.filter((pet) => pet.status === filterType);
      }
    }

    return filtered;
  }, [allPets, filterSpecies, filterType]);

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
    return `${image_url}`;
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

  // Hàm phê duyệt thú cưng
  const handleApprovePet = async (petId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/pets/${petId}`,
        {
          method: "PATCH",
          headers: {
            "x-auth-token": token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: "Approved" }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to approve");

      // Cập nhật UI
      setAllPets((prevPets) =>
        prevPets.map((pet) =>
          pet._id === petId ? { ...pet, status: "Approved" } : pet
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Hàm từ chối thú cưng
  const handleRejectPet = async (petId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/pets/${petId}`,
        {
          method: "PATCH",
          headers: {
            "x-auth-token": token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: "Rejected" }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to reject");

      // Cập nhật UI
      setAllPets((prevPets) =>
        prevPets.map((pet) =>
          pet._id === petId ? { ...pet, status: "Rejected" } : pet
        )
      );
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
          <div className="pet-management-page">
            <div className="pet-management-header">
              <h1>Quản lý Thú cưng</h1>
              <Link to="/create-pet" className="btn-add-pet">
                <Plus size={18} />
                Thêm Hồ sơ mới
              </Link>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="pet-filter-tabs">
              <button
                onClick={() => setFilterType("All")}
                className={filterType === "All" ? "active" : ""}
              >
                Tất cả ({allPets.length})
              </button>
              <button
                onClick={() => setFilterType("Pending")}
                className={filterType === "Pending" ? "active" : ""}
              >
                Chờ duyệt (
                {allPets.filter((p) => p.status === "Pending").length})
              </button>
              <button
                onClick={() => setFilterType("Available")}
                className={filterType === "Available" ? "active" : ""}
              >
                Sẵn sàng nhận nuôi (
                {
                  allPets.filter(
                    (p) =>
                      p.status === "Approved" ||
                      p.status === "Available for adoption"
                  ).length
                }
                )
              </button>
              <button
                onClick={() => setFilterType("Rejected")}
                className={filterType === "Rejected" ? "active" : ""}
              >
                Đã từ chối (
                {allPets.filter((p) => p.status === "Rejected").length})
              </button>
            </div>

            <div className="pet-filter-species">
              <button
                onClick={() => setFilterSpecies("All")}
                className={filterSpecies === "All" ? "active" : ""}
              >
                Tất cả
              </button>
              <button
                onClick={() => setFilterSpecies("Dog")}
                className={
                  filterSpecies.toLocaleLowerCase() === "dog" ? "active" : ""
                }
              >
                Chó
              </button>
              <button
                onClick={() => setFilterSpecies("Cat")}
                className={
                  filterSpecies.toLocaleLowerCase() === "cat" ? "active" : ""
                }
              >
                Mèo
              </button>
            </div>

            <table className="pet-management-table">
              <thead>
                <tr>
                  <th>Ảnh</th>
                  <th>Tên</th>
                  <th>Loài</th>
                  <th>Trạng thái</th>
                  <th>Ngày đăng</th>
                  <th>Hành bạn</th>
                </tr>
              </thead>
              <tbody>
                {currentPets.map((pet) => (
                  <tr key={pet._id}>
                    <td>
                      <img
                        src={getImageUrl(pet.image_url)}
                        alt={pet.name}
                        className="pet-avatar"
                      />
                    </td>
                    <td>
                      <div className="pet-name-cell">
                        <Link
                          to={`/pet/${pet._id}`}
                          target="_blank"
                          className="pet-name-link"
                        >
                          {pet.name}
                        </Link>
                        <div className="pet-author">
                          {pet.postedBy?.name || "N/A"}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="pet-species-display">
                        {pet.species === "Dog" ? (
                          <Dog size={18} className="species-icon" />
                        ) : (
                          <Cat size={18} className="species-icon" />
                        )}
                        <span>{pet.species === "Dog" ? "Chó" : "Mèo"}</span>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`pet-status-badge status-${pet.status?.toLowerCase()}`}
                      >
                        {pet.status === "Pending"
                          ? "Pending"
                          : pet.status === "Available"
                          ? "Sẵn sàng"
                          : pet.status === "Adopted"
                          ? "Approved"
                          : pet.status}
                      </span>
                    </td>
                    <td className="pet-date">
                      {new Date(pet.createdAt || Date.now()).toLocaleDateString(
                        "vi-VN",
                        {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        }
                      )}
                    </td>
                    <td>
                      <div className="pet-actions">
                        <button
                          className="pet-action-btn view"
                          onClick={() => {
                            setSelectedPet(pet);
                            setShowPetDetail(true);
                          }}
                          title="Review"
                        >
                          <Eye size={16} />
                        </button>
                        {pet.status === "Pending" && (
                          <>
                            <button
                              className="pet-action-btn approve"
                              onClick={() => handleApprovePet(pet._id)}
                              title="Approve"
                            >
                              <CheckCircle size={16} />
                            </button>
                            <button
                              className="pet-action-btn reject"
                              onClick={() => handleRejectPet(pet._id)}
                              title="Reject"
                            >
                              <X size={16} />
                            </button>
                          </>
                        )}
                        <button
                          className="pet-action-btn delete"
                          onClick={() => handleDeleteClick(pet._id)}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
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

            {/* Component Modal xóa */}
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

            {/* Modal thông tin chi tiết pet */}
            {showPetDetail && selectedPet && (
              <div className="pet-detail-modal-overlay">
                <div className="pet-detail-modal">
                  <button
                    className="modal-close-btn"
                    onClick={() => setShowPetDetail(false)}
                  >
                    ✕
                  </button>
                  <div className="modal-content">
                    <div className="modal-image">
                      <img
                        src={getImageUrl(selectedPet.image_url)}
                        alt={selectedPet.name}
                      />
                    </div>
                    <div className="modal-info">
                      <h2>{selectedPet.name}</h2>
                      <div className="info-group">
                        <label>Loài:</label>
                        <span>
                          {selectedPet.species === "Dog" ? "Chó" : "Mèo"}
                        </span>
                      </div>
                      <div className="info-group">
                        <label>Trạng thái:</label>
                        <span
                          className={`pet-status-badge status-${selectedPet.status?.toLowerCase()}`}
                        >
                          {selectedPet.status}
                        </span>
                      </div>
                      <div className="info-group">
                        <label>Người đăng:</label>
                        <span>{selectedPet.postedBy?.name || "N/A"}</span>
                      </div>
                      <div className="info-group">
                        <label>Email:</label>
                        <span>{selectedPet.postedBy?.email || "N/A"}</span>
                      </div>
                      <div className="info-group">
                        <label>Ngày đăng:</label>
                        <span>
                          {new Date(selectedPet.createdAt).toLocaleDateString(
                            "vi-VN"
                          )}
                        </span>
                      </div>
                      {selectedPet.description && (
                        <div className="info-group">
                          <label>Mô tả:</label>
                          <span>{selectedPet.description}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminPetManagement;
