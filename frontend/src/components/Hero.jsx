// src/components/Hero.jsx
import React from "react";
import { useTranslation } from "react-i18next";
import heroImage from "../assets/pets-cuddling.png";

const Hero = () => {
  const { t } = useTranslation();

  return (
    <section className="hero">
      <div className="hero__content">
        <h1 className="hero__title">
          Because Every <span className="text-brown">Paw</span>{" "}
          <span className="text-red">Matters</span>
        </h1>
        <img
          src={heroImage}
          // Cũng nên dịch cả alt text
          alt={t("homePage.heroImageAlt", {
            defaultValue: "Cat and Dog Cuddling",
          })}
          className="hero__image"
        />
      </div>
    </section>
  );
};

export default Hero;
