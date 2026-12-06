import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ToastProvider } from './hooks/useToast';
import ToastContainer from './components/ToastContainer';
import LoadingSpinner from './components/LoadingSpinner';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OpportunitiesPage from './pages/OpportunitiesPage';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentRecommendations from './pages/student/StudentRecommendations';
import StudentApplications from './pages/student/StudentApplications';
import StudentPortfolio from './pages/student/StudentPortfolio';
import StudentProfile from './pages/student/StudentProfile';

import EmployerDashboard from './pages/employer/EmployerDashboard';
import EmployerOpportunities from './pages/employer/EmployerOpportunities';
import EmployerApplications from './pages/employer/EmployerApplications';
import EmployerProfile from './pages/employer/EmployerProfile';

function ProtectedRoute({ allowedRole, children }) {
  const { loading, isAuthenticated, role } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading FirstGig AI..." />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRole && role !== allowedRole) {
    return (
      <Navigate
        to={role === 'employer' ? '/employer/dashboard' : '/student/dashboard'}
        replace
      />
    );
  }
  return children;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/opportunities" element={<OpportunitiesPage />} />

            {/* Student Routes */}
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute allowedRole="student">
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/recommendations"
              element={
                <ProtectedRoute allowedRole="student">
                  <StudentRecommendations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/applications"
              element={
                <ProtectedRoute allowedRole="student">
                  <StudentApplications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/portfolio"
              element={
                <ProtectedRoute allowedRole="student">
                  <StudentPortfolio />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/profile"
              element={
                <ProtectedRoute allowedRole="student">
                  <StudentProfile />
                </ProtectedRoute>
              }
            />

            {/* Employer Routes */}
            <Route
              path="/employer/dashboard"
              element={
                <ProtectedRoute allowedRole="employer">
                  <EmployerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/opportunities"
              element={
                <ProtectedRoute allowedRole="employer">
                  <EmployerOpportunities />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/applications"
              element={
                <ProtectedRoute allowedRole="employer">
                  <EmployerApplications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/profile"
              element={
                <ProtectedRoute allowedRole="employer">
                  <EmployerProfile />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
