import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import AdminNav from "../components/AdminNav";
import AdminHeader from "../components/AdminHeader";
import { Eye, CheckCircle, Trash2, X } from "lucide-react";
import "../styles/adoptionRequests.css";

const AdminAdoptionRequests = () => {
  const { t } = useTranslation();
  const [allRequests, setAllRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [action, setAction] = useState(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const requestsPerPage = 10;

  useEffect(() => {
    fetchAllRequests();
  }, []);

  const fetchAllRequests = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        "http://localhost:3000/api/adoption-requests?limit=999",
        {
          headers: { "x-auth-token": token },
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to fetch");
      setAllRequests(data.data || []);
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Filter requests by status
  const filteredRequests = useMemo(() => {
    if (filterStatus === "all") return allRequests;
    return allRequests.filter((req) => req.status === filterStatus);
  }, [allRequests, filterStatus]);

  // Pagination
  const indexOfLastRequest = currentPage * requestsPerPage;
  const indexOfFirstRequest = indexOfLastRequest - requestsPerPage;
  const currentRequests = filteredRequests.slice(
    indexOfFirstRequest,
    indexOfLastRequest
  );
  const totalPages = Math.ceil(filteredRequests.length / requestsPerPage);

  const handleAdminAction = async (requestId, actionType) => {
    const token = localStorage.getItem("token");
    const endpoint =
      actionType === "approve" ? `${requestId}/approve` : `${requestId}/reject`;

    setSubmitting(true);

    try {
      const response = await fetch(
        `http://localhost:3000/api/adoption-requests/${endpoint}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: JSON.stringify({ adminNote: note }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || "Failed to update");

      // Update list
      setAllRequests((prev) =>
        prev.map((req) =>
          req._id === requestId
            ? {
                ...req,
                status:
                  actionType === "approve"
                    ? "admin_approved"
                    : "admin_rejected",
                adminNote: note,
              }
            : req
        )
      );

      setSelectedRequest(null);
      setAction(null);
      setNote("");
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: {
        label: t("admin.filterPending", { defaultValue: "Chờ xét duyệt" }),
        className: "status-pending",
      },
      admin_approved: {
        label: t("admin.filterAdminApproved", { defaultValue: "Admin duyệt" }),
        className: "status-approved",
      },
      owner_approved: {
        label: t("admin.filterOwnerApproved", { defaultValue: "Chủ duyệt" }),
        className: "status-approved",
      },
      owner_rejected: {
        label: t("admin.filterOwnerRejected", { defaultValue: "Chủ từ chối" }),
        className: "status-rejected",
      },
      admin_rejected: {
        label: t("admin.filterAdminRejected", {
          defaultValue: "Admin từ chối",
        }),
        className: "status-rejected",
      },
    };

    const info = statusMap[status] || statusMap.pending;
    return (
      <span className={`status-badge ${info.className}`}>{info.label}</span>
    );
  };

  const getImageUrl = (url) => {
    if (!url) return "https://via.placeholder.com/150";
    return url.startsWith("http") ? url : `http://localhost:3000${url}`;
  };

  if (loading) {
    return (
      <div className="admin-loading-overlay">
        <div className="admin-loading-spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  const statusFilters = [
    { key: "all", label: "Tất cả", count: allRequests.length },
    {
      key: "pending",
      label: "Chờ xét duyệt",
      count: allRequests.filter((r) => r.status === "pending").length,
    },
    {
      key: "admin_approved",
      label: "Admin duyệt",
      count: allRequests.filter((r) => r.status === "admin_approved").length,
    },
    {
      key: "admin_rejected",
      label: "Admin từ chối",
      count: allRequests.filter((r) => r.status === "admin_rejected").length,
    },
  ];

  return (
    <>
      <AdminHeader />
      <div className="admin-layout">
        <AdminNav />
        <div className="admin-content">
          <div className="adoption-management-page">
            <div className="adoption-management-header">
              <h1>
                {t("admin.adoptionRequests", {
                  defaultValue: "Quản lý Yêu cầu Nhận nuôi",
                })}
              </h1>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="adoption-filter-tabs">
              {statusFilters.map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => {
                    setFilterStatus(filter.key);
                    setCurrentPage(1);
                  }}
                  className={filterStatus === filter.key ? "active" : ""}
                >
                  {filter.label} ({filter.count})
                </button>
              ))}
            </div>

            {currentRequests.length === 0 ? (
              <div className="no-requests">
                <p>
                  {t("admin.noRequests", {
                    defaultValue: "Không có yêu cầu nào",
                  })}
                </p>
              </div>
            ) : (
              <>
                <table className="adoption-management-table">
                  <thead>
                    <tr>
                      <th>
                        {t("admin.requester", {
                          defaultValue: "Người xin nuôi",
                        })}
                      </th>
                      <th>{t("admin.pet", { defaultValue: "Thú cưng" })}</th>
                      <th>
                        {t("admin.petOwner", { defaultValue: "Chủ thú cưng" })}
                      </th>
                      <th>
                        {t("admin.phone", { defaultValue: "Số điện thoại" })}
                      </th>
                      <th>
                        {t("admin.status", { defaultValue: "Trạng thái" })}
                      </th>
                      <th>
                        {t("admin.actions", { defaultValue: "Hành động" })}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentRequests.map((request) => (
                      <tr key={request._id}>
                        <td>
                          <div className="requester-cell">
                            <img
                              src={getImageUrl(request.requester?.avatarUrl)}
                              alt={request.requester?.name}
                              className="requester-avatar"
                            />
                            <div className="requester-info">
                              <p className="requester-name">
                                {request.requester?.name}
                              </p>
                              <p className="requester-fullname">
                                {request.fullName}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="pet-name">
                            🐾 {request.pet?.name}
                          </span>
                        </td>
                        <td>
                          <span>{request.petOwner?.name}</span>
                        </td>
                        <td>
                          <span>{request.phone}</span>
                        </td>
                        <td>{getStatusBadge(request.status)}</td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="btn-icon btn-view"
                              title="View"
                              onClick={() => {
                                setSelectedRequest(request._id);
                                setAction("view");
                              }}
                            >
                              <Eye size={18} />
                            </button>
                            {request.status === "pending" && (
                              <>
                                <button
                                  className="btn-icon btn-approve"
                                  title="Approve"
                                  onClick={() => {
                                    setSelectedRequest(request._id);
                                    setAction("approve");
                                  }}
                                >
                                  <CheckCircle size={18} />
                                </button>
                                <button
                                  className="btn-icon btn-reject"
                                  title="Reject"
                                  onClick={() => {
                                    setSelectedRequest(request._id);
                                    setAction("reject");
                                  }}
                                >
                                  <X size={18} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      onClick={() =>
                        setCurrentPage(Math.max(1, currentPage - 1))
                      }
                      disabled={currentPage === 1}
                    >
                      {t("admin.previous", { defaultValue: "Trước" })}
                    </button>
                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i + 1}
                        onClick={() => setCurrentPage(i + 1)}
                        className={currentPage === i + 1 ? "active" : ""}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      onClick={() =>
                        setCurrentPage(Math.min(totalPages, currentPage + 1))
                      }
                      disabled={currentPage === totalPages}
                    >
                      {t("admin.next", { defaultValue: "Sau" })}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {selectedRequest && action !== "view" && (
        <div className="modal-overlay" onClick={() => setSelectedRequest(null)}>
          <div className="review-modal" onClick={(e) => e.stopPropagation()}>
            <h3>
              {action === "approve"
                ? t("admin.approveTitle", {
                    defaultValue: "✓ Phê duyệt yêu cầu nhận nuôi",
                  })
                : t("admin.rejectTitle", {
                    defaultValue: "✗ Từ chối yêu cầu nhận nuôi",
                  })}
            </h3>

            <div className="form-group">
              <label>
                {t("admin.notes", { defaultValue: "Ghi chú (tùy chọn):" })}
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t("admin.notesPlaceholder", {
                  defaultValue: "Nhập ghi chú của bạn...",
                })}
                rows="4"
              />
            </div>

            <div className="modal-actions">
              <button
                onClick={() => setSelectedRequest(null)}
                className="btn-cancel"
              >
                {t("admin.cancel", { defaultValue: "Hủy" })}
              </button>
              <button
                onClick={() => handleAdminAction(selectedRequest, action)}
                disabled={submitting}
                className={action === "approve" ? "btn-approve" : "btn-reject"}
              >
                {submitting
                  ? t("admin.processing", { defaultValue: "Đang xử lý..." })
                  : action === "approve"
                  ? t("admin.approve", { defaultValue: "✓ Phê duyệt" })
                  : t("admin.reject", { defaultValue: "✗ Từ chối" })}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminAdoptionRequests;
