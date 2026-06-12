/**
 * =============================================================================
 * Main Entry Point - React Application Bootstrap
 * =============================================================================
 * 
 * Purpose:
 *   This file is the JavaScript entry point for the National Election Portal.
 *   It initializes the React 18 application using the createRoot API and wraps
 *   the entire application in BrowserRouter for client-side routing support.
 * 
 * Architecture:
 *   index.html → main.jsx → App.jsx → (Routes → Pages)
 * 
 * Key Responsibilities:
 *   1. Import global styles (index.css)
 *   2. Create the React root using React 18's createRoot API
 *   3. Wrap the App component with BrowserRouter for routing
 *   4. Render the application into the DOM
 * 
 * React 18 Features Used:
 *   - createRoot: New concurrent rendering API (replaces ReactDOM.render)
 *   - StrictMode: Enables additional development warnings and checks
 * 
 * =============================================================================
 */

// React core library
import React from 'react';

// React DOM client - provides createRoot for React 18's concurrent features
import ReactDOM from 'react-dom/client';

// BrowserRouter - enables client-side routing using the HTML5 History API
// This allows navigation between pages without full page reloads
import { BrowserRouter } from 'react-router-dom';

// Root application component - contains all routes and layout
import App from './App';

// Global stylesheet - design system variables, resets, and base styles
import './index.css';

/**
 * Get the root DOM element where the React application will be mounted.
 * This element is defined in index.html as <div id="root"></div>.
 */
const rootElement = document.getElementById('root');

/**
 * Create the React 18 root using the concurrent rendering API.
 * createRoot enables features like:
 *   - Automatic batching of state updates
 *   - Concurrent rendering capabilities
 *   - Improved performance through selective hydration
 */
const root = ReactDOM.createRoot(rootElement);

/**
 * Render the application.
 * 
 * Component Hierarchy:
 *   React.StrictMode
 *     └── BrowserRouter (provides routing context)
 *           └── App (main application with routes and layout)
 * 
 * StrictMode Benefits (development only):
 *   - Identifies unsafe lifecycle methods
 *   - Warns about legacy string refs
 *   - Detects unexpected side effects
 *   - Ensures reusable state
 */
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
