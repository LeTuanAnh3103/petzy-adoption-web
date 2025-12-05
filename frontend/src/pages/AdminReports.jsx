import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import AdminNav from "../components/AdminNav";
import AdminHeader from "../components/AdminHeader";
import { Eye, Edit3, CheckCircle, X } from "lucide-react";
import axios from "axios";

const AdminReports = () => {
  const { t } = useTranslation();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("pending");

  useEffect(() => {
    fetchReports();
  }, [statusFilter]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://localhost:5000/api/qa/admin/reports?status=${statusFilter}`,
        { headers: { "x-auth-token": token } }
      );
      setReports(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (reportId, status, adminNote = "") => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `http://localhost:5000/api/qa/admin/reports/${reportId}`,
        { status, adminNote },
        { headers: { "x-auth-token": token } }
      );
      fetchReports();
    } catch (err) {
      console.error(err);
      alert("Failed to update report");
    }
  };

  return (
    <>
      <AdminHeader />
      <div className="admin-layout">
        <AdminNav />
        <div className="admin-content">
          <div className="admin-reports-page">
            <h1>Reports Management</h1>

            <div className="reports-filters">
              <button
                className={statusFilter === "pending" ? "active" : ""}
                onClick={() => setStatusFilter("pending")}
              >
                Pending ({reports.length})
              </button>
              <button
                className={statusFilter === "reviewed" ? "active" : ""}
                onClick={() => setStatusFilter("reviewed")}
              >
                Revised
              </button>
              <button
                className={statusFilter === "resolved" ? "active" : ""}
                onClick={() => setStatusFilter("resolved")}
              >
                Resolved
              </button>
              <button
                className={statusFilter === "dismissed" ? "active" : ""}
                onClick={() => setStatusFilter("dismissed")}
              >
                Dismissed
              </button>
            </div>

            {loading ? (
              <div className="admin-loading-overlay">
                <div className="admin-loading-spinner"></div>
                <p>Loading...</p>
              </div>
            ) : (
              <div className="reports-list">
                {reports.length === 0 ? (
                  <p className="no-reports">No reports found.</p>
                ) : (
                  reports.map((report) => (
                    <div key={report._id} className="report-card">
                      <div className="report-header">
                        <div className="report-question">
                          <strong>Question Reported:</strong>{" "}
                          {report.questionId?.title || "N/A"}
                        </div>
                        <div className="report-status-badge">
                          {report.status.toUpperCase()}
                        </div>
                      </div>

                      <div className="report-body">
                        <div className="report-left">
                          {report.type === "answer" && report.answerContent && (
                            <div className="answer-section">
                              <div className="answer-label">
                                Answer Content:
                              </div>
                              <div className="answer-content">
                                <span className="quote-icon">›</span>
                                <span className="answer-text">
                                  "{report.answerContent}"
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="reason-section">
                            <div className="reason-label">
                              Reason for{" "}
                              <span className="report-text">Report:</span>
                            </div>
                            <div className="reason-content">
                              {report.reason}
                            </div>
                          </div>
                        </div>

                        <div className="report-right">
                          {report.type === "answer" && report.answerAuthor && (
                            <div className="info-row">
                              <div className="info-label">Answer by:</div>
                              <div className="info-value">
                                {report.answerAuthor?.name || "Unknown"}
                              </div>
                            </div>
                          )}

                          <div className="info-row">
                            <div className="info-label">Reported by:</div>
                            <div className="info-value">
                              {report.reporter?.name}{" "}
                              <span className="user-icon">👤</span>{" "}
                              <span className="reporter-email">
                                ({report.reporter?.email})
                              </span>
                            </div>
                          </div>

                          <div className="info-row">
                            <div className="info-label">Reported at</div>
                            <div className="info-value">
                              {new Date(report.createdAt).toLocaleString(
                                "en-GB",
                                {
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  second: "2-digit",
                                }
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="report-actions">
                        <button
                          onClick={() =>
                            window.open(
                              `/qa/${report.questionId?._id}`,
                              "_blank"
                            )
                          }
                          className="btn-view"
                        >
                          <Eye size={16} />
                          View Question
                        </button>
                        {report.status === "pending" && (
                          <>
                            <button
                              onClick={() => {
                                const note = prompt(
                                  "Add admin note (optional):"
                                );
                                handleUpdateStatus(
                                  report._id,
                                  "reviewed",
                                  note || ""
                                );
                              }}
                              className="btn-review"
                            >
                              <Edit3 size={16} />
                              Mark as Revived
                            </button>
                            <button
                              onClick={() => {
                                const note = prompt("Add resolution note:");
                                if (note)
                                  handleUpdateStatus(
                                    report._id,
                                    "resolved",
                                    note
                                  );
                              }}
                              className="btn-resolve"
                            >
                              <CheckCircle size={16} />
                              Resolve
                            </button>
                            <button
                              onClick={() => {
                                const note = prompt("Add dismissal reason:");
                                if (note)
                                  handleUpdateStatus(
                                    report._id,
                                    "dismissed",
                                    note
                                  );
                              }}
                              className="btn-dismiss"
                            >
                              <X size={16} />
                            </button>
                          </>
                        )}
                      </div>

                      {report.adminNote && (
                        <div className="admin-note">
                          <strong>Admin Note:</strong> {report.adminNote}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminReports;
