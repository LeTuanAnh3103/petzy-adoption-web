import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";

const CommunityQAPage = () => {
  const { t } = useTranslation();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState("");
  const [page, setPage] = useState(1);

  const tags = ["health", "behavior", "training", "other"];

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
            questions.map((q) => (
              <Link to={`/qa/${q._id}`} key={q._id} className="qa-item">
                <div className="qa-item-header">
                  <h3>{q.title}</h3>
                  <div className="qa-tags">
                    {q.tags.map((tag, i) => (
                      <span key={i} className="tag">
                        {t(`qa.tags.${tag}`)}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="qa-content">{q.content.substring(0, 200)}...</p>
                <div className="qa-meta">
                  <span>👤 {q.author?.name || "Anonymous"}</span>
                  <span>👍 {q.upvotes?.length || 0}</span>
                  <span>
                    💬 {q.answers?.length || 0} {t("qa.answers")}
                  </span>
                  <span>📅 {new Date(q.createdAt).toLocaleDateString()}</span>
                </div>
              </Link>
            ))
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
