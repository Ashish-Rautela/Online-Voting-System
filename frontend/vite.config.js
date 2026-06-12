/**
 * =============================================================================
 * Vite Configuration File
 * =============================================================================
 * 
 * Purpose:
 *   Configures the Vite build tool for the National Election Portal frontend.
 *   Sets up the React plugin for JSX support and configures a development
 *   proxy to forward API requests to the Spring Boot backend server.
 * 
 * Key Configuration:
 *   - React plugin: Enables fast refresh and JSX transformation
 *   - Server proxy: Forwards /api requests to http://localhost:8080
 *     This avoids CORS issues during development by making the browser
 *     think API calls are same-origin.
 * 
 * =============================================================================
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({

  /* ── Plugins ────────────────────────────────────────────────────────────── */
  // The React plugin provides:
  //   - Fast Refresh (hot module replacement for React components)
  //   - Automatic JSX runtime (no need to import React in every file)
  //   - Optimized build output for production
  plugins: [react()],

  /* ── Development Server Configuration ───────────────────────────────────── */
  server: {
    // Port for the Vite dev server
    port: 5173,

    // Proxy configuration for API requests
    // All requests starting with /api will be forwarded to the Spring Boot backend
    proxy: {
      '/api': {
        // Target: Spring Boot backend running on port 8080
        target: 'http://localhost:8080',

        // changeOrigin: true modifies the Host header to match the target
        // This is necessary for virtual-hosted backends
        changeOrigin: true,

        // secure: false allows proxying to non-HTTPS backends
        // In production, the backend should use HTTPS
        secure: false,
      },
    },
  },
});
