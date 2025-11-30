// frontend/src/components/AdminNav.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

const AdminNav = () => {
  const { t } = useTranslation();
  return (
    <nav className="admin-nav">
      {/* Thêm "end" để nó không bị active khi ở trang con */}
      <NavLink to="/admin/dashboard" end>
        {t("admin.dashboard", { defaultValue: "Tổng quan" })}
      </NavLink>
      <NavLink to="/admin/all-pets">
        {t("admin.manageAllPets", { defaultValue: "Quản lý Thú cưng" })}
      </NavLink>
      <NavLink to="/admin/users">
        {t("admin.manageUsers", { defaultValue: "Quản lý Người Dùng" })}
      </NavLink>
      <NavLink to="/admin/pending-pets">
        {t("admin.approvePets", { defaultValue: "Duyệt Thú Cưng" })}
      </NavLink>
      <NavLink to="/admin/feedback">
        {" "}
        {/* <<< THÊM LINK NÀY */}
        {t("admin.feedback", { defaultValue: "Hòm thư Góp ý" })}
      </NavLink>
      <NavLink to="/admin/care-guides">
        {t("admin.careGuides", { defaultValue: "Quản lý Care Guides" })}
      </NavLink>
      <NavLink to="/admin/qa-moderation">
        {t("admin.qaModeration", { defaultValue: "Duyệt Q&A" })}
      </NavLink>
    </nav>
  );
};

export default AdminNav;
