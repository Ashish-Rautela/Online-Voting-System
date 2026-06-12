/**
 * =============================================================================
 * Navbar Component - Government Portal Navigation Bar
 * =============================================================================
 * 
 * Purpose:
 *   Renders the fixed-top navigation bar for the National Election Portal.
 *   Displays the government branding/logo on the left and navigation links
 *   on the right. Links change based on authentication status and user role.
 * 
 * Branding:
 *   - Government building emoji (🏛️) as the portal emblem
 *   - "National Election Portal" as the main title
 *   - "Government of India" as the subtitle
 * 
 * Navigation Logic:
 *   - Home link: Always visible
 *   - Dashboard link: Shows "Admin Dashboard" or "Voter Dashboard" based on role
 *   - Auth links: Login/Register when not authenticated, Logout when authenticated
 * 
 * Dependencies:
 *   - react-router-dom: Link for navigation, useNavigate for programmatic redirect
 *   - AuthContext: useAuth hook for authentication state
 * 
 * =============================================================================
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../App.css';

/**
 * Navbar Component
 * 
 * Renders the government-style navigation bar that persists across all pages.
 * The navbar is fixed to the top of the viewport with a navy blue background.
 * 
 * @returns {JSX.Element} The navigation bar component
 */
const Navbar = () => {
  // Access authentication state and methods from AuthContext
  const { isAuthenticated, isAdmin, logout, user } = useAuth();

  // useNavigate hook for programmatic navigation after logout
  const navigate = useNavigate();

  /**
   * Handle user logout.
   * Clears authentication state and redirects to the home page.
   */
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      {/* ── Brand Section (Left Side) ─────────────────────────────────────── */}
      <Link to="/" className="navbar-brand" aria-label="National Election Portal Home">
        {/* Government emblem icon */}
        <span className="navbar-brand-icon" role="img" aria-label="Government Building">
          🏛️
        </span>

        {/* Brand text - portal name and government subtitle */}
        <div className="navbar-brand-text">
          <span className="navbar-brand-title">National Election Portal</span>
          <span className="navbar-subtitle">Government of India</span>
        </div>
      </Link>

      {/* ── Navigation Links (Right Side) ─────────────────────────────────── */}
      <div className="navbar-links">
        {/* Home link - always visible */}
        <Link to="/" className="navbar-link">
          Home
        </Link>

        {/* ── Authenticated User Links ────────────────────────────────────── */}
        {isAuthenticated && (
          <>
            {/* Dashboard link - route depends on user role */}
            {isAdmin ? (
              /* Admin users see "Admin Dashboard" linking to admin panel */
              <Link to="/admin/dashboard" className="navbar-link">
                Admin Dashboard
              </Link>
            ) : (
              /* Regular voters see "Voter Dashboard" linking to voter panel */
              <Link to="/voter/dashboard" className="navbar-link">
                Voter Dashboard
              </Link>
            )}

            {/* Divider between nav links and auth section */}
            <div className="navbar-divider" aria-hidden="true"></div>

            {/* User greeting (shows first name) */}
            <span className="navbar-link" style={{ opacity: 0.8, cursor: 'default' }}>
              👤 {user?.name?.split(' ')[0] || 'User'}
            </span>

            {/* Logout button */}
            <button
              className="navbar-logout-btn"
              onClick={handleLogout}
              aria-label="Sign out of your account"
            >
              Logout
            </button>
          </>
        )}

        {/* ── Unauthenticated User Links ──────────────────────────────────── */}
        {!isAuthenticated && (
          <div className="navbar-auth">
            {/* Login link */}
            <Link to="/login" className="navbar-link">
              Login
            </Link>

            {/* Register link */}
            <Link to="/register" className="navbar-link">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
