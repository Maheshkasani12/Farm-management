import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth Pages
import LoginPage        from './pages/auth/LoginPage';
import SignupPage       from './pages/auth/SignupPage';
import ForgotPassword   from './pages/auth/ForgotPassword';

// Main Pages
import Dashboard        from './pages/dashboard/Dashboard';
import AnimalsPage      from './pages/animals/AnimalsPage';
import AnimalDetail     from './pages/animals/AnimalDetail';
import DataDisplay      from './pages/animals/DataDisplay';
import AIPrediction     from './pages/ai/AIPrediction';
import AIResult         from './pages/ai/AIResult';
import PrecautionsPage  from './pages/ai/PrecautionsPage';
import PreventionPage   from './pages/ai/PreventionPage';
import ProfilePage      from './pages/profile/ProfilePage';
import AboutPage        from './pages/AboutPage';
import ContactPage      from './pages/ContactPage';

import Layout           from './components/layout/Layout';
import LoadingSpinner   from './components/common/LoadingSpinner';
import Chatbot          from './components/chatbot/Chatbot';

// ─── Protected Route wrapper ──────────────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// ─── Public Route (redirect if logged in) ────────────────────────────────────
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/login"           element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/signup"          element={<PublicRoute><SignupPage /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

        {/* Protected Routes with Layout */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"              element={<Dashboard />} />
          <Route path="animals"                element={<AnimalsPage />} />
          <Route path="animals/:id"            element={<AnimalDetail />} />
          <Route path="animals/:id/data"       element={<DataDisplay />} />
          <Route path="ai/predict"             element={<AIPrediction />} />
          <Route path="ai/result/:animalId"    element={<AIResult />} />
          <Route path="ai/precautions"         element={<PrecautionsPage />} />
          <Route path="prevention"             element={<PreventionPage />} />
          <Route path="profile"                element={<ProfilePage />} />
          <Route path="about"                  element={<AboutPage />} />
          <Route path="contact"                element={<ContactPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>

      {/* Global floating chatbot (only when logged in) */}
      {user && <Chatbot />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { background: '#1e3a2f', color: '#fff', borderRadius: '10px' },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
