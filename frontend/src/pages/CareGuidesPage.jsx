// frontend/src/pages/CareGuidesPage.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DetailBanner from "../components/DetailBanner";
import ScrollAnimation from "../components/ScrollAnimation";
import { Eye } from "lucide-react";

const CareGuidesPage = () => {
  const { t } = useTranslation();
  const [guides, setGuides] = useState([]);
  const [filteredGuides, setFilteredGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    species: "",
    category: "",
  });

  const categories = [
    {
      value: "nutrition",
      label: t("careGuides.nutrition", { defaultValue: "Nutrition" }),
    },
    {
      value: "health",
      label: t("careGuides.health", { defaultValue: "Health" }),
    },
    {
      value: "grooming",
      label: t("careGuides.grooming", { defaultValue: "Grooming" }),
    },
    {
      value: "training",
      label: t("careGuides.training", { defaultValue: "Training" }),
    },
    {
      value: "behavior",
      label: t("careGuides.behavior", { defaultValue: "Behavior" }),
    },
    {
      value: "general",
      label: t("careGuides.general", { defaultValue: "General Care" }),
    },
  ];

  useEffect(() => {
    fetchGuides();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, guides]);

  const fetchGuides = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/care-guides");
      const data = await response.json();
      setGuides(data);
      setFilteredGuides(data);
    } catch (err) {
      console.error("Failed to fetch care guides:", err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...guides];

    if (filters.species) {
      filtered = filtered.filter((guide) => guide.species === filters.species);
    }

    if (filters.category) {
      filtered = filtered.filter(
        (guide) => guide.category === filters.category
      );
    }

    setFilteredGuides(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const bannerBreadcrumbs = [
    { name: t("header.home", { defaultValue: "Home" }), link: "/" },
    { name: t("careGuides.title", { defaultValue: "Care Guides" }) },
  ];

  const getImageUrl = (url) => {
    if (!url) return "/path/to/default-guide.jpg";
    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
  };

  if (loading) {
    return <div className="loading-container">Loading care guides...</div>;
  }

  return (
    <>
      <DetailBanner
        title={t("careGuides.title", { defaultValue: "Care Guides" })}
        breadcrumbs={bannerBreadcrumbs}
      />

      <ScrollAnimation>
        <section className="care-guides-section">
          <div className="care-guides-container">
            <div className="care-guides-intro">
              <h2>
                {t("careGuides.subtitle", {
                  defaultValue: "Everything You Need to Know About Pet Care",
                })}
              </h2>
              <p>
                {t("careGuides.description", {
                  defaultValue:
                    "Browse our comprehensive guides to learn about nutrition, health, grooming, training, and more.",
                })}
              </p>
            </div>

            <div className="care-guides-filters">
              <div className="filter-group">
                <label>
                  {t("careGuides.filterSpecies", { defaultValue: "Species:" })}
                </label>
                <select
                  value={filters.species}
                  onChange={(e) =>
                    handleFilterChange("species", e.target.value)
                  }
                >
                  <option value="">
                    {t("careGuides.allSpecies", {
                      defaultValue: "All Species",
                    })}
                  </option>
                  <option value="Dog">
                    {t("createPet.dog", { defaultValue: "Dog" })}
                  </option>
                  <option value="Cat">
                    {t("createPet.cat", { defaultValue: "Cat" })}
                  </option>
                  <option value="Other">
                    {t("createPet.other", { defaultValue: "Other" })}
                  </option>
                </select>
              </div>

              <div className="filter-group">
                <label>
                  {t("careGuides.filterCategory", {
                    defaultValue: "Category:",
                  })}
                </label>
                <select
                  value={filters.category}
                  onChange={(e) =>
                    handleFilterChange("category", e.target.value)
                  }
                >
                  <option value="">
                    {t("careGuides.allCategories", {
                      defaultValue: "All Categories",
                    })}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredGuides.length === 0 ? (
              <p className="no-guides">
                {t("careGuides.noGuides", {
                  defaultValue: "No guides found matching your filters.",
                })}
              </p>
            ) : (
              <div className="care-guides-grid">
                {filteredGuides.map((guide) => (
                  <Link
                    to={`/care-guides/${guide._id}`}
                    key={guide._id}
                    className="care-guide-card"
                  >
                    <div className="guide-card-image">
                      <img
                        src={getImageUrl(guide.imageUrl)}
                        alt={guide.title}
                      />
                      <span className="guide-category-badge">
                        {guide.category}
                      </span>
                    </div>
                    <div className="guide-card-content">
                      <div className="guide-meta">
                        <span className="guide-species">{guide.species}</span>
                        {guide.breed && (
                          <span className="guide-breed">• {guide.breed}</span>
                        )}
                      </div>
                      <h3>{guide.title}</h3>
                      <p>{guide.description}</p>
                      <div className="guide-card-footer">
                        <span className="guide-views">
                          <Eye size={16} /> {guide.views}{" "}
                          {t("careGuides.views", { defaultValue: "views" })}
                        </span>
                        <span className="guide-read-more">
                          {t("careGuides.readMore", {
                            defaultValue: "Read More",
                          })}{" "}
                          →
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </ScrollAnimation>
    </>
  );
};

export default CareGuidesPage;
