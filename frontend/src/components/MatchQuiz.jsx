// frontend/src/components/MatchQuiz.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const MatchQuiz = () => {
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
      <h2>Find Your Perfect Match</h2>
      <p>Answer a few questions to help us find the best friend for you.</p>
      <form onSubmit={handleSubmit} className="quiz-form">
        <div className="quiz-group">
          <label>I'm looking for a:</label>
          <select
            name="species"
            value={preferences.species}
            onChange={handleChange}
          >
            <option value="Dog">Dog</option>
            <option value="Cat">Cat</option>
          </select>
        </div>

        <div className="quiz-group">
          <label>What's your preferred energy level?</label>
          <select
            name="energyLevel"
            value={preferences.energyLevel}
            onChange={handleChange}
          >
            <option value="Low">Low - Calm and Cuddly</option>
            <option value="Medium">Medium - Playful but Relaxed</option>
            <option value="High">High - Ready for Adventure!</option>
          </select>
        </div>

        <div className="quiz-group">
          <label>What pet size fits your home?</label>
          <select name="size" value={preferences.size} onChange={handleChange}>
            <option value="Small">Small</option>
            <option value="Medium">Medium</option>
            <option value="Large">Large</option>
          </select>
        </div>

        <div className="quiz-group">
          <label>My new friend should be good with:</label>
          <div className="checkbox-group">
            <label>
              <input
                type="checkbox"
                value="Kids"
                onChange={handleCheckboxChange}
              />{" "}
              Kids
            </label>
            <label>
              <input
                type="checkbox"
                value="Dogs"
                onChange={handleCheckboxChange}
              />{" "}
              Other Dogs
            </label>
            <label>
              <input
                type="checkbox"
                value="Cats"
                onChange={handleCheckboxChange}
              />{" "}
              Other Cats
            </label>
          </div>
        </div>

        <button type="submit" className="quiz-submit-btn">
          Find My Match!
        </button>
      </form>
    </section>
  );
};

export default MatchQuiz;
