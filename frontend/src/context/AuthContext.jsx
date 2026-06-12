/**
 * AuthContext.jsx
 * ===============
 * This file defines the React Authentication Context for the National Election Portal.
 * It provides a centralized way to manage user authentication state across the entire
 * application, including login, logout, token persistence via localStorage, and
 * role-based access helpers (e.g., isAdmin).
 *
 * The context exposes:
 *   - user: The currently authenticated user object (or null)
 *   - token: The JWT authentication token (or null)
 *   - login: Function to log in a user and persist credentials
 *   - logout: Function to log out a user and clear credentials
 *   - isAuthenticated: Boolean indicating if a user is currently logged in
 *   - isAdmin: Boolean indicating if the logged-in user has the ADMIN role
 *   - loading: Boolean indicating if the auth state is still being initialized
 */

// ─── React Imports ───────────────────────────────────────────────────────────
// We import the core React library and the hooks we need:
//   - createContext: to create the authentication context object
//   - useState: to manage local component state (user, token, loading)
//   - useEffect: to run side effects on component mount (read from localStorage)
//   - useContext: to consume the context in child components via a custom hook
import React, { createContext, useState, useEffect, useContext } from 'react';

// ─── Create the Authentication Context ───────────────────────────────────────
// createContext() creates a Context object. When React renders a component that
// subscribes to this Context (via useContext), it will read the current context
// value from the closest matching Provider above it in the tree.
// We initialize it with `undefined` so that our custom hook can detect if it's
// used outside of a Provider.
const AuthContext = createContext(undefined);

