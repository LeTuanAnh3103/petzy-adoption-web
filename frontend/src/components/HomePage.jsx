// frontend/src/pages/HomePage.jsx
import React from "react";
import Hero from "../components/Hero";
import HowItWorks from "../components/HowItWorks";
import PetList from "../components/PetList";
// Chúng ta sẽ tạo component này ở bước sau
import ScrollAnimation from "../components/ScrollAnimation";

const HomePage = ({ allPets }) => {
  return (
    <div>
      <ScrollAnimation>
        <Hero />
      </ScrollAnimation>

      <ScrollAnimation>
        <HowItWorks />
      </ScrollAnimation>

      <ScrollAnimation>
        <PetList allPets={allPets} />
      </ScrollAnimation>
    </div>
  );
};

export default HomePage;
