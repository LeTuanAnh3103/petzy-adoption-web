import { apiUrl, assetUrl } from "../config/api";
// frontend/src/pages/CareGuidesPage.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation, Trans } from "react-i18next";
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
      label: t("careGuides.nutrition"),
    },
    {
      value: "health",
      label: t("careGuides.health"),
    },
    {
      value: "grooming",
      label: t("careGuides.grooming"),
    },
    {
      value: "training",
      label: t("careGuides.training"),
    },
    {
      value: "behavior",
      label: t("careGuides.behavior"),
    },
    {
      value: "general",
      label: t("careGuides.general"),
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
      const response = await fetch(apiUrl("/care-guides"));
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
    { name: t("header.home"), link: "/" },
    { name: t("careGuides.title") },
  ];

  const getImageUrl = (url) => {
    if (!url) return "/path/to/default-guide.jpg";
    return url.startsWith("http") ? url : assetUrl(url);
  };

  return (
    <>
      <DetailBanner
        title={t("careGuides.title")}
        breadcrumbs={bannerBreadcrumbs}
      />

      <ScrollAnimation>
        <section className="care-guides-section">
          <div className="care-guides-container">
            <div className="care-guides-intro">
              <h2>
                {/* Dùng Trans để hiểu thẻ <br /> */}
                <Trans i18nKey="careGuides.subtitle">
                  Everything You Need <br /> to Know About Pet Care
                </Trans>
              </h2>
              <p>
                {t("careGuides.description")}
              </p>
            </div>

            <div className="care-guides-filters">
              <div className="filter-group">
                <label>
                  {t("careGuides.filterSpecies")}
                </label>
                <select
                  value={filters.species}
                  onChange={(e) =>
                    handleFilterChange("species", e.target.value)
                  }
                >
                  <option value="">
                    {t("careGuides.allSpecies")}
                  </option>
                  <option value="Dog">
                    {t("createPet.dog")}
                  </option>
                  <option value="Cat">
                    {t("createPet.cat")}
                  </option>
                  <option value="Other">
                    {t("createPet.other")}
                  </option>
                </select>
              </div>

              <div className="filter-group">
                <label>
                  {t("careGuides.filterCategory")}
                </label>
                <select
                  value={filters.category}
                  onChange={(e) =>
                    handleFilterChange("category", e.target.value)
                  }
                >
                  <option value="">
                    {t("careGuides.allCategories")}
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
                {t("careGuides.noGuides")}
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
                          {t("careGuides.views")}
                        </span>
                        <span className="guide-read-more">
                          {t("careGuides.readMore")}{" "}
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
