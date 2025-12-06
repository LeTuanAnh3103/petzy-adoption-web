// src/components/AdoptionPage.jsx
import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import DetailBanner from "./DetailBanner";
import ScrollAnimation from "./ScrollAnimation"; // 1. Import ScrollAnimation
import AnimatedPage from "../components/AnimatedPage";

const AdoptionPage = ({ allPets }) => {
  const [activeSpecies, setActiveSpecies] = useState("Dog");

  const groupedPets = useMemo(() => {
    if (!allPets || allPets.length === 0) return [];
    const filteredBySpecies = allPets.filter((pet) => {
      const speciesMatch =
        pet.species?.toLowerCase() === activeSpecies.toLowerCase();
      const statusMatch =
        pet.status?.toLowerCase() === "available for adoption" ||
        pet.status?.toLowerCase() === "approved";

      return speciesMatch && statusMatch;
    });
    const groups = {};
    filteredBySpecies.forEach((pet) => {
      const breedKey = pet.breed || "Unknown Breed";
      if (!groups[breedKey]) {
        groups[breedKey] = {
          name: breedKey,
          count: 0,
          image: pet.image_url,
        };
      }
      groups[breedKey].count++;
    });
    return Object.values(groups);
  }, [allPets, activeSpecies]);

  const bannerBreadcrumbs = [{ name: "Home", link: "/" }, { name: "Adopt" }];

  return (
    <>
      <DetailBanner title="Adopt a Friend" breadcrumbs={bannerBreadcrumbs} />

      {/* 2. Bọc toàn bộ section nội dung trong ScrollAnimation */}
      <AnimatedPage>
        <section className="adoption-page">
          <div className="filter-buttons">
            <button
              onClick={() => setActiveSpecies("Dog")}
              className={`filter-btn ${
                activeSpecies === "Dog" ? "active" : ""
              }`}
            >
              Dogs
            </button>
            <button
              onClick={() => setActiveSpecies("Cat")}
              className={`filter-btn ${
                activeSpecies === "Cat" ? "active" : ""
              }`}
            >
              Cats
            </button>
          </div>

          <div className="breed-grid">
            {groupedPets.length > 0 ? (
              groupedPets.map((group) => (
                <Link
                  to={`/adopt/${activeSpecies.toLowerCase()}s/${encodeURIComponent(
                    group.name
                  )}`}
                  key={group.name}
                  className="breed-card-link"
                >
                  <div className="breed-card">
                    <img
                      src={group.image}
                      alt={group.name}
                      className="breed-card-image"
                    />
                    <h3 className="breed-card-name">{group.name}</h3>
                    <p className="breed-card-count">{group.count}</p>
                  </div>
                </Link>
              ))
            ) : (
              <p style={{ textAlign: "center", gridColumn: "1 / -1" }}>
                Không tìm thấy thú cưng nào phù hợp.
              </p>
            )}
          </div>
        </section>
      </AnimatedPage>
    </>
  );
};

export default AdoptionPage;
