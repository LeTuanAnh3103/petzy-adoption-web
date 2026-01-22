// frontend/src/components/AdminNav.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  PawPrint,
  Users,
  CheckSquare,
  Inbox,
  BookOpen,
  MessageSquare,
  AlertTriangle,
  Heart,
} from "lucide-react";

const AdminNav = () => {
  const { t } = useTranslation();
  return (
    <nav className="admin-nav">
      <div className="admin-nav-links">
        <NavLink to="/admin/dashboard" end className="admin-nav-item">
          <span className="nav-icon">
            <LayoutDashboard size={20} />
          </span>
          <span className="nav-text">
            {t("admin.dashboard", { defaultValue: "Tổng quan" })}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/all-pets" className="admin-nav-item">
          <span className="nav-icon">
            <PawPrint size={20} />
          </span>
          <span className="nav-text">
            {t("admin.manageAllPets", { defaultValue: "Quản lý Thú cưng" })}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/users" className="admin-nav-item">
          <span className="nav-icon">
            <Users size={20} />
          </span>
          <span className="nav-text">
            {t("admin.manageUsers", { defaultValue: "Quản lý Người Dùng" })}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>
        <NavLink to="/admin/pending-pets" className="admin-nav-item">
          <span className="nav-icon">
            <CheckSquare size={20} />
          </span>
          <span className="nav-text">
            {t("admin.approvePets", { defaultValue: "Duyệt Thú Cưng" })}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/feedback" className="admin-nav-item">
          <span className="nav-icon">
            <Inbox size={20} />
          </span>
          <span className="nav-text">
            {t("admin.feedback", { defaultValue: "Hòm thư Góp ý" })}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/care-guides" className="admin-nav-item">
          <span className="nav-icon">
            <BookOpen size={20} />
          </span>
          <span className="nav-text">
            {t("admin.careGuides", { defaultValue: "Quản lý Care Guides" })}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/qa-moderation" className="admin-nav-item">
          <span className="nav-icon">
            <MessageSquare size={20} />
          </span>
          <span className="nav-text">
            {t("admin.qaModeration", { defaultValue: "Duyệt Q&A" })}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/reports" className="admin-nav-item">
          <span className="nav-icon">
            <AlertTriangle size={20} />
          </span>
          <span className="nav-text">
            {t("admin.reports", { defaultValue: "Báo cáo Vi phạm" })}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/adoption-requests" className="admin-nav-item">
          <span className="nav-icon">
            <Heart size={20} />
          </span>
          <span className="nav-text">
            {t("admin.adoptionRequests", {
              defaultValue: "Quản lý Yêu cầu Nhận nuôi",
            })}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>
      </div>
    </nav>
  );
};

export default AdminNav;
