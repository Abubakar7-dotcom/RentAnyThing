import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AuthPage } from '../pages/AuthPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import MyRentalsPage from '../pages/MyRentalsPage';
import MyRequestsPage from '../pages/MyRequestsPage';
import AdminDashboard from '../pages/AdminDashboard';
import { ProtectedRoute, AdminRoute } from '../components/ProtectedRoute';

/**
 * Wrapper component to extract listingId from URL params
 */
const ProductDetailPageWrapper: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <ProductDetailPage listingId={id || ''} />;
};

/**
 * Not Found Page
 */
const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">404</h1>
      <p className="text-gray-600 mb-4">Page not found</p>
      <a href="/" className="text-blue-600 hover:underline">
        Go Home
      </a>
    </div>
  </div>
);

/**
 * Router component
 * Sets up all routes for the application
 */
export const Router: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/auth" element={<AuthPage />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/listings/:id"
          element={
            <ProtectedRoute>
              <ProductDetailPageWrapper />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-rentals"
          element={
            <ProtectedRoute>
              <MyRentalsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-requests"
          element={
            <ProtectedRoute>
              <MyRequestsPage />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        {/* Default and 404 Routes */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};
