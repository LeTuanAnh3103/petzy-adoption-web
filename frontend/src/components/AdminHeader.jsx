import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  Menu,
  Bell,
  Search,
  UserRound,
  LogOut,
  Lock,
  Edit3,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const AdminHeader = ({ onToggleSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const initials = user?.name ? user.name.trim().charAt(0).toUpperCase() : "A";
  const displayName = user?.name || "Admin";

  // Lấy tên trang hiện tại từ path
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === "/admin/dashboard") return "Dashboard";
    if (path === "/admin/users") return "Users";
    if (path === "/admin/all-pets") return "Pet Management";
    if (path === "/admin/pending-pets") return "Pet Approval";
    if (path === "/admin/feedback") return "Feedback";
    if (path === "/admin/care-guides") return "Care Guides";
    if (path === "/admin/qa-moderation") return "Q&A Moderation";
    if (path === "/admin/reports") return "Reports";
    if (path === "/admin/profile") return "Profile";
    return "Home";
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate("/admin/login");
  };

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button
          className="admin-icon-button"
          type="button"
          onClick={() => onToggleSidebar && onToggleSidebar()}
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>

        <div className="admin-breadcrumb">
          <span className="admin-breadcrumb-title">{getPageTitle()}</span>
          <div className="admin-breadcrumb-trail">
            <Link to="/admin/dashboard" className="admin-breadcrumb-link">
              Home
            </Link>
            <span className="admin-breadcrumb-separator">&gt;</span>
            <span className="admin-breadcrumb-current">{getPageTitle()}</span>
          </div>
        </div>

        <div className="admin-search">
          <Search size={18} />
          <input type="text" placeholder="Search" aria-label="Search" />
        </div>
      </div>

      <div className="admin-header-right" ref={dropdownRef}>
        <button
          className="admin-icon-button has-badge"
          type="button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="admin-badge-dot" />
        </button>
        <button
          className="admin-avatar"
          type="button"
          title={displayName}
          onClick={() => setOpen((v) => !v)}
        >
          <UserRound size={18} />
          <span className="admin-avatar-initials">{initials}</span>
        </button>

        {open && (
          <div className="admin-avatar-dropdown">
            <div className="admin-avatar-info">
              <div className="admin-avatar-name">{displayName}</div>
              <div className="admin-avatar-role">{user?.role || "admin"}</div>
            </div>
            <button
              type="button"
              className="admin-dropdown-item"
              onClick={() => {
                setOpen(false);
                navigate("/admin/profile");
              }}
            >
              <Edit3 size={16} />
              <span>Change name</span>
            </button>
            <button
              type="button"
              className="admin-dropdown-item"
              onClick={() => {
                setOpen(false);
                navigate("/admin/profile#password");
              }}
            >
              <Lock size={16} />
              <span>Change password</span>
            </button>
            <button
              type="button"
              className="admin-dropdown-item danger"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default AdminHeader;
