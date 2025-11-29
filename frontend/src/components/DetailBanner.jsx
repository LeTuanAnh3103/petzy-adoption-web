// src/components/DetailBanner.jsx
import React from "react";
import { Link } from "react-router-dom";

const DetailBanner = ({
  pet,
  title: staticTitle,
  breadcrumbs: staticBreadcrumbs,
}) => {
  // Ưu tiên sử dụng title tĩnh nếu được cung cấp, nếu không thì tự tạo từ 'pet'
  const title =
    staticTitle ||
    (pet ? `${pet.species}s ready for adoption` : "Pet ready for adoption");

  return (
    <section className="detail-banner">
      <div className="banner-content">
        {/* Hiển thị đúng title truyền vào (Donate, Adoption, v.v.) thay vì cố định */}
        <h1>{title}</h1>
        <div className="breadcrumbs">
          {/* Nếu breadcrumbs tĩnh được cung cấp, hãy render chúng */}
          {staticBreadcrumbs ? (
            staticBreadcrumbs.map((crumb, index) => (
              <React.Fragment key={index}>
                {crumb.link ? (
                  <Link to={crumb.link}>{crumb.name}</Link>
                ) : (
                  <span>{crumb.name}</span>
                )}
                {index < staticBreadcrumbs.length - 1 && " / "}
              </React.Fragment>
            ))
          ) : (
            /* Nếu không, dùng logic cũ cho trang chi tiết thú cưng */
            <>
              <Link to="/">Home</Link>
              {" / "}
              <Link to="/adopt">Adopt</Link>
              {" / "}
              <span>
                {pet ? `${pet.species}s ready for adoption` : "Details"}
              </span>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default DetailBanner;
