// frontend/src/components/Pagination.jsx
import React from "react";
// import './Pagination.css'; // Bỏ import CSS ở đây vì bạn dùng App.css

const Pagination = ({ petsPerPage, totalPets, paginate, currentPage }) => {
  const pageNumbers = [];

  for (let i = 1; i <= Math.ceil(totalPets / petsPerPage); i++) {
    pageNumbers.push(i);
  }

  return (
    <nav>
      <ul className="pagination">
        {pageNumbers.map((number) => (
          <li key={number} className="page-item">
            {/* === SỬA LỖI TẠI ĐÂY === */}
            {/* Đổi thẻ <a> thành <button> */}
            <button
              onClick={() => paginate(number)}
              className={`page-link ${currentPage === number ? "active" : ""}`}
            >
              {/* Nếu là trang hiện tại thì dùng icon, nếu không thì dùng số */}
              {currentPage === number ? (
                <i className="fa-solid fa-paw"></i>
              ) : (
                number
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Pagination;
