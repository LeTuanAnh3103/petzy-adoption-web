import { useState, useEffect, useRef, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";

const QuestionDetailPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answerContent, setAnswerContent] = useState("");
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchQuestion();
  }, [id]);

  const fetchQuestion = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/qa/${id}`);
      setQuestion(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpvoteQuestion = async () => {
    if (!user) {
      alert(t("qa.loginRequired"));
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/qa/${id}/upvote`,
        {},
        { headers: { "x-auth-token": token } }
      );
      fetchQuestion();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpvoteAnswer = async (answerId) => {
    if (!user) {
      alert(t("qa.loginRequired"));
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/qa/${id}/answers/${answerId}/upvote`,
        {},
        { headers: { "x-auth-token": token } }
      );
      fetchQuestion();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkBest = async (answerId) => {
    if (!user || user._id !== question.author._id) {
      alert(t("qa.onlyAuthorCanMarkBest"));
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/qa/${id}/answers/${answerId}/best`,
        {},
        { headers: { "x-auth-token": token } }
      );
      fetchQuestion();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!user) {
      alert(t("qa.loginRequired"));
      return;
    }
    if (!answerContent.trim()) return;
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/qa/${id}/answer`,
        { content: answerContent },
        { headers: { "x-auth-token": token } }
      );
      setAnswerContent("");
      alert(t("qa.answerSubmitted"));
      fetchQuestion();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <p>{t("common.loading")}</p>;
  if (!question) return <p>{t("qa.questionNotFound")}</p>;

  const approvedAnswers = question.answers.filter((a) => a.isApproved);

  return (
    <div className="question-detail-page">
      <button onClick={() => navigate("/qa")} className="btn-back">
        ← {t("qa.backToQuestions")}
      </button>

      <div className="question-card">
        <div className="question-header">
          <h1>{question.title}</h1>
          <div className="qa-tags">
            {question.tags.map((tag, i) => (
              <span key={i} className="tag">
                {t(`qa.tags.${tag}`)}
              </span>
            ))}
          </div>
        </div>
        <p className="question-content">{question.content}</p>
        <div className="question-meta">
          <span>👤 {question.author?.name || "Anonymous"}</span>
          <span>📅 {new Date(question.createdAt).toLocaleDateString()}</span>
        </div>
        <button onClick={handleUpvoteQuestion} className="btn-upvote">
          👍 {question.upvotes?.length || 0} {t("qa.upvote")}
        </button>
      </div>

      <div className="answers-section">
        <h2>
          {approvedAnswers.length} {t("qa.answers")}
        </h2>
        {approvedAnswers.length === 0 ? (
          <p>{t("qa.noAnswers")}</p>
        ) : (
          approvedAnswers.map((answer) => (
            <div
              key={answer._id}
              className={`answer-card ${answer.isBest ? "best-answer" : ""}`}
            >
              {answer.isBest && (
                <div className="best-badge">✅ {t("qa.bestAnswer")}</div>
              )}
              <p className="answer-content">{answer.content}</p>
              <div className="answer-meta">
                <span>👤 {answer.author?.name || "Anonymous"}</span>
                <span>
                  📅 {new Date(answer.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="answer-actions">
                <button
                  onClick={() => handleUpvoteAnswer(answer._id)}
                  className="btn-upvote"
                >
                  👍 {answer.upvotes?.length || 0}
                </button>
                {user && user._id === question.author._id && !answer.isBest && (
                  <button
                    onClick={() => handleMarkBest(answer._id)}
                    className="btn-mark-best"
                  >
                    {t("qa.markAsBest")}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {user && (
        <div className="answer-form">
          <h3>{t("qa.yourAnswer")}</h3>
          <form onSubmit={handleSubmitAnswer}>
            <textarea
              value={answerContent}
              onChange={(e) => setAnswerContent(e.target.value)}
              placeholder={t("qa.answerPlaceholder")}
              rows="6"
              required
            />
            <button type="submit" className="btn-submit">
              {t("qa.submitAnswer")}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default QuestionDetailPage;
