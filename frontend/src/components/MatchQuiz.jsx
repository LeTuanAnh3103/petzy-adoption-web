// frontend/src/components/MatchQuiz.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const MatchQuiz = () => {
  const { t } = useTranslation();
  const [preferences, setPreferences] = useState({
    species: "Dog",
    energyLevel: "Medium",
    size: "Medium",
    goodWith: [],
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPreferences((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;
    setPreferences((prev) => {
      const currentGoodWith = prev.goodWith;
      if (checked) {
        return { ...prev, goodWith: [...currentGoodWith, value] };
      } else {
        return {
          ...prev,
          goodWith: currentGoodWith.filter((item) => item !== value),
        };
      }
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Chuyển đến trang kết quả và gửi đi sở thích của người dùng qua state
    navigate("/match-results", { state: { preferences } });
  };

  return (
    <section className="quiz-section">
      <h2>{t("matchQuiz.title")}</h2>
      <p>{t("matchQuiz.subtitle")}</p>
      <form onSubmit={handleSubmit} className="quiz-form">
        <div className="quiz-group">
          <label>{t("matchQuiz.speciesQuestion")}</label>
          <select
            name="species"
            value={preferences.species}
            onChange={handleChange}
          >
            <option value="Dog">{t("matchQuiz.dog")}</option>
            <option value="Cat">{t("matchQuiz.cat")}</option>
          </select>
        </div>

        <div className="quiz-group">
          <label>{t("matchQuiz.energyQuestion")}</label>
          <select
            name="energyLevel"
            value={preferences.energyLevel}
            onChange={handleChange}
          >
            <option value="Low">{t("matchQuiz.energyLow")}</option>
            <option value="Medium">{t("matchQuiz.energyMedium")}</option>
            <option value="High">{t("matchQuiz.energyHigh")}</option>
          </select>
        </div>

        <div className="quiz-group">
          <label>{t("matchQuiz.sizeQuestion")}</label>
          <select name="size" value={preferences.size} onChange={handleChange}>
            <option value="Small">{t("matchQuiz.sizeSmall")}</option>
            <option value="Medium">{t("matchQuiz.sizeMedium")}</option>
            <option value="Large">{t("matchQuiz.sizeLarge")}</option>
          </select>
        </div>

        <div className="quiz-group">
          <label>{t("matchQuiz.goodWithQuestion")}</label>
          <div className="checkbox-group">
            <label>
              <input
                type="checkbox"
                value="Kids"
                onChange={handleCheckboxChange}
              />{" "}
              {t("matchQuiz.kids")}
            </label>
            <label>
              <input
                type="checkbox"
                value="Dogs"
                onChange={handleCheckboxChange}
              />{" "}
              {t("matchQuiz.otherDogs")}
            </label>
            <label>
              <input
                type="checkbox"
                value="Cats"
                onChange={handleCheckboxChange}
              />{" "}
              {t("matchQuiz.otherCats")}
            </label>
          </div>
        </div>

        <button type="submit" className="quiz-submit-btn">
          {t("matchQuiz.submit")}
        </button>
      </form>
    </section>
  );
};

export default MatchQuiz;
