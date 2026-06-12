import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  getActiveElections, 
  getCandidates, 
  castVote as castVoteApi, 
  checkVoted as checkVotedApi 
} from '../api/api';
import { 
  voteOnBlockchain, 
  hasVotedOnBlockchain 
} from '../utils/blockchain';
import CandidateCard from '../components/CandidateCard';
import '../App.css';

/**
 * VoterDashboard Component (Zero-MetaMask Mode)
 * 
 * Accessible only to authenticated voters. Automatically loads the voter's
 * pre-funded local Ethereum wallet and signs votes in the background.
 * Optimized with resilient error handling so blockchain outages do not block database reads.
 */
const VoterDashboard = () => {
  const { user } = useAuth();

  // State Declarations
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  
  // Voting statuses
  const [hasVoted, setHasVoted] = useState(false);
  const [votingLoading, setVotingLoading] = useState(false);
  const [txHash, setTxHash] = useState('');
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchActiveElections();
  }, []);

  const fetchActiveElections = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getActiveElections();
      setElections(response.data);
    } catch (err) {
      console.error('Failed to fetch elections:', err);
      setError('Could not fetch active elections. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectElection = async (election) => {
    setSelectedElection(election);
    setCandidates([]);
    setHasVoted(false);
    setTxHash('');
    setError('');
    setSuccess('');

    try {
      // 1. Fetch candidates list from backend database (should always load)
      const dbCandidatesResponse = await getCandidates(election.id);
      setCandidates(dbCandidatesResponse.data);

      // 2. Check voting status on backend database
      const dbVotedResponse = await checkVotedApi(election.id);
      let voted = dbVotedResponse.data;
      setHasVoted(voted);

      // 3. Try to check voting status on the blockchain locally, but do not block UI if blockchain node is offline
      if (election.contractAddress && user?.walletAddress) {
        try {
          const chainVoted = await hasVotedOnBlockchain(election.contractAddress, user.walletAddress);
          if (chainVoted) {
            setHasVoted(true);
          }
        } catch (chainErr) {
          console.warn('Local blockchain node is offline or contract is unreachable:', chainErr);
          setError('⚠️ Local blockchain node (port 8545) is offline. Real-time on-chain verification is temporarily unavailable.');
        }
      }

    } catch (err) {
      console.error('Failed to load election details:', err);
      setError('Failed to load candidate list or voting status from the database.');
    }
  };

  const handleVote = async (candidateId) => {
    if (!user?.privateKey || !user?.walletAddress) {
      setError('Your local voter credentials are not fully initialized.');
      return;
    }

    if (!selectedElection.contractAddress) {
      setError('This election is not properly configured on the blockchain.');
      return;
    }

    setError('');
    setSuccess('');
    setVotingLoading(true);

    try {
      // 1. Double check voting status on the blockchain locally before submitting transaction
      const chainVoted = await hasVotedOnBlockchain(selectedElection.contractAddress, user.walletAddress);
      if (chainVoted) {
        setHasVoted(true);
        throw new Error('Double voting blocked! Your wallet address has already cast a vote.');
      }

      // 2. Map candidate selection to blockchain 0-based index
      const dbCandidateIndex = candidates.findIndex(c => c.id === candidateId);
      if (dbCandidateIndex === -1) {
        throw new Error('Invalid candidate selection.');
      }
      const blockchainCandidateId = dbCandidateIndex;

      // 3. Execute smart contract transaction (signed in background using voter private key)
      setSuccess('Signing transaction locally & writing vote to block...');
      const blockchainTxHash = await voteOnBlockchain(
        selectedElection.contractAddress, 
        blockchainCandidateId, 
        user.privateKey
      );
      setTxHash(blockchainTxHash);

      // 4. Register vote details and transaction hash in the backend database
      await castVoteApi({
        electionId: selectedElection.id,
        candidateId: candidateId,
        transactionHash: blockchainTxHash,
        walletAddress: user.walletAddress
      });

      setHasVoted(true);
      setSuccess('Your vote has been cast and cryptographically recorded on the blockchain!');

    } catch (err) {
      console.error('Voting failed:', err);
      setError(err.message || 'Transaction rejected or failed. Please ensure the local Hardhat node is running.');
    } finally {
      setVotingLoading(false);
    }
  };

  return (
    <div className="voter-dashboard">
      <div className="container">
        {/* ── Welcome Header ── */}
        <div className="dashboard-header" style={{ padding: '24px', borderRadius: '12px', border: '1px solid var(--gray)' }}>
          <h1>Welcome, {user?.name || 'Citizen'}</h1>
          <p>Email: {user?.email} | Voter ID: {user?.voterId || 'N/A'}</p>
        </div>
        
        {/* ── Wallet Section ── */}
        <div className="wallet-section">
          <div className="wallet-status">
            <span className="status-dot connected"></span>
            <span>Local Secure Wallet: <strong className="wallet-address">{user?.walletAddress}</strong></span>
          </div>
          <span style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: '600' }}>
            ✓ Verified & Fully Funded (Gas ETH Active)
          </span>
        </div>

        {error && <div className="alert alert-danger" style={{ marginTop: '20px', marginBottom: '20px' }}>{error}</div>}
        {success && <div className="alert alert-success" style={{ marginTop: '20px', marginBottom: '20px' }}>{success}</div>}

        {/* ── Main Layout ── */}
        <div className="elections-section">
          <h2 className="section-title">Elections Portal</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '30px', alignItems: 'start' }}>
            {/* Left column: Active Elections sidebar */}
            <div className="card" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: 'var(--navy)' }}>Active Elections</h3>
              {loading ? (
                <p>Loading active elections...</p>
              ) : elections.length === 0 ? (
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>No active elections currently.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {elections.map((election) => (
                    <div 
                      key={election.id}
                      className="card"
                      style={{ 
                        padding: '12px 16px', 
                        cursor: 'pointer', 
                        borderLeft: `4px solid ${selectedElection?.id === election.id ? 'var(--navy)' : 'var(--gray)'}`,
                        backgroundColor: selectedElection?.id === election.id ? 'rgba(26, 35, 126, 0.03)' : 'var(--white)'
                      }}
                      onClick={() => handleSelectElection(election)}
                    >
                      <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{election.title}</h4>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right column: Candidates & Ballots */}
            <div>
              {selectedElection ? (
                <div className="election-card">
                  <h3>{selectedElection.title}</h3>
                  <p>{selectedElection.description}</p>
                  
                  <div className="election-dates">
                    <span>📅 <strong>Start</strong>: {new Date(selectedElection.startDate).toLocaleString()}</span>
                    <span>📅 <strong>End</strong>: {new Date(selectedElection.endDate).toLocaleString()}</span>
                  </div>

                  <hr style={{ border: 'none', borderTop: '1px solid var(--gray)', margin: '20px 0' }} />

                  {hasVoted ? (
                    <div className="vote-success">
                      <h4>Ballot Already Cast Successfully</h4>
                      <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                        Your cryptographic ballot has been written to the ledger using local wallet: <strong className="wallet-address">{user?.walletAddress}</strong>
                      </p>
                      {txHash && (
                        <div style={{ marginTop: '12px' }}>
                          <strong>Blockchain Audit Hash:</strong>
                          <div className="tx-hash">{txHash}</div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <h3 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>Electronic Ballot Paper</h3>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                        Make your selection by clicking "Vote" below the candidate card. The portal will automatically sign the transaction in the background.
                      </p>
                      
                      {votingLoading && (
                        <div className="alert alert-warning" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div className="spinner" style={{ width: '20px', height: '20px', border: '3px solid var(--warning)', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
                          <span>Executing transaction... Please do not close or refresh this page.</span>
                        </div>
                      )}

                      <div className="candidates-grid">
                        {candidates.length === 0 ? (
                          <p className="text-muted" style={{ padding: '20px 0' }}>No candidates registered for this election yet.</p>
                        ) : (
                          candidates.map((candidate) => (
                            <CandidateCard
                              key={candidate.id}
                              candidate={candidate}
                              disabled={votingLoading}
                              onVote={() => handleVote(candidate.id)}
                              voted={false}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="card" style={{ padding: '60px 20px', textAlignment: 'center', border: '1px dashed var(--gray-dark)' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '16px', textAlign: 'center' }}>🗳️</div>
                  <h3 style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Select an Election</h3>
                  <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                    Select an active election from the sidebar to load candidates and open the electronic ballot.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoterDashboard;
