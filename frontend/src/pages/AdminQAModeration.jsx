import { useState, useEffect, useContext } from "react";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../context/AuthContext";
import AdminNav from "../components/AdminNav";
import AdminHeader from "../components/AdminHeader";
import axios from "axios";
import { apiUrl } from "../config/api";

const AdminQAModeration = () => {
  const { t } = useTranslation();
  const { user } = useContext(AuthContext);
  const [pendingQuestions, setPendingQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === "admin") {
      fetchPendingQuestions();
    }
  }, [user]);

  const fetchPendingQuestions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        apiUrl("/qa/admin/pending"),
        {
          headers: { "x-auth-token": token },
        }
      );
      setPendingQuestions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveQuestion = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        apiUrl(`/qa/${id}/approve`),
        {},
        { headers: { "x-auth-token": token } }
      );
      alert(t("qa.questionApproved"));
      fetchPendingQuestions();
    } catch (err) {
      console.error(err);
    }
  };

  if (!user || user.role !== "admin") {
    return <p>{t("admin.accessDenied")}</p>;
  }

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
          <h2>{t("qa.moderation")}</h2>

          {pendingQuestions.length === 0 ? (
            <p>{t("qa.noPendingQuestions")}</p>
          ) : (
            <div className="moderation-list">
              {pendingQuestions.map((q) => (
                <div key={q._id} className="moderation-item">
                  <div className="question-info">
                    <h3>{q.title}</h3>
                    <p>{q.content.substring(0, 200)}...</p>
                    <div className="qa-meta">
                      <span>👤 {q.author?.name || "Anonymous"}</span>
                      <span>
                        📅 {new Date(q.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <button
                      onClick={() => handleApproveQuestion(q._id)}
                      className="btn-approve"
                    >
                      ✅ {t("qa.approveQuestion")}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminQAModeration;
