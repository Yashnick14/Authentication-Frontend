import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Auth Pages
import Login from "./pages/auth/LoginPage";
import Register from "./pages/auth/RegisterPage";
import ForgotPassword from "./pages/auth/ForgotPasswordPage";
import ResetPassword from "./pages/auth/ResetPasswordPage";
import VerifyOtpPage from "./pages/auth/OTPVerificationPage";

// Zustand Auth Store
import { useAuthStore } from "./store/auth/Auth.js";

// ------------------ Protected Route ------------------
const ProtectedRoute = ({ children }) => {
  const { token } = useAuthStore();

  if (!token) return <Navigate to="/login" replace />;
  return children;
};

// ------------------ App Component ------------------
function App() {
  // const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-grow">
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<VerifyOtpPage />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Protected Route (example placeholder) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <div className="p-8 text-center text-2xl font-bold">
                  Dashboard - Protected
                </div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      <Toaster position="top-center" reverseOrder={false} />
    </div>
  );
}

export default App;
