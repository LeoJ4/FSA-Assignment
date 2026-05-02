import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import SubmitComplaint from "./pages/SubmitComplaint";
import MyComplaints from "./pages/MyComplaints";
import AdminDashboard from "./pages/AdminDashboard";
import AdminStatsDashboard from "./pages/AdminStatsDashboard";
import ComplaintView from "./pages/ComplaintView";
import Profile from "./pages/Profile";

import "./App.css";

/* 🔐 Protect routes */
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/" replace />;
}

/* 🚫 Prevent logged-in users from seeing login/register */
function PublicRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? <Navigate to="/dashboard" replace /> : children;
}

/* 🧠 Dynamic Title Handler */
function TitleManager() {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    let role = user?.role === "admin" ? "Admin" : "User";

    let page = "";

    switch (location.pathname) {
      case "/":
        page = "Login";
        break;
      case "/register":
        page = "Register";
        break;
      case "/dashboard":
      case "/admin-dashboard":
        page = "Dashboard";
        break;
      case "/submit-complaint":
        page = "Submit Complaint";
        break;
      case "/my-complaints":
        page = "My Complaints";
        break;
      case "/admin":
        page = "Manage Complaints";
        break;
      case "/profile":
        page = "Profile";
        break;
      default:
        page = "AI";
    }

    // 🔥 FINAL TITLE FORMAT
    if (location.pathname === "/" || location.pathname === "/register") {
      document.title = `${page} | AI`;
    } else {
      document.title = `${role} | ${page} | AI`;
    }
  }, [location.pathname]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <TitleManager /> {/* 🔥 IMPORTANT */}

      <Routes>
        {/* Public routes */}
        <Route
          path="/"
          element={
            <PublicRoute>
              <Login />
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

        {/* User routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/submit-complaint"
          element={
            <ProtectedRoute>
              <SubmitComplaint />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-complaints"
          element={
            <ProtectedRoute>
              <MyComplaints />
            </ProtectedRoute>
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute>
              <AdminStatsDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Shared */}
        <Route
          path="/complaints/:id"
          element={
            <ProtectedRoute>
              <ComplaintView />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;