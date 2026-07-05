import { apiUrl, assetUrl } from "../config/api";
// frontend/src/pages/CareGuideDetailPage.jsx
import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DetailBanner from "../components/DetailBanner";
import { Printer, User, Eye, Calendar, Lightbulb } from "lucide-react";

const CareGuideDetailPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkedItems, setCheckedItems] = useState({});
  const hasFetched = useRef(false);

  useEffect(() => {
    // Prevent double fetch in React Strict Mode
    if (hasFetched.current) return;
    hasFetched.current = true;

    fetchGuide();
  }, [id]);

  const fetchGuide = async () => {
    try {
      const response = await fetch(
        apiUrl(`/care-guides/${id}`)
      );
      const data = await response.json();
      setGuide(data);
    } catch (err) {
      console.error("Failed to fetch care guide:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChecklistToggle = (index) => {
    setCheckedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  const getImageUrl = (url) => {
    if (!url) return "/path/to/default-guide.jpg";
    return url.startsWith("http") ? url : assetUrl(url);
  };

  if (loading) {
    return <div className="loading-container">Loading guide...</div>;
  }

  if (!guide) {
    return <div className="error-container">Guide not found.</div>;
  }

  const bannerBreadcrumbs = [
    { name: t("header.home", { defaultValue: "Home" }), link: "/" },
    {
      name: t("careGuides.title", { defaultValue: "Care Guides" }),
      link: "/care-guides",
    },
    { name: guide.title },
  ];

  return (
    <>
      <DetailBanner title={guide.title} breadcrumbs={bannerBreadcrumbs} />

      <section className="care-guide-detail">
        <div className="care-guide-detail-container">
          {/* Print Button - Hidden when printing */}
          <div className="guide-actions no-print">
            <button onClick={handlePrint} className="btn-print">
              <Printer size={16} />{" "}
              {t("careGuides.print", { defaultValue: "Print Guide" })}
            </button>
            <Link to="/care-guides" className="btn-back">
              ←{" "}
              {t("careGuides.backToGuides", { defaultValue: "Back to Guides" })}
            </Link>
          </div>

          {/* Guide Header */}
          <div className="guide-header">
            <div className="guide-header-info">
              <div className="guide-meta-tags">
                <span className="tag species-tag">{guide.species}</span>
                {guide.breed && (
                  <span className="tag breed-tag">{guide.breed}</span>
                )}
                <span className="tag category-tag">{guide.category}</span>
              </div>
              <h1>{guide.title}</h1>
              <p className="guide-description">{guide.description}</p>
              <div className="guide-stats">
                {guide.author && (
                  <span className="guide-author">
                    <User size={16} /> {guide.author.name}
                  </span>
                )}
                <span className="guide-views">
                  <Eye size={16} /> {guide.views}{" "}
                  {t("careGuides.views", { defaultValue: "views" })}
                </span>
                <span className="guide-date">
                  <Calendar size={16} />{" "}
                  {new Date(guide.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            {guide.imageUrl && (
              <div className="guide-header-image">
                <img src={getImageUrl(guide.imageUrl)} alt={guide.title} />
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="guide-main-content">
            <div className="guide-content-section">
              <h2>
                {t("careGuides.mainContent", { defaultValue: "Guide Content" })}
              </h2>
              <div
                className="guide-content-text"
                dangerouslySetInnerHTML={{
                  __html: guide.content.replace(/\n/g, "<br/>"),
                }}
              />
            </div>

            {/* Quick Tips */}
            {guide.tips && guide.tips.length > 0 && (
              <div className="guide-tips-section">
                <h2>
                  {t("careGuides.quickTips", { defaultValue: "Quick Tips" })}
                </h2>
                <ul className="tips-list">
                  {guide.tips.map((tip, index) => (
                    <li key={index}>
                      <Lightbulb size={16} />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Checklist */}
            {guide.checklist && guide.checklist.length > 0 && (
              <div className="guide-checklist-section">
                <h2>
                  {t("careGuides.checklist", {
                    defaultValue: "Care Checklist",
                  })}
                </h2>
                <p className="checklist-intro">
                  {t("careGuides.checklistIntro", {
                    defaultValue:
                      "Use this checklist to ensure you're providing the best care:",
                  })}
                </p>

                <div className="checklist-categories">
                  {["daily", "weekly", "monthly", "initial"].map((category) => {
                    const categoryItems = guide.checklist.filter(
                      (item) => item.category === category
                    );
                    if (categoryItems.length === 0) return null;

                    return (
                      <div key={category} className="checklist-category">
                        <h3>
                          {t(`careGuides.${category}`, {
                            defaultValue:
                              category.charAt(0).toUpperCase() +
                              category.slice(1),
                          })}
                        </h3>
                        <ul className="checklist">
                          {categoryItems.map((item, index) => {
                            const uniqueKey = `${category}-${index}`;
                            return (
                              <li
                                key={uniqueKey}
                                className={
                                  checkedItems[uniqueKey] ? "checked" : ""
                                }
                              >
                                <label>
                                  <input
                                    type="checkbox"
                                    checked={checkedItems[uniqueKey] || false}
                                    onChange={() =>
                                      handleChecklistToggle(uniqueKey)
                                    }
                                  />
                                  <span>{item.text}</span>
                                </label>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Print Footer */}
          <div className="guide-print-footer print-only">
            <p>
              Printed from Petzy Care Guides • {new Date().toLocaleDateString()}
            </p>
            <p>Visit us at: http://localhost:5173/care-guides</p>
          </div>
        </div>
      </section>
    </>
  );
};

export default CareGuideDetailPage;
