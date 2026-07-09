import React from "react";
import { useTranslation, Trans } from "react-i18next";
import { Search, MessageCircle, Home } from "lucide-react";

const HowItWorks = () => {
  const { t } = useTranslation();

  const steps = [
    {
      id: 1,
      icon: <Search size={32} strokeWidth={2.5} />,
      title: t("homePage.searchPets"),
      desc: t("homePage.searchPetsDesc"),
    },
    {
      id: 2,
      icon: <MessageCircle size={32} strokeWidth={2.5} />,
      title: t("homePage.contactOwner"),
      desc: t("homePage.contactOwnerDesc"),
    },
    {
      id: 3,
      icon: <Home size={32} strokeWidth={2.5} />,
      title: t("homePage.welcomeHome"),
      desc: t("homePage.welcomeHomeDesc"),
    },
  ];

  return (
    <section className="how-it-works">
      <div className="container">
        {/* HEADER SECTION */}
        <div className="section-header">
          <h2 className="main-title">
            <Trans
              i18nKey="homePage.howItWorksTitle"
              defaults="Cách thức <1>Nhận nuôi</1>"
            >
              Cách thức <span className="highlight">Nhận nuôi</span>
            </Trans>
          </h2>
        </div>

        {/* STEPS SECTION */}
        <div className="steps-container">
          {/* Đường kẻ đứt nét nền */}
          <div className="dashed-line"></div>

          <div className="steps-row">
            {steps.map((step) => (
              <div key={step.id} className="step-item">
                <div className="icon-wrapper">
                  <div className="main-icon">{step.icon}</div>
                  {/* Số thứ tự nhỏ (Badge) */}
                  <div className="step-badge">{step.id}</div>
                </div>

                <h3 className="step-title">{step.title}</h3>
                <p className="step-desc">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
