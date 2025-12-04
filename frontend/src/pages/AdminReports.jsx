import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import AdminNav from "../components/AdminNav";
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
    <div className="admin-layout">
      <AdminNav />
      <div className="admin-content">
        <div className="admin-reports-page">
          <h1>Reports Management</h1>

          <div className="reports-filters">
            <button
              className={statusFilter === "all" ? "active" : ""}
              onClick={() => setStatusFilter("all")}
            >
              All
            </button>
            <button
              className={statusFilter === "pending" ? "active" : ""}
              onClick={() => setStatusFilter("pending")}
            >
              Pending
            </button>
            <button
              className={statusFilter === "reviewed" ? "active" : ""}
              onClick={() => setStatusFilter("reviewed")}
            >
              Reviewed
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
            <p>Loading...</p>
          ) : (
            <div className="reports-list">
              {reports.length === 0 ? (
                <p>No reports found.</p>
              ) : (
                reports.map((report) => (
                  <div key={report._id} className="report-card">
                    <div className="report-header">
                      <span className={`report-type ${report.type}`}>
                        {report.type}
                      </span>
                      <span className={`report-status ${report.status}`}>
                        {report.status}
                      </span>
                    </div>
                    <div className="report-body">
                      <p>
                        <strong>Question:</strong>{" "}
                        {report.questionId?.title || "N/A"}
                      </p>
                      {report.type === "answer" && report.answerContent && (
                        <>
                          <p>
                            <strong>Answer by:</strong>{" "}
                            {report.answerAuthor?.name || "Unknown"}
                          </p>
                          <p>
                            <strong>Answer content:</strong>{" "}
                            <span style={{ fontWeight: "bold", color: "#555" }}>
                              "{report.answerContent}"
                            </span>
                          </p>
                        </>
                      )}
                      <p>
                        <strong>Reporter:</strong> {report.reporter?.name} (
                        {report.reporter?.email})
                      </p>
                      <p>
                        <strong>Reason:</strong> {report.reason}
                      </p>
                      <p>
                        <strong>Reported at:</strong>{" "}
                        {new Date(report.createdAt).toLocaleString()}
                      </p>
                      {report.adminNote && (
                        <p>
                          <strong>Admin Note:</strong> {report.adminNote}
                        </p>
                      )}
                    </div>
                    <div className="report-actions">
                      <button
                        onClick={() =>
                          window.open(`/qa/${report.questionId?._id}`, "_blank")
                        }
                        className="btn-view"
                      >
                        View Question
                      </button>
                      {report.status === "pending" && (
                        <>
                          <button
                            onClick={() => {
                              const note = prompt("Add admin note (optional):");
                              handleUpdateStatus(
                                report._id,
                                "reviewed",
                                note || ""
                              );
                            }}
                            className="btn-review"
                          >
                            Mark as Reviewed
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
                            Dismiss
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
