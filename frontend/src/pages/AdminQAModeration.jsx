import { useState, useEffect, useContext } from "react";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";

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
        "http://localhost:5000/api/qa/admin/pending",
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
        `http://localhost:5000/api/qa/${id}/approve`,
        {},
        { headers: { "x-auth-token": token } }
      );
      alert(t("qa.questionApproved"));
      fetchPendingQuestions();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveAnswer = async (qid, aid) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/qa/${qid}/answers/${aid}/approve`,
        {},
        { headers: { "x-auth-token": token } }
      );
      alert(t("qa.answerApproved"));
      fetchPendingQuestions();
    } catch (err) {
      console.error(err);
    }
  };

  if (!user || user.role !== "admin") {
    return <p>{t("admin.accessDenied")}</p>;
  }

  if (loading) return <p>{t("common.loading")}</p>;

  return (
    <div className="admin-qa-moderation">
      <h1>{t("qa.moderation")}</h1>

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
                  <span>📅 {new Date(q.createdAt).toLocaleDateString()}</span>
                </div>
                <button
                  onClick={() => handleApproveQuestion(q._id)}
                  className="btn-approve"
                >
                  ✅ {t("qa.approveQuestion")}
                </button>
              </div>

              {q.answers && q.answers.length > 0 && (
                <div className="pending-answers">
                  <h4>{t("qa.pendingAnswers")}</h4>
                  {q.answers
                    .filter((a) => !a.isApproved)
                    .map((a) => (
                      <div key={a._id} className="answer-item">
                        <p>{a.content.substring(0, 150)}...</p>
                        <span>👤 {a.author?.name || "Anonymous"}</span>
                        <button
                          onClick={() => handleApproveAnswer(q._id, a._id)}
                          className="btn-approve-answer"
                        >
                          ✅ {t("qa.approveAnswer")}
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminQAModeration;
