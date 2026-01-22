// src/components/PetList.jsx
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import PetCard from "./PetCard";
import Pagination from "./Pagination";

const PetList = ({ allPets }) => {
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const [petsPerPage] = useState(8);

  const indexOfLastPet = currentPage * petsPerPage;
  const indexOfFirstPet = indexOfLastPet - petsPerPage;
  const currentPets = allPets.slice(indexOfFirstPet, indexOfLastPet);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <section className="pet-list-section-modern">
      <h2 className="section-title-modern">
        {t("homePage.petsLookingForHome", {
          defaultValue: "Thú cưng đang tìm chủ.",
        })}
      </h2>
      <div className="pet-grid-modern">
        {currentPets.map((pet) => (
          <PetCard key={pet._id} pet={pet} />
        ))}
      </div>
      <Pagination
        petsPerPage={petsPerPage}
        totalPets={allPets.length}
        paginate={paginate}
        currentPage={currentPage}
      />
    </section>
  );
};

export default PetList;
