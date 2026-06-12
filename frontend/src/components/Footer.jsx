/**
 * =============================================================================
 * Footer Component - Government Portal Footer
 * =============================================================================
 * 
 * Purpose:
 *   Renders the bottom footer section of the National Election Portal.
 *   Contains copyright information, blockchain technology attribution,
 *   and navigation links (About, Contact, Terms, Privacy).
 * 
 * Design:
 *   - Navy dark background matching the government branding
 *   - White text for readability on dark background
 *   - Centered layout with navigation links
 *   - Consistent with official government portal aesthetics
 * 
 * =============================================================================
 */

import React from 'react';

/**
 * Footer Component
 * 
 * Displays the site-wide footer with copyright, technology attribution,
 * and useful navigation links. This component appears on every page.
 * 
 * @returns {JSX.Element} The footer component
 */
const Footer = () => {
  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        <div className="footer-content">
          {/* ── Copyright Notice ───────────────────────────────────────────── */}
          <p className="footer-text">
            © 2024 National Election Portal. All Rights Reserved.
          </p>

          {/* ── Technology Attribution ─────────────────────────────────────── */}
          <p className="footer-subtitle">
            🔗 Powered by Blockchain Technology
          </p>

          {/* ── Horizontal Divider ────────────────────────────────────────── */}
          <hr className="footer-divider" />

          {/* ── Footer Navigation Links ───────────────────────────────────── */}
          {/* 
            These are placeholder links (#) that would link to actual pages
            in a production deployment. They provide the standard government
            portal navigation expected by users.
          */}
          <div className="footer-links">
            <a href="#" className="footer-link" aria-label="About the National Election Portal">
              About
            </a>
            <a href="#" className="footer-link" aria-label="Contact election commission">
              Contact
            </a>
            <a href="#" className="footer-link" aria-label="Terms of Service">
              Terms of Service
            </a>
            <a href="#" className="footer-link" aria-label="Privacy Policy">
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
