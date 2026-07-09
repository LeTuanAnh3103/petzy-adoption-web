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
            {t("admin.dashboard")}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/all-pets" className="admin-nav-item">
          <span className="nav-icon">
            <PawPrint size={20} />
          </span>
          <span className="nav-text">
            {t("admin.manageAllPets")}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/users" className="admin-nav-item">
          <span className="nav-icon">
            <Users size={20} />
          </span>
          <span className="nav-text">
            {t("admin.manageUsers")}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>
        <NavLink to="/admin/pending-pets" className="admin-nav-item">
          <span className="nav-icon">
            <CheckSquare size={20} />
          </span>
          <span className="nav-text">
            {t("admin.approvePets")}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/feedback" className="admin-nav-item">
          <span className="nav-icon">
            <Inbox size={20} />
          </span>
          <span className="nav-text">
            {t("admin.feedback")}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/care-guides" className="admin-nav-item">
          <span className="nav-icon">
            <BookOpen size={20} />
          </span>
          <span className="nav-text">
            {t("admin.careGuides")}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/qa-moderation" className="admin-nav-item">
          <span className="nav-icon">
            <MessageSquare size={20} />
          </span>
          <span className="nav-text">
            {t("admin.qaModeration")}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/reports" className="admin-nav-item">
          <span className="nav-icon">
            <AlertTriangle size={20} />
          </span>
          <span className="nav-text">
            {t("admin.reports")}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>

        <NavLink to="/admin/adoption-requests" className="admin-nav-item">
          <span className="nav-icon">
            <Heart size={20} />
          </span>
          <span className="nav-text">
            {t("admin.adoptionRequests")}
          </span>
          <span className="nav-arrow">›</span>
        </NavLink>
      </div>
    </nav>
  );
};

export default AdminNav;