// ─── AuthProvider Component ──────────────────────────────────────────────────
// This component wraps the application (or a portion of it) and provides the
// authentication state and helper functions to all descendant components.
// Any component within <AuthProvider> can access auth state via the useAuth() hook.
const AuthProvider = ({ children }) => {

  // ── State Declarations ───────────────────────────────────────────────────
  // `user` holds the currently authenticated user object. It is null when no
  // user is logged in. The user object typically contains fields like:
  //   { id, username, email, role, ... }
  const [user, setUser] = useState(null);

  // `token` holds the JWT (JSON Web Token) used for authenticating API requests.
  // It is null when no user is logged in. This token is sent in the
  // Authorization header of HTTP requests to the backend.
  const [token, setToken] = useState(null);

  // `loading` indicates whether the authentication state is still being
  // initialized from localStorage. This prevents the app from briefly
  // rendering an unauthenticated state before localStorage is read.
  // It starts as `true` and is set to `false` once initialization completes.
  const [loading, setLoading] = useState(true);

  // ── Initialization Effect (Runs Once on Mount) ───────────────────────────
  // This useEffect hook runs once when the AuthProvider component mounts.
  // Its purpose is to restore the authentication state from localStorage,
  // so that users remain logged in across page refreshes and browser sessions.
  useEffect(() => {
    try {
      // Attempt to read the stored token from localStorage.
      // localStorage.getItem returns null if the key does not exist.
      const storedToken = localStorage.getItem('token');

      // Attempt to read the stored user JSON string from localStorage.
      const storedUser = localStorage.getItem('user');

      // If a token exists in localStorage, we consider the user as
      // potentially authenticated and restore the state.
      if (storedToken) {
        // Set the token state to the value retrieved from localStorage.
        setToken(storedToken);

        // If a user JSON string also exists, parse it back into an object.
        // JSON.parse converts the stringified user object back to a JS object.
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      }
    } catch (error) {
      // If there's any error reading from localStorage (e.g., corrupted data,
      // JSON parse failure), we log the error and ensure a clean state.
      console.error('Error reading auth state from localStorage:', error);

      // Clear any potentially corrupted data from localStorage.
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } finally {
      // Regardless of success or failure, set loading to false to indicate
      // that the initialization process is complete.
      setLoading(false);
    }
  }, []); // Empty dependency array ensures this effect runs only once on mount.

  // ── Login Function ───────────────────────────────────────────────────────
  // This function is called when a user successfully authenticates.
  // It receives an authResponse object containing the token and user data
  // from the backend API (e.g., { token: "jwt...", user: { id, name, role } }).
  //
  // Steps:
  //   1. Persist the token to localStorage for session persistence.
  //   2. Persist the user object (as a JSON string) to localStorage.
  //   3. Update the React state so the UI re-renders with the authenticated state.
  const login = (authResponse) => {
    // Destructure the token and user from the authentication response.
    const { token: newToken, user: newUser } = authResponse;

    // Store the JWT token in localStorage under the key 'token'.
    // This allows the token to survive page refreshes.
    localStorage.setItem('token', newToken);

    // Store the user object as a JSON string in localStorage under the key 'user'.
    // We must stringify it because localStorage only supports string values.
    localStorage.setItem('user', JSON.stringify(newUser));

    // Update the React state to trigger a re-render across the app.
    // All components consuming this context will now see the new user and token.
    setToken(newToken);
    setUser(newUser);
  };

  // ── Logout Function ──────────────────────────────────────────────────────
  // This function is called when the user wants to log out.
  // It clears both the localStorage entries and the React state,
  // effectively ending the user's session.
  const logout = () => {
    // Remove the token from localStorage so it won't be restored on next visit.
    localStorage.removeItem('token');

    // Remove the user data from localStorage.
    localStorage.removeItem('user');

    // Reset the React state to unauthenticated defaults.
    // Setting user and token to null will cause isAuthenticated to become false,
    // which will trigger appropriate UI changes (e.g., redirect to login page).
    setUser(null);
    setToken(null);
  };

  // ── Computed Values ──────────────────────────────────────────────────────
  // These are derived from the current state and recalculated on every render.

  // `isAuthenticated` is true only when BOTH a token and a user object exist.
  // This double-check ensures we don't consider a user authenticated if either
  // piece of data is missing (e.g., token exists but user data is corrupted).
  const isAuthenticated = !!token && !!user;

  // `isAdmin` checks if the currently logged-in user has the 'ADMIN' role.
  // The optional chaining operator (?.) safely handles the case where user is null,
  // returning undefined instead of throwing an error.
  // This is useful for conditionally rendering admin-only features in the UI.
  const isAdmin = user?.role === 'ADMIN';

  // ── Context Value ────────────────────────────────────────────────────────
  // This object contains all the values and functions that will be accessible
  // to any component that consumes this context via useAuth().
  const value = {
    user,             // The current user object (or null)
    token,            // The current JWT token (or null)
    login,            // Function to log in and persist auth state
    logout,           // Function to log out and clear auth state
    isAuthenticated,  // Boolean: is the user currently authenticated?
    isAdmin,          // Boolean: does the user have the ADMIN role?
    loading,          // Boolean: is the auth state still initializing?
  };

  // ── Render ───────────────────────────────────────────────────────────────
  // While the authentication state is being loaded from localStorage,
  // we render a simple loading indicator. This prevents child components
  // from rendering in an unauthenticated state before we've had a chance
  // to check localStorage for existing credentials.
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '1.2rem',
        color: '#6b7280',
      }}>
        Loading authentication...
      </div>
    );
  }

  // Once loading is complete, render the AuthContext.Provider with the
  // computed value object. All descendant components wrapped by this
  // Provider can access the auth state via the useAuth() custom hook.
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// ─── useAuth Custom Hook ─────────────────────────────────────────────────────
// This custom hook provides a convenient way for components to access the
// authentication context. It also includes an error check to ensure that
// the hook is only used within a component tree that is wrapped by AuthProvider.
//
// Usage in any child component:
//   const { user, token, login, logout, isAuthenticated, isAdmin } = useAuth();
const useAuth = () => {
  // useContext retrieves the current value of AuthContext from the nearest
  // AuthContext.Provider ancestor in the component tree.
  const context = useContext(AuthContext);

  // If context is undefined, it means this hook is being called outside of
  // an AuthProvider. We throw a descriptive error to help developers debug
  // this common mistake.
  if (context === undefined) {
    throw new Error(
      'useAuth must be used within an AuthProvider. ' +
      'Wrap your component tree with <AuthProvider> to fix this error.'
    );
  }

  // Return the context value so the consuming component can destructure
  // the auth state and functions it needs.
  return context;
};

// ─── Exports ─────────────────────────────────────────────────────────────────
// We export three things:
//   1. AuthProvider - The context provider component (wrap your app with this)
//   2. useAuth - The custom hook for consuming auth state (use in child components)
//   3. AuthContext - The raw context object (rarely needed directly, but available)
export { AuthProvider, useAuth, AuthContext };
