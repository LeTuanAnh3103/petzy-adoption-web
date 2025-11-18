// src/components/PetList.jsx
import React, { useState } from "react";
import PetCard from "./PetCard";
import Pagination from "./Pagination"; // Sẽ tạo ở bước 3

const PetList = ({ allPets }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [petsPerPage] = useState(9); // Số lượng pet hiển thị trên mỗi trang (ví dụ: 9)

  // Logic để tính toán pet cho trang hiện tại
  const indexOfLastPet = currentPage * petsPerPage;
  const indexOfFirstPet = indexOfLastPet - petsPerPage;
  const currentPets = allPets.slice(indexOfFirstPet, indexOfLastPet);

  // Hàm để thay đổi trang
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <section className="pet-list-section">
      <h2 className="section-title">Waiting Adoption</h2>
      <div className="pet-detail-grid">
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
