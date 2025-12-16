import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import { ChevronLeft, Send, Tag, HelpCircle } from "lucide-react"; // Import Icon

const AskQuestionPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [loading, setLoading] = useState(false); // Thêm state loading

  const tags = ["health", "behavior", "training", "nutrition", "other"]; // Thêm nutrition cho đủ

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

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost:3000/api/qa",
        { title, content, tags: selectedTags },
        { headers: { "x-auth-token": token } }
      );
      // alert(t("qa.questionSubmitted")); -> Có thể thay bằng Toast notification sau này
      navigate("/qa");
    } catch (err) {
      console.error(err);
      alert(t("qa.errorSubmitting"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ask-page-wrapper">
      <div className="ask-container">
        {/* Header: Nút Back & Tiêu đề */}
        <div className="ask-header">
          <button onClick={() => navigate("/qa")} className="btn-back-link">
            <ChevronLeft size={20} />{" "}
            {t("qa.backToQuestions", { defaultValue: "Back to Community" })}
          </button>
        </div>

        <div className="ask-content-layout">
          {/* Cột Trái: Form */}
          <div className="ask-form-card">
            <h1 className="ask-title">
              {t("qa.askQuestion", { defaultValue: "Ask a Question" })}
            </h1>
            <p className="ask-subtitle">
              Receive advice from the Petzy community and expert veterinarians.
            </p>

            <form onSubmit={handleSubmit} className="ask-form">
              {/* Title Input */}
              <div className="form-group">
                <label>
                  {t("qa.questionTitle", { defaultValue: "Title" })}{" "}
                  <span className="required">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t("qa.titlePlaceholder", {
                    defaultValue: "e.g., My dog isn't eating...",
                  })}
                  required
                  className="modern-input"
                />
              </div>

              {/* Tags Selection */}
              <div className="form-group">
                <label>
                  <Tag size={16} />{" "}
                  {t("qa.selectTags", { defaultValue: "Tags" })}{" "}
                  <span className="required">*</span>
                </label>
                <div className="tags-container">
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={`tag-chip ${
                        selectedTags.includes(tag) ? "active" : ""
                      }`}
                      onClick={() => handleTagToggle(tag)}
                    >
                      {t(`qa.tags.${tag}`, { defaultValue: tag })}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content Textarea */}
              <div className="form-group">
                <label>
                  {t("qa.questionContent", { defaultValue: "Details" })}{" "}
                  <span className="required">*</span>
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={t("qa.contentPlaceholder", {
                    defaultValue: "Describe your problem in detail...",
                  })}
                  rows="8"
                  required
                  className="modern-textarea"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="btn-submit-question"
                disabled={loading}
              >
                {loading ? (
                  "Posting..."
                ) : (
                  <>
                    <Send size={18} />{" "}
                    {t("qa.submitQuestion", { defaultValue: "Post Question" })}
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Cột Phải: Tips (Trang trí cho đỡ trống) */}
          <div className="ask-sidebar">
            <div className="tips-card">
              <h3>
                <HelpCircle size={20} /> Tips for good questions
              </h3>
              <ul>
                <li>Be specific about your pet's symptoms.</li>
                <li>Include age, breed, and sex.</li>
                <li>Mention when the problem started.</li>
                <li>Add photos if necessary (Coming soon).</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AskQuestionPage;
