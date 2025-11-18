// frontend/src/pages/MatchResultsPage.jsx
import React, { useMemo } from "react";
import { useLocation, Link } from "react-router-dom";
import PetCard from "../components/PetCard";

const MatchResultsPage = ({ allPets }) => {
  const location = useLocation();
  const preferences = location.state?.preferences;

  const matchedPets = useMemo(() => {
    if (!preferences || !allPets) return [];

    const scoredPets = allPets
      .filter(
        (pet) =>
          pet.species === preferences.species &&
          pet.status === "Available for adoption"
      )
      .map((pet) => {
        let score = 0;
        const WEIGHTS = { energyLevel: 35, size: 20, goodWith: 45 };

        if (pet.energyLevel === preferences.energyLevel)
          score += WEIGHTS.energyLevel;
        if (pet.size === preferences.size) score += WEIGHTS.size;

        const petGoodWith = pet.goodWith || [];
        const userPrefsGoodWith = preferences.goodWith || [];

        if (userPrefsGoodWith.length === 0) {
          score += WEIGHTS.goodWith;
        } else {
          const matches = userPrefsGoodWith.filter((pref) =>
            petGoodWith.includes(pref)
          ).length;
          score += (matches / userPrefsGoodWith.length) * WEIGHTS.goodWith;
        }

        return { ...pet, matchScore: Math.round(score) };
      });

    return scoredPets.sort((a, b) => b.matchScore - a.matchScore);
  }, [allPets, preferences]);

  if (!preferences) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <h2>Oops!</h2>
        <p>Please complete the quiz first to find your match.</p>
        <Link
          to="/match-me"
          className="quiz-submit-btn"
          style={{ textDecoration: "none", display: "inline-block" }}
        >
          Take the Quiz
        </Link>
      </div>
    );
  }

  return (
    <section className="pet-list-section">
      <h2 className="section-title">Your Top Matches!</h2>
      <div className="pet-detail-grid">
        {matchedPets.map((pet) => (
          <div key={pet._id}>
            <div className="match-score">Match Score: {pet.matchScore}%</div>
            <PetCard pet={pet} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default MatchResultsPage;
