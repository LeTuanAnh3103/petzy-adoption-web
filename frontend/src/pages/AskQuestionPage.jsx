import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";

const AskQuestionPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);

  const tags = ["health", "behavior", "training", "other"];

  const handleTagToggle = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert(t("qa.loginRequired"));
      navigate("/login");
      return;
    }
    if (selectedTags.length === 0) {
      alert(t("qa.selectAtLeastOneTag"));
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost:5000/api/qa",
        { title, content, tags: selectedTags },
        { headers: { "x-auth-token": token } }
      );
      alert(t("qa.questionSubmitted"));
      navigate("/qa");
    } catch (err) {
      console.error(err);
      alert(t("qa.errorSubmitting"));
    }
  };

  return (
    <div className="ask-question-page">
      <button onClick={() => navigate("/qa")} className="btn-back">
        ← {t("qa.backToQuestions")}
      </button>

      <h1>{t("qa.askQuestion")}</h1>

      <form onSubmit={handleSubmit} className="ask-form">
        <div className="form-group">
          <label>{t("qa.questionTitle")}</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("qa.titlePlaceholder")}
            required
          />
        </div>

        <div className="form-group">
          <label>{t("qa.questionContent")}</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t("qa.contentPlaceholder")}
            rows="8"
            required
          />
        </div>

        <div className="form-group">
          <label>{t("qa.selectTags")}</label>
          <div className="tag-selector">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={
                  selectedTags.includes(tag) ? "tag-selected" : "tag-option"
                }
                onClick={() => handleTagToggle(tag)}
              >
                {t(`qa.tags.${tag}`)}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-submit">
          {t("qa.submitQuestion")}
        </button>
      </form>
    </div>
  );
};

export default AskQuestionPage;
