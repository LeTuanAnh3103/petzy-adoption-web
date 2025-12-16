// src/App.jsx
import React, { useState, useEffect, useContext } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { AuthContext } from "./context/AuthContext";

// Import các component và trang
import Header from "./components/Header";
import PetDetailPage from "./components/PetDetailPage";
import AdoptionPage from "./components/AdoptionPage";
import BreedDetailPage from "./components/BreedDetailPage";
import DonatePage from "./components/DonatePage";
import Login from "./components/Auth/Login";
import AdminLogin from "./components/Auth/AdminLogin";
import Register from "./components/Auth/Register";
import VerifyEmail from "./components/Auth/VerifyEmail";
import PublicRoute from "./components/PublicRoute";
import AuthCallback from "./components/Auth/AuthCallback";
import ForgotPassword from "./components/Auth/ForgotPassword";
import ResetPassword from "./components/Auth/ResetPassword";
import SplashScreen from "./components/SplashScreen";
import HomePage from "./components/HomePage";
import MatchQuiz from "./components/MatchQuiz";
import MatchResultsPage from "./pages/MatchResultsPage";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminPetApproval from "./pages/AdminPetApproval";
import AdminDashboard from "./pages/AdminDashboard";
import UserManagementPage from "./pages/UserManagementPage";
import AdminPetManagement from "./pages/AdminPetManagement";
import CreatePetPost from "./components/CreatePetPost";
import AdminFeedback from "./pages/AdminFeedback";
import ProfilePage from "./pages/ProfilePage";
import ChatPage from "./pages/ChatPage";
import CareGuidesPage from "./pages/CareGuidesPage";
import CareGuideDetailPage from "./pages/CareGuideDetailPage";
import AdminCareGuides from "./pages/AdminCareGuides";
import CommunityQAPage from "./pages/CommunityQAPage";
import QuestionDetailPage from "./pages/QuestionDetailPage";
import AskQuestionPage from "./pages/AskQuestionPage";
import AdminQAModeration from "./pages/AdminQAModeration";
import AdminReports from "./pages/AdminReports";
import AdminProfile from "./pages/AdminProfile";
import PetServicesPage from "./components/PetServicesPage";
import "./App.css";
function App() {
  const [pets, setPets] = useState([]);
  const [loadingPets, setLoadingPets] = useState(true);
  const { loading: loadingAuth } = useContext(AuthContext);

  // State và logic cho Splash Screen không thay đổi
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isSplashScreenVisible, setIsSplashScreenVisible] = useState(true);

  useEffect(() => {
    // ... logic fetchPets không thay đổi ...
    const fetchPets = async () => {
      try {
        await new Promise((resolve) => setTimeout(resolve, 500));
        const response = await fetch("http://localhost:3000/api/pets");
        const data = await response.json();
        setPets(data);
      } catch (error) {
        console.error("Failed to fetch pets:", error);
      } finally {
        setLoadingPets(false);
      }
    };
    fetchPets();
  }, []);

  useEffect(() => {
    // ... logic quản lý Splash Screen không thay đổi ...
    if (!loadingAuth && !loadingPets) {
      setIsFadingOut(true);
      const timer = setTimeout(() => setIsSplashScreenVisible(false), 500);
      return () => clearTimeout(timer);
    }
  }, [loadingAuth, loadingPets]);

  const handleDelete = async (petId) => {
    if (
      window.confirm(
        t("admin.confirmDelete", {
          defaultValue: "Bạn có chắc chắn muốn xóa thú cưng này?",
        })
      )
    ) {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          `http://localhost:3000/api/admin/pets/${petId}`,
          {
            method: "DELETE",
            headers: { "x-auth-token": token },
          }
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.msg || "Failed to delete");

        // Cập nhật UI ngay lập tức
        setAllPets((prevPets) => prevPets.filter((pet) => pet._id !== petId));
      } catch (err) {
        setError(err.message);
      }
    }
  };

  return (
    <Router>
      <AppContent
        pets={pets}
        isSplashScreenVisible={isSplashScreenVisible}
        isFadingOut={isFadingOut}
      />
    </Router>
  );
}

function AppContent({ pets, isSplashScreenVisible, isFadingOut }) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <>
      {isSplashScreenVisible && <SplashScreen isFadingOut={isFadingOut} />}

      {!isSplashScreenVisible && (
        <div className="App">
          {!isAdminRoute && <Header />}
          <main>
            <Routes>
              {/* 2. SỬA LẠI ROUTE TRANG CHỦ */}
              <Route path="/" element={<HomePage allPets={pets} />} />
              {/* Các route còn lại không thay đổi */}
              <Route path="/adopt" element={<AdoptionPage allPets={pets} />} />
              <Route
                path="/adopt/breed/:breedName"
                element={<BreedDetailPage allPets={pets} />}
              />
              <Route
                path="/adopt/:species/:breedName"
                element={<BreedDetailPage allPets={pets} />}
              />
              <Route
                path="/pet/:petId"
                element={<PetDetailPage allPets={pets} />}
              />
              <Route path="/donate" element={<DonatePage />} />
              <Route path="/care-guides" element={<CareGuidesPage />} />
              <Route
                path="/care-guides/:id"
                element={<CareGuideDetailPage />}
              />
              <Route path="/qa" element={<CommunityQAPage />} />
              <Route path="/qa/:id" element={<QuestionDetailPage />} />
              <Route
                path="/qa/ask"
                element={
                  <ProtectedRoute>
                    <AskQuestionPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/auth/callback" element={<AuthCallback />} />
              <Route path="/match-me" element={<MatchQuiz />} />
              <Route
                path="/match-results"
                element={<MatchResultsPage allPets={pets} />}
              />
              {/* Public Routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />
              <Route
                path="/admin/login"
                element={
                  <PublicRoute>
                    <AdminLogin />
                  </PublicRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicRoute>
                    <Register />
                  </PublicRoute>
                }
              />
              <Route
                path="/verify-email"
                element={
                  <PublicRoute>
                    <VerifyEmail />
                  </PublicRoute>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <PublicRoute>
                    <ForgotPassword />
                  </PublicRoute>
                }
              />
              <Route
                path="/reset-password/:token"
                element={
                  <PublicRoute>
                    <ResetPassword />
                  </PublicRoute>
                }
              />
              <Route
                path="/create-post"
                element={
                  <ProtectedRoute>
                    <CreatePetPost />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard" // Route chính của dashboard
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <UserManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/pending-pets" // Route duyệt pet
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminPetApproval />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/all-pets"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminPetManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/care-guides"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminCareGuides />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/qa-moderation"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminQAModeration />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminReports />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/profile"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminProfile />
                  </ProtectedRoute>
                }
              />
              {/* Non-admin edit route for user editing their own posts */}
              <Route
                path="/edit-pet/:petId"
                element={
                  <ProtectedRoute>
                    <CreatePetPost />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/edit-pet/:petId"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <CreatePetPost />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/feedback"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminFeedback />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/chat"
                element={
                  <ProtectedRoute>
                    <ChatPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/services" element={<PetServicesPage />} />
            </Routes>
          </main>
        </div>
      )}
    </>
  );
}

export default App;
