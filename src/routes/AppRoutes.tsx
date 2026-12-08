import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Loader } from '../components/Loader';
import { Navbar } from '../components/Navbar';
import { ToastViewport } from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { ComponentsPreviewPage } from '../pages/ComponentsPreviewPage';
import { EventDetailPage } from '../pages/EventDetailPage';
import { EventsPage } from '../pages/EventsPage';
import { LoginPage } from '../pages/LoginPage';
import { MyEnrollmentsPage } from '../pages/MyEnrollmentsPage';
import { ProfilePage } from '../pages/ProfilePage';
import { RegisterPage } from '../pages/RegisterPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminEventFormPage } from '../pages/admin/AdminEventFormPage';
import { AdminEventParticipantsPage } from '../pages/admin/AdminEventParticipantsPage';
import { AdminEventsPage } from '../pages/admin/AdminEventsPage';
import { AdminStudentDetailPage } from '../pages/admin/AdminStudentDetailPage';
import { AdminStudentsPage } from '../pages/admin/AdminStudentsPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Loader variant="detail" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Loader variant="detail" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role !== 'admin') {
    return <Navigate to="/events" replace />;
  }

  return <>{children}</>;
}

export function AppRoutes() {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Navigate to="/events" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route
            path="/my-enrollments"
            element={
              <ProtectedRoute>
                <MyEnrollmentsPage />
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
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/events"
            element={
              <AdminRoute>
                <AdminEventsPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/events/new"
            element={
              <AdminRoute>
                <AdminEventFormPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/events/:id/edit"
            element={
              <AdminRoute>
                <AdminEventFormPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/events/:id/participants"
            element={
              <AdminRoute>
                <AdminEventParticipantsPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <AdminRoute>
                <AdminStudentsPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/students/:id"
            element={
              <AdminRoute>
                <AdminStudentDetailPage />
              </AdminRoute>
            }
          />

          <Route path="/_components" element={<ComponentsPreviewPage />} />
          <Route path="*" element={<Navigate to="/events" replace />} />
        </Routes>
      </main>
      <Footer />
      <ToastViewport />
    </div>
  );
}
