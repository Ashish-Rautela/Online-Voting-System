import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { register as registerApi } from '../api/api';
import { fundWallet } from '../utils/blockchain';
import { ethers } from 'ethers';
import '../App.css';

/**
 * RegisterPage Component
 * 
 * Voter registration form. Generates an Ethereum wallet (address + private key)
 * automatically for the voter, funds it locally with 0.1 ETH via an admin faucet,
 * and registers the credentials with the backend. No MetaMask required.
 */
const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [voterId, setVoterId] = useState('');
  
  // Crypto wallet states (automatically generated on component load)
  const [walletAddress, setWalletAddress] = useState('');
  const [privateKey, setPrivateKey] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  // Automatically generate a new Ethereum wallet for the voter on load
  useEffect(() => {
    try {
      const wallet = ethers.Wallet.createRandom();
      setWalletAddress(wallet.address);
      setPrivateKey(wallet.privateKey);
    } catch (err) {
      console.error("Failed to generate wallet:", err);
      setError("Failed to generate local credentials. Please refresh the page.");
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // 1. Fund the new voter wallet locally with 0.1 ETH gas money from the admin faucet
      setSuccess('Faucet: Depositing local Gas ETH into your voter wallet...');
      await fundWallet(walletAddress);

      // 2. Submit account registration details to the Spring Boot API
      setSuccess('Registering account credentials in the database...');
      const response = await registerApi({
        name,
        email,
        password,
        voterId,
        walletAddress,
        privateKey
      });

      setSuccess('Account created successfully! Auto-logging in...');
      
      const authData = {
        token: response.data.token,
        user: {
          email: response.data.email,
          role: response.data.role,
          name: response.data.fullName,
          walletAddress: response.data.walletAddress || walletAddress,
          privateKey: response.data.privateKey || privateKey
        }
      };

      setTimeout(() => {
        login(authData);
        navigate('/voter/dashboard');
      }, 1500);

    } catch (err) {
      console.error('Registration error:', err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else if (err.response && err.response.data && err.response.data.errors) {
        const validationErrors = Object.values(err.response.data.errors).join(', ');
        setError(validationErrors);
      } else {
        setError(err.message || 'Failed to create account. Please ensure all details are unique.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <div className="register-header">
          <span className="register-header-icon" role="img" aria-label="Register">📝</span>
          <h2>National Voter Registry</h2>
          <p>Create your digital credentials (automatic wallet generation & faucet funding)</p>
        </div>

        <div className="register-body">
          {error && <div className="alert alert-danger" style={{ marginBottom: '20px' }}>{error}</div>}
          {success && <div className="alert alert-success" style={{ marginBottom: '20px' }}>{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full Name (As in ID Card)</label>
              <input
                type="text"
                id="name"
                className="form-control"
                placeholder="e.g. Ramesh Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="voterId">Government Voter Card ID Number</label>
              <input
                type="text"
                id="voterId"
                className="form-control"
                placeholder="e.g. ABC1234567"
                value={voterId}
                onChange={(e) => setVoterId(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Primary Email Address</label>
              <input
                type="email"
                id="email"
                className="form-control"
                placeholder="e.g. ramesh@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Create Security Password (Min. 6 characters)</label>
              <input
                type="password"
                id="password"
                className="form-control"
                placeholder="Choose a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            {/* Generated Wallet Details (Displayed for reference/transparency) */}
            <div className="form-group" style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid var(--gray)' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--navy)', marginTop: 0, marginBottom: '8px' }}>🔐 Auto-Generated Ethereum Voter Credentials</h4>
              
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Wallet Address:</span>
                <div className="wallet-address" style={{ marginTop: '2px', wordBreak: 'break-all' }}>{walletAddress}</div>
              </div>

              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Private Key (stored securely):</span>
                <div className="wallet-address" style={{ marginTop: '2px', wordBreak: 'break-all', opacity: 0.6 }}>{privateKey.substring(0, 10)}...{privateKey.substring(50)}</div>
              </div>
              
              <small className="form-text" style={{ marginTop: '8px' }}>
                💡 Upon clicking register, the portal admin will fund this wallet with 0.1 local test ETH automatically so you can vote for free.
              </small>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={loading || !walletAddress}
            >
              {loading ? 'Processing Registration...' : 'Submit Application'}
            </button>
          </form>
        </div>

        <div className="register-footer">
          <p>
            Already registered? <Link to="/login">Proceed to Login</Link>
          </p>
          <p style={{ fontSize: '0.75rem', marginTop: '12px', opacity: 0.7 }}>
            🔒 By clicking register, you verify that all details submitted are legally true.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
