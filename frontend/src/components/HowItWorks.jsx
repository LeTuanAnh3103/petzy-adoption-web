// src/components/HowItWorks.jsx
import React from "react";
import { useTranslation } from "react-i18next"; // 1. Import hook

const HowItWorks = () => {
  const { t } = useTranslation(); // 2. Lấy hàm t()

  return (
    <section className="how-it-works">
      <h2 className="section-title">
        {t("homePage.howItWorks", { defaultValue: "How It Works" })}
      </h2>

      {/* Container chính - Giả sử CSS của bạn xử lý layout hàng ngang và đường kẻ */}
      <div className="steps-container">
        {/* Step 1 - Sử dụng cấu trúc JSX gốc của bạn */}
        <div className="step">
          <div className="step__circle">1</div>
          <h3 className="step__title">
            {t("homePage.step1", { defaultValue: "Discover" })}
          </h3>
          <p className="step__description">
            {t("homePage.step1Desc", {
              defaultValue:
                "Browse through lovely pets waiting for a home. Let your heart guide you to the one that feels right.",
            })}
          </p>
        </div>

        {/* Step 2 - Sử dụng cấu trúc JSX gốc của bạn */}
        <div className="step">
          <div className="step__circle">2</div>
          <h3 className="step__title">
            {t("homePage.step2", { defaultValue: "Connect" })}
          </h3>
          <p className="step__description">
            {t("homePage.step2Desc", {
              defaultValue:
                "Learn their story, understand their needs, and see if you’re the perfect match for each other.",
            })}
          </p>
        </div>

        {/* Step 3 - Sử dụng cấu trúc JSX gốc của bạn */}
        <div className="step">
          <div className="step__circle">3</div>
          <h3 className="step__title">
            {t("homePage.step3", { defaultValue: "Adopt & Love" })}
          </h3>
          <p className="step__description">
            {t("homePage.step3Desc", {
              defaultValue:
                "Bring your new friend home and start a beautiful journey filled with care, joy, and companionship.",
            })}
          </p>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
