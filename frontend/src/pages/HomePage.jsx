import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../App.css';

/**
 * HomePage Component
 * 
 * The main landing page of the National Election Portal.
 * Designed with a government portal aesthetic: navy blue colors, clean grids, and clear typography.
 * Classes align precisely with section styles defined in App.css.
 */
const HomePage = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="home-container">
      {/* ── Hero Section ── */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-emblem" role="img" aria-label="Emblem">🏛️</span>
          <span className="hero-subtitle">SECURE • TRANSPARENT • DECENTRALIZED</span>
          <h1 className="hero-title">National Election Portal</h1>
          <p className="hero-description">
            Welcome to the official, secure digital voting gateway. Casting your ballot is now 
            fully verified by blockchain technology, ensuring your voice is heard, immutable, and protected.
          </p>
          
          <div className="hero-buttons">
            {isAuthenticated ? (
              <Link 
                to={isAdmin ? "/admin/dashboard" : "/voter/dashboard"} 
                className="btn btn-primary btn-lg"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary btn-lg">
                  Voter Login
                </Link>
                <Link to="/register" className="btn btn-secondary btn-lg">
                  Register to Vote
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── Key Features Grid ── */}
      <section className="features-section container">
        <h2 className="section-title">Portal Features</h2>
        <p className="section-subtitle">Pillars of the modern secure digital voting ecosystem</p>
        
        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon" role="img" aria-label="Blockchain">🔗</span>
            <h3 className="feature-title">Blockchain Secured</h3>
            <p className="feature-description">
              Every vote cast is recorded onto a local private Ethereum blockchain. 
              Once written, the transaction is cryptographically signed, making tampering physically impossible.
            </p>
          </div>
          
          <div className="feature-card">
            <span className="feature-icon" role="img" aria-label="Audits">📊</span>
            <h3 className="feature-title">Transparent Audits</h3>
            <p className="feature-description">
              Voters can view the transaction hash for their vote directly. The backend logs the transaction hash 
              alongside the ballot data, allowing for fully verifiable and audit-friendly elections.
            </p>
          </div>
          
          <div className="feature-card">
            <span className="feature-icon" role="img" aria-label="One Vote">✅</span>
            <h3 className="feature-title">One Person, One Vote</h3>
            <p className="feature-description">
              Metamask wallet verification combined with secure database checks ensures that 
              each citizen can vote exactly once per election. Double-voting is prevented at both layers.
            </p>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="how-it-works">
        <div className="container">
          <h2 className="section-title">How Digital Voting Works</h2>
          <p className="section-subtitle">Simplified steps to verify and register your vote on the blockchain</p>
          
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h4 className="step-title">Account Registration</h4>
              <p className="step-description">Register using your Full Name, Email, government Voter ID, and MetaMask Wallet address.</p>
            </div>
            
            <div className="step-card">
              <div className="step-number">2</div>
              <h4 className="step-title">Wallet Connection</h4>
              <p className="step-description">Connect your MetaMask wallet. This acts as your cryptographic signature key for transactions.</p>
            </div>
            
            <div className="step-card">
              <div className="step-number">3</div>
              <h4 className="step-title">Cast Ballot</h4>
              <p className="step-description">Review the active elections, select your preferred candidate, and click "Vote".</p>
            </div>
            
            <div className="step-card">
              <div className="step-number">4</div>
              <h4 className="step-title">Sign & Verify</h4>
              <p className="step-description">Sign the transaction in MetaMask. The ballot writes to the blockchain, and your proof is saved.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* ── Bottom Call to Action ── */}
      {!isAuthenticated && (
        <section className="cta-section">
          <div className="container">
            <h2 className="cta-title">Ready to Cast Your Ballot?</h2>
            <p className="cta-description">
              Register now and connect your wallet to participate in current national and local online digital elections.
            </p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-lg">
                Create Account
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg">
                Voter Login
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
