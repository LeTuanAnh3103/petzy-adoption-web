import { apiUrl } from "../config/api";
// frontend/src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import AdminNav from "../components/AdminNav";
import AdminHeader from "../components/AdminHeader";
import { Link } from "react-router-dom";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

// Đăng ký các thành phần của Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(apiUrl("/admin/stats"), {
          headers: { "x-auth-token": token },
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.msg || "Failed to fetch stats");
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Hàm chuẩn bị dữ liệu cho biểu đồ
  const prepareChartData = () => {
    if (!data || !data.chartData) return { labels: [], datasets: [] };

    // Tạo một mảng 30 ngày qua (từ hôm nay lùi 29 ngày)
    const labels = [...Array(30)].map((_, i) => {
      const d = new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000);
      return d.toISOString().split("T")[0]; // Format 'YYYY-MM-DD'
    });

    // Chuyển dữ liệu từ API (chỉ có ngày có data) sang Map để tra cứu nhanh
    const chartMap = new Map(
      data.chartData.map((item) => [item._id, item.count])
    );

    // Tạo mảng data_count tương ứng 30 ngày, ngày nào không có data thì = 0
    const counts = labels.map((label) => chartMap.get(label) || 0);

    return {
      labels,
      datasets: [
        {
          label: t("admin.newUsers"),
          data: counts,
          borderColor: "#8a7463",
          backgroundColor: "rgba(138, 116, 99, 0.2)",
          fill: true,
          tension: 0.1, // Bo tròn đường
        },
      ],
    };
  };

  if (loading) {
    return (
      <div className="admin-loading-overlay">
        <div className="admin-loading-spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  if (error) return <p className="error-message">{error}</p>;
  if (!data) return null;

  const { stats, recentPendingPets } = data;

  return (
    <>
      <AdminHeader />
      <div className="admin-layout">
        <AdminNav />
        <div className="admin-content">
          <h2>{t("admin.dashboard", { defaultValue: "Tổng quan" })}</h2>

          {/* 1. Thống Kê Nhanh */}
          <div className="stats-grid">
            <Link to="/admin/users" className="stat-card-link">
              <div className="stat-card">
                <h3>{t("admin.totalUsers", { defaultValue: "Tổng User" })}</h3>
                <p>{stats.totalUsers}</p>
              </div>
            </Link>
            <Link to="/admin/all-pets" className="stat-card-link">
              <div className="stat-card">
                <h3>
                  {t("admin.totalPets", { defaultValue: "Tổng Thú cưng" })}
                </h3>
                <p>{stats.totalPets}</p>
              </div>
            </Link>
            <Link to="/admin/pending-pets" className="stat-card-link">
              <div className="stat-card pending">
                <h3>{t("admin.pendingPets", { defaultValue: "Chờ duyệt" })}</h3>
                <p>{stats.pendingPetsCount}</p>
              </div>
            </Link>
            <div className="stat-card adopted">
              <h3>
                {t("admin.adoptedPets", { defaultValue: "Đã nhận nuôi" })}
              </h3>
              <p>{stats.adoptedPetsCount}</p>
            </div>
          </div>

          {/* 2. Biểu Đồ */}
          <div className="chart-container">
            <h3>
              {t("admin.newUserChart", { defaultValue: "User mới (30 ngày)" })}
            </h3>
            <Line data={prepareChartData()} />
          </div>

          {/* 3. Hoạt Động Gần Đây */}
          <div className="recent-activity">
            <h3>
              {t("admin.recentPending", {
                defaultValue: "Các tin chờ duyệt gần đây",
              })}
            </h3>

            {/* === SỬA LỖI GIAO DIỆN === */}
            {recentPendingPets.length > 0 ? (
              <ul className="recent-activity-list">
                {" "}
                {/* Thêm class cho ul */}
                {recentPendingPets.map((pet) => (
                  <li key={pet._id}>
                    {/* === SỬA LỖI LOGIC === */}
                    {/* Link đến trang DUYỆT (list), không phải trang EDIT */}
                    <Link to="/admin/pending-pets">
                      <span className="pet-name">{pet.name}</span>
                      <span className="pet-details">
                        ({pet.species}) -{" "}
                        {t("admin.by", { defaultValue: "by" })}{" "}
                        {pet.postedBy?.name || "..."}
                      </span>
                    </Link>

                    {/* Nút xem nhanh (tùy chọn) */}
                    <Link
                      to={`/pet/${pet._id}`}
                      target="_blank"
                      className="view-link"
                    >
                      Xem (Public)
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                {t("admin.noPending", {
                  defaultValue: "Không có tin nào chờ duyệt.",
                })}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
