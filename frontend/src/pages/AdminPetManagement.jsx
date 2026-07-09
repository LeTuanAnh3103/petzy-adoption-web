import { apiUrl } from "../config/api";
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
  const { t, i18n } = useTranslation();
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
          apiUrl("/admin/all-pets"),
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
        apiUrl(`/admin/pets/${petToDelete}`),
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
        apiUrl(`/admin/approve/${petId}`),
        {
          method: "PUT",
          headers: {
            "x-auth-token": token,
            "Content-Type": "application/json",
          },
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
        apiUrl(`/admin/pets/${petId}`),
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

  const displaySpecies = (species) =>
    species === "Dog" ? t("adminPetManagement.dog") : t("adminPetManagement.cat");

  const displayStatus = (status) => {
    if (status === "Pending") return t("adminPetManagement.pending");
    if (status === "Available" || status === "Available for adoption") {
      return t("adminPetManagement.ready");
    }
    if (status === "Adopted" || status === "Approved") {
      return t("adminPetManagement.approved");
    }
    if (status === "Rejected") return t("adminPetManagement.rejected");
    return status;
  };

  if (loading) {
    return (
      <div className="admin-loading-overlay">
        <div className="admin-loading-spinner" />
        <p>{t("common.loading")}</p>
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
              <h1>{t("adminPetManagement.title")}</h1>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="pet-filter-tabs">
              <button
                onClick={() => setFilterType("All")}
                className={filterType === "All" ? "active" : ""}
              >
                {t("adminPetManagement.all")} ({allPets.length})
              </button>
              <button
                onClick={() => setFilterType("Pending")}
                className={filterType === "Pending" ? "active" : ""}
              >
                {t("adminPetManagement.pending")} (
                {allPets.filter((p) => p.status === "Pending").length})
              </button>
              <button
                onClick={() => setFilterType("Available")}
                className={filterType === "Available" ? "active" : ""}
              >
                {t("adminPetManagement.available")} (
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
                {t("adminPetManagement.rejected")} (
                {allPets.filter((p) => p.status === "Rejected").length})
              </button>
            </div>

            <div className="pet-filter-species">
              <button
                onClick={() => setFilterSpecies("All")}
                className={filterSpecies === "All" ? "active" : ""}
              >
                {t("adminPetManagement.all")}
              </button>
              <button
                onClick={() => setFilterSpecies("Dog")}
                className={
                  filterSpecies.toLocaleLowerCase() === "dog" ? "active" : ""
                }
              >
                {t("adminPetManagement.dog")}
              </button>
              <button
                onClick={() => setFilterSpecies("Cat")}
                className={
                  filterSpecies.toLocaleLowerCase() === "cat" ? "active" : ""
                }
              >
                {t("adminPetManagement.cat")}
              </button>
            </div>

            <table className="pet-management-table">
              <thead>
                <tr>
                  <th>{t("adminPetManagement.image")}</th>
                  <th>{t("adminPetManagement.name")}</th>
                  <th>{t("adminPetManagement.species")}</th>
                  <th>{t("adminPetManagement.status")}</th>
                  <th>{t("adminPetManagement.postedDate")}</th>
                  <th>{t("adminPetManagement.actions")}</th>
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
                        <span>{displaySpecies(pet.species)}</span>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`pet-status-badge status-${pet.status?.toLowerCase()}`}
                      >
                        {displayStatus(pet.status)}
                      </span>
                    </td>
                    <td className="pet-date">
                      {new Date(pet.createdAt || Date.now()).toLocaleDateString(
                        i18n.language,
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
                          title={t("adminPetManagement.review")}
                        >
                          <Eye size={16} />
                        </button>
                        {pet.status === "Pending" && (
                          <>
                            <button
                              className="pet-action-btn approve"
                              onClick={() => handleApprovePet(pet._id)}
                              title={t("adminPetManagement.approve")}
                            >
                              <CheckCircle size={16} />
                            </button>
                            <button
                              className="pet-action-btn reject"
                              onClick={() => handleRejectPet(pet._id)}
                              title={t("adminPetManagement.reject")}
                            >
                              <X size={16} />
                            </button>
                          </>
                        )}
                        <button
                          className="pet-action-btn delete"
                          onClick={() => handleDeleteClick(pet._id)}
                          title={t("adminPetManagement.delete")}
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
              title={t("admin.confirmDeleteTitle")}
              message={t("admin.confirmDelete")}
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
                        <label>{t("adminPetManagement.species")}:</label>
                        <span>
                          {displaySpecies(selectedPet.species)}
                        </span>
                      </div>
                      <div className="info-group">
                        <label>{t("adminPetManagement.status")}:</label>
                        <span
                          className={`pet-status-badge status-${selectedPet.status?.toLowerCase()}`}
                        >
                          {displayStatus(selectedPet.status)}
                        </span>
                      </div>
                      <div className="info-group">
                        <label>{t("adminPetManagement.postedBy")}</label>
                        <span>{selectedPet.postedBy?.name || "N/A"}</span>
                      </div>
                      <div className="info-group">
                        <label>{t("adminPetManagement.email")}</label>
                        <span>{selectedPet.postedBy?.email || "N/A"}</span>
                      </div>
                      <div className="info-group">
                        <label>{t("adminPetManagement.postedDate")}:</label>
                        <span>
                          {new Date(selectedPet.createdAt).toLocaleDateString(
                            i18n.language
                          )}
                        </span>
                      </div>
                      {selectedPet.description && (
                        <div className="info-group">
                          <label>{t("adminPetManagement.description")}</label>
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
