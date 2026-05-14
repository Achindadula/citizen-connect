import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CitizenDashboard from './pages/CitizenDashboard';
import OfficerDashboard from './pages/OfficerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AnnouncementsPage from './pages/AnnouncementsPage';
import IssueDetailsPage from './pages/IssueDetailsPage';
import UsersManagementPage from './pages/UsersManagementPage';
import EditProfilePage from './pages/EditProfilePage';
import AuthorityDashboard from './pages/AuthorityDashboard';
import AuthoritiesPage from './pages/AuthoritiesPage';
import ReportsPage from './pages/ReportsPage';
import bgImage from './assets/bg.jpg';

const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const authedBg: React.CSSProperties = {
    backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.55), rgba(30, 27, 75, 0.45)), url(${bgImage})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
  };

  return (
    <div
      className={isAuthenticated ? 'min-h-screen' : 'min-h-screen bg-gray-50'}
      style={isAuthenticated ? authedBg : undefined}
    >
      {children}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <AppShell>
          <Navbar />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/issues/:id" element={<IssueDetailsPage />} />
            
            <Route
              path="/profile/edit"
              element={
                <ProtectedRoute allowedRoles={['Citizen', 'Officer', 'Admin', 'Authority']}>
                  <EditProfilePage />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/citizen/dashboard"
              element={
                <ProtectedRoute allowedRoles={['Citizen']}>
                  <CitizenDashboard />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/officer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['Officer']}>
                  <OfficerDashboard />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <UsersManagementPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/authorities"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AuthoritiesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/authority/dashboard"
              element={
                <ProtectedRoute allowedRoles={['Authority']}>
                  <AuthorityDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
          <ToastContainer position="top-right" autoClose={3000} />
        </AppShell>
      </AuthProvider>
    </Router>
  );
};

export default App;
