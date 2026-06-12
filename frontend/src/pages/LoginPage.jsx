import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as loginApi } from '../api/api';
import '../App.css';

/**
 * LoginPage Component
 * 
 * Voter and Admin login form. Styled to match the government portal aesthetic
 * by using the login-page and login-card CSS classes defined in App.css.
 */
const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await loginApi({ email, password });
      
      const authData = {
        token: response.data.token,
        user: {
          email: response.data.email,
          role: response.data.role,
          name: response.data.fullName,
          walletAddress: response.data.walletAddress,
          privateKey: response.data.privateKey
        }
      };

      login(authData);

      if (response.data.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/voter/dashboard');
      }
    } catch (err) {
      console.error('Login error:', err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Invalid email or password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <span className="login-header-icon" role="img" aria-label="Lock">🔒</span>
          <h2>Portal Authentication</h2>
          <p>Sign in to access your digital ballot paper</p>
        </div>

        <div className="login-body">
          {error && <div className="alert alert-danger" style={{ marginBottom: '20px' }}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Registered Email Address</label>
              <input
                type="email"
                id="email"
                className="form-control"
                placeholder="e.g. voter@portal.gov.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Security Password</label>
              <input
                type="password"
                id="password"
                className="form-control"
                placeholder="Enter your secret password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={loading}
            >
              {loading ? 'Authenticating...' : 'Secure Login'}
            </button>
          </form>
        </div>

        <div className="login-footer">
          <p>
            New voter? <Link to="/register">Register your account here</Link>
          </p>
          <p style={{ fontSize: '0.75rem', marginTop: '12px', opacity: 0.7 }}>
            🔒 This is a secure system. Unauthorized access attempts are strictly monitored.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
