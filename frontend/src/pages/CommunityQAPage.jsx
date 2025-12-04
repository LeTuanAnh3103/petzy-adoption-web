import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { User, ThumbsUp, MessageCircle, Calendar } from "lucide-react";

const CommunityQAPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState(searchParams.get("tag") || "");
  const [page, setPage] = useState(1);
  const [expandedQuestionId, setExpandedQuestionId] = useState(null);
  const [answerText, setAnswerText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const tags = ["health", "behavior", "training", "other"];

  useEffect(() => {
    const tagFromUrl = searchParams.get("tag");
    if (tagFromUrl) {
      setSelectedTag(tagFromUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchQuestions();
  }, [selectedTag, page]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (selectedTag) params.tag = selectedTag;
      const res = await axios.get("http://localhost:5000/api/qa", { params });
      setQuestions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="community-qa-page">
      <div className="qa-header">
        <h1>{t("qa.title")}</h1>
        <Link to="/qa/ask" className="btn-ask">
          {t("qa.askQuestion")}
        </Link>
      </div>

      <div className="qa-filters">
        <button
          className={!selectedTag ? "active" : ""}
          onClick={() => setSelectedTag("")}
        >
          {t("qa.allQuestions")}
        </button>
        {tags.map((tag) => (
          <button
            key={tag}
            className={selectedTag === tag ? "active" : ""}
            onClick={() => setSelectedTag(tag)}
          >
            {t(`qa.tags.${tag}`)}
          </button>
        ))}
      </div>

      {loading ? (
        <p>{t("common.loading")}</p>
      ) : (
        <div className="qa-list">
          {questions.length === 0 ? (
            <p>{t("qa.noQuestions")}</p>
          ) : (
            questions.map((q) => {
              const getAvatarUrl = () => {
                if (!q.author) return null;
                const url = q.author.avatarUrl || q.author.avatar;
                if (!url) return null;
                return url.startsWith("http")
                  ? url
                  : `http://localhost:5000${url}`;
              };

              const avatarUrl = getAvatarUrl();

              return (
                <div
                  key={q._id}
                  className="qa-item-card"
                  onClick={(e) => {
                    // Only navigate if clicking outside of interactive elements
                    if (
                      !e.target.closest(".btn-answer") &&
                      !e.target.closest(".qa-answer-form")
                    ) {
                      window.location.href = `/qa/${q._id}`;
                    }
                  }}
                >
                  <div className="qa-avatar">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={q.author?.name || "User"} />
                    ) : (
                      <User size={40} />
                    )}
                  </div>

                  <div className="qa-main-content">
                    <div className="qa-header-row">
                      <div className="qa-tags">
                        {q.tags.map((tag, i) => (
                          <span key={i} className="tag-badge">
                            {t(`qa.tags.${tag}`)}
                          </span>
                        ))}
                      </div>
                      <div className="qa-author-info">
                        <span>
                          Asked: {new Date(q.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <h3 className="qa-title">{q.title}</h3>

                    <p className="qa-description">{q.content}</p>

                    <div className="qa-footer-row">
                      <div className="qa-stats-info">
                        <span className="stat-item">
                          <MessageCircle size={16} /> {q.answers?.length || 0}{" "}
                          Answers
                        </span>
                      </div>
                      <button
                        className="btn-answer"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setExpandedQuestionId(
                            expandedQuestionId === q._id ? null : q._id
                          );
                          setAnswerText("");
                        }}
                      >
                        {expandedQuestionId === q._id ? "Cancel" : "Answer"}
                      </button>
                    </div>

                    {expandedQuestionId === q._id && (
                      <div className="qa-answer-form">
                        <textarea
                          value={answerText}
                          onChange={(e) => setAnswerText(e.target.value)}
                          placeholder={t("qa.writeAnswer", {
                            defaultValue: "Write your answer here...",
                          })}
                          rows={4}
                        />
                        <div className="answer-form-actions">
                          <button
                            className="btn-submit-answer"
                            onClick={async (e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (!answerText.trim()) return;
                              setSubmitting(true);
                              try {
                                const token = localStorage.getItem("token");
                                await axios.post(
                                  `http://localhost:5000/api/qa/${q._id}/answer`,
                                  { content: answerText },
                                  { headers: { "x-auth-token": token } }
                                );
                                setAnswerText("");
                                setExpandedQuestionId(null);
                                fetchQuestions();
                              } catch (err) {
                                console.error(err);
                                alert("Failed to submit answer");
                              } finally {
                                setSubmitting(false);
                              }
                            }}
                            disabled={submitting || !answerText.trim()}
                          >
                            {submitting ? "Submitting..." : "Submit Answer"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <div className="qa-pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          {t("common.previous")}
        </button>
        <span>
          {t("common.page")} {page}
        </span>
        <button onClick={() => setPage(page + 1)}>{t("common.next")}</button>
      </div>
    </div>
  );
};

export default CommunityQAPage;
