/**
 * =============================================================================
 * ProtectedRoute Component - Route Access Control
 * =============================================================================
 * 
 * Purpose:
 *   A wrapper component that protects routes by checking authentication status.
 *   Redirects unauthenticated users to the login page and non-admin users
 *   away from admin-only routes.
 * 
 * Usage:
 *   <ProtectedRoute>
 *     <VoterDashboard />          // Requires any authenticated user
 *   </ProtectedRoute>
 * 
 *   <ProtectedRoute adminOnly>
 *     <AdminDashboard />          // Requires authenticated admin user
 *   </ProtectedRoute>
 * 
 * Redirect Logic:
 *   1. Not authenticated → Redirect to /login
 *   2. Authenticated but not admin (on adminOnly route) → Redirect to /
 *   3. Authenticated (and admin if required) → Render children
 * 
 * Dependencies:
 *   - react-router-dom: Navigate component for declarative redirects
 *   - AuthContext: useAuth hook for authentication state checks
 * 
 * =============================================================================
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute Component
 * 
 * Guards routes by enforcing authentication and optional role requirements.
 * Uses the AuthContext to check the current user's authentication status
 * and role before rendering the protected content.
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - The protected content to render
 * @param {boolean} [props.adminOnly=false] - If true, only admin users can access
 * @returns {JSX.Element} Either the children or a Navigate redirect
 */
const ProtectedRoute = ({ children, adminOnly = false }) => {
  // Get authentication state from context
  const { isAuthenticated, isAdmin, loading } = useAuth();

  /**
   * Show loading state while authentication context initializes.
   * This prevents a flash of the login page while localStorage is being read.
   */
  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p className="page-loading-text">Verifying authentication...</p>
      </div>
    );
  }

  /**
   * Check 1: Is the user authenticated?
   * If not, redirect to the login page. The user needs to sign in first.
   */
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  /**
   * Check 2: Is admin access required but user is not an admin?
   * If the route requires admin privileges and the user doesn't have them,
   * redirect to the home page. This prevents regular voters from accessing
   * the admin dashboard.
   */
  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  /**
   * All checks passed - render the protected content.
   * The user is authenticated and has the required role (if adminOnly).
   */
  return children;
};

export default ProtectedRoute;
