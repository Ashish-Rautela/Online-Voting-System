import React, { useState, useEffect } from 'react';
import { 
  getElections, 
  createElection, 
  startElection as startElectionApi, 
  stopElection as stopElectionApi,
  addCandidate as addCandidateApi,
  getCandidates,
  getVotes
} from '../api/api';
import { 
  deployContract, 
  addCandidateToBlockchain, 
  getCandidatesFromBlockchain,
  getWinnerFromBlockchain 
} from '../utils/blockchain';
import '../App.css';

/**
 * AdminDashboard Component (Zero-MetaMask Mode)
 * 
 * Accessible only to accounts with the ADMIN role. Automates contract deployments
 * and candidate register transactions locally using the admin private key in the background.
 */
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('elections');
  
  // Lists & Selectors
  const [elections, setElections] = useState([]);
  const [selectedElectionId, setSelectedElectionId] = useState('');
  const [selectedElection, setSelectedElection] = useState(null);

  // Form States - Create Election
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');

  // Form States - Add Candidate
  const [candidateName, setCandidateName] = useState('');
  const [candidateParty, setCandidateParty] = useState('');
  const [candidatePhoto, setCandidatePhoto] = useState('');

  // Results & Audit States
  const [dbCandidates, setDbCandidates] = useState([]);
  const [chainCandidates, setChainCandidates] = useState([]);
  const [dbVotes, setDbVotes] = useState([]);
  const [winner, setWinner] = useState(null);

  // Status & Feedback States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchElections();
  }, []);

  const fetchElections = async () => {
    setLoading(true);
    try {
      const response = await getElections();
      setElections(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch elections list.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Create Election
  const handleCreateElection = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await createElection({
        title: newTitle,
        description: newDesc,
        startDate: newStart,
        endDate: newEnd
      });

      setSuccess(`Election "${newTitle}" created successfully as UPCOMING.`);
      setNewTitle('');
      setNewDesc('');
      setNewStart('');
      setNewEnd('');
      fetchElections();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to create election.');
    }
  };

  // Handle Deploy & Start Election (signed in the background using admin key)
  const handleStartElection = async (electionId) => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // 1. Fetch current candidates for the selected election from backend DB
      const candidatesResponse = await getCandidates(electionId);
      const candidatesList = candidatesResponse.data;

      if (candidatesList.length === 0) {
        throw new Error('Cannot start an election with 0 candidates. Add candidates first.');
      }

      setSuccess('Deploying Voting Smart contract to local Ethereum node...');
      
      // 2. Deploy Voting Smart Contract
      const contractAddress = await deployContract();
      setSuccess(`Smart Contract deployed at: ${contractAddress}. Synchronizing candidates on-chain...`);

      // 3. Register candidates on the deployed contract
      for (const candidate of candidatesList) {
        await addCandidateToBlockchain(contractAddress, candidate.name, candidate.party);
      }

      // 4. Update election status and contract address on the Spring Boot backend
      await startElectionApi(electionId, contractAddress);

      setSuccess(`Election successfully activated! Smart Contract: ${contractAddress}`);
      fetchElections();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to start election on the blockchain.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Stop Election
  const handleStopElection = async (electionId) => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await stopElectionApi(electionId);
      setSuccess('Election stopped successfully. Voting is now closed.');
      fetchElections();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to stop election.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Add Candidate
  const handleAddCandidate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedElectionId) {
      setError('Please select an election.');
      return;
    }

    try {
      await addCandidateApi(selectedElectionId, {
        name: candidateName,
        party: candidateParty,
        photoUrl: candidatePhoto || 'https://via.placeholder.com/150'
      });

      setSuccess(`Candidate "${candidateName}" added successfully.`);
      setCandidateName('');
      setCandidateParty('');
      setCandidatePhoto('');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to add candidate.');
    }
  };

  // Handle Results & Audits Verification
  const handleLoadResults = async (electionId) => {
    setSelectedElectionId(electionId);
    setError('');
    setSuccess('');
    setWinner(null);
    setDbCandidates([]);
    setChainCandidates([]);
    setDbVotes([]);

    const election = elections.find(e => e.id === electionId);
    setSelectedElection(election);

    if (!election) return;

    try {
      // 1. Fetch DB candidates
      const dbCandRes = await getCandidates(electionId);
      setDbCandidates(dbCandRes.data);

      // 2. Fetch DB votes (audit log / transaction hashes)
      const dbVotesRes = await getVotes(electionId);
      setDbVotes(dbVotesRes.data);

      // 3. Fetch On-Chain details directly using local provider
      if (election.contractAddress) {
        const chainCandRes = await getCandidatesFromBlockchain(election.contractAddress);
        setChainCandidates(chainCandRes);

        const totalVotes = chainCandRes.reduce((acc, curr) => acc + curr.voteCount, 0);
        if (totalVotes > 0) {
          const chainWinner = await getWinnerFromBlockchain(election.contractAddress);
          setWinner(chainWinner);
        }
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch results. ' + err.message);
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="container">
        {/* ── Admin Header ── */}
        <div className="admin-header" style={{ padding: '24px', borderRadius: '12px', border: '1px solid var(--gray)', marginBottom: '24px' }}>
          <h1>Election Commissioner Console</h1>
          <p>Role: portal_administrator | System Status: Active</p>
          
          <div style={{ marginTop: '14px' }}>
            <div className="wallet-status">
              <span className="status-dot connected"></span>
              <span>Local Admin Signer: <strong className="wallet-address">0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</strong></span>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger" style={{ marginBottom: '20px' }}>{error}</div>}
        {success && <div className="alert alert-success" style={{ marginBottom: '20px' }}>{success}</div>}

        {/* ── Admin Navigation Tabs ── */}
        <div className="admin-tabs">
          <button 
            className={`admin-tab ${activeTab === 'elections' ? 'active' : ''}`}
            onClick={() => { setActiveTab('elections'); setError(''); setSuccess(''); }}
          >
            📅 Manage Elections
          </button>
          <button 
            className={`admin-tab ${activeTab === 'candidates' ? 'active' : ''}`}
            onClick={() => { setActiveTab('candidates'); setError(''); setSuccess(''); }}
          >
            👤 Manage Candidates
          </button>
          <button 
            className={`admin-tab ${activeTab === 'results' ? 'active' : ''}`}
            onClick={() => { setActiveTab('results'); setError(''); setSuccess(''); }}
          >
            📊 Verification & Results
          </button>
        </div>

        <div className="admin-content">
          
          {/* ── Tab 1: Manage Elections ── */}
          {activeTab === 'elections' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
              {/* Left Column: Create Form */}
              <div className="admin-form">
                <h3>Create New Election</h3>
                <form onSubmit={handleCreateElection}>
                  <div className="form-group">
                    <label>Election Title</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Lok Sabha Elections 2026"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      className="form-control"
                      placeholder="Brief details about this election..."
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      rows="3"
                    ></textarea>
                  </div>
                  <div className="form-group">
                    <label>Start Date & Time</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={newStart}
                      onChange={(e) => setNewStart(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date & Time</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={newEnd}
                      onChange={(e) => setNewEnd(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    Create Election
                  </button>
                </form>
              </div>

              {/* Right Column: Elections List Table */}
              <div className="card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'var(--navy)' }}>Election Schedule</h3>
                {loading && <p>Loading elections...</p>}
                {elections.length === 0 ? (
                  <p className="text-muted">No elections scheduled.</p>
                ) : (
                  <div className="elections-table-wrapper">
                    <table className="elections-table">
                      <thead>
                        <tr>
                          <th>Title & Schedule</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {elections.map((ele) => (
                          <tr key={ele.id}>
                            <td style={{ padding: '14px 16px' }}>
                              <strong>{ele.title}</strong>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                Start: {new Date(ele.startDate).toLocaleString()}
                              </div>
                            </td>
                            <td style={{ padding: '14px 16px' }}>
                              <span className={`badge ${
                                ele.status === 'ACTIVE' ? 'badge-success' : 
                                ele.status === 'ENDED' ? 'badge-danger' : 'badge-secondary'
                              }`}>
                                {ele.status}
                              </span>
                            </td>
                            <td style={{ padding: '14px 16px' }}>
                              {ele.status === 'UPCOMING' && (
                                <button
                                  className="btn btn-success btn-sm"
                                  onClick={() => handleStartElection(ele.id)}
                                >
                                  Deploy & Start
                                </button>
                              )}
                              {ele.status === 'ACTIVE' && (
                                <button
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleStopElection(ele.id)}
                                >
                                  End Election
                                </button>
                              )}
                              {ele.status === 'ENDED' && (
                                <span className="text-muted" style={{ fontSize: '0.9rem' }}>Closed</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Tab 2: Manage Candidates ── */}
          {activeTab === 'candidates' && (
            <div className="admin-form" style={{ margin: '0 auto' }}>
              <h3>Add Election Candidate</h3>
              <form onSubmit={handleAddCandidate}>
                <div className="form-group">
                  <label>Select Election</label>
                  <select
                    className="form-control"
                    value={selectedElectionId}
                    onChange={(e) => setSelectedElectionId(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Election --</option>
                    {elections.filter(e => e.status === 'UPCOMING').map((ele) => (
                      <option key={ele.id} value={ele.id}>{ele.title}</option>
                    ))}
                  </select>
                  <small className="form-text">
                    Note: Candidates can only be added to UPCOMING elections.
                  </small>
                </div>
                
                <div className="form-group">
                  <label>Candidate Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Candidate Full Name"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Political Party</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Independent, National Party"
                    value={candidateParty}
                    onChange={(e) => setCandidateParty(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Candidate Photo URL (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="https://..."
                    value={candidatePhoto}
                    onChange={(e) => setCandidatePhoto(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  Register Candidate
                </button>
              </form>
            </div>
          )}

          {/* ── Tab 3: Verification & Results ── */}
          {activeTab === 'results' && (
            <div>
              <div className="card" style={{ padding: '24px', marginBottom: '30px' }}>
                <h3>Select Election for Verification</h3>
                <div className="form-group" style={{ maxWidth: '400px', margin: '12px 0 0 0' }}>
                  <select
                    className="form-control"
                    value={selectedElectionId}
                    onChange={(e) => handleLoadResults(e.target.value)}
                  >
                    <option value="">-- Select Election --</option>
                    {elections.map((ele) => (
                      <option key={ele.id} value={ele.id}>{ele.title} ({ele.status})</option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedElection && (
                <div>
                  
                  {/* Winner Display */}
                  {winner && (
                    <div className="card" style={{ padding: '30px', textAlign: 'center', maxWidth: '500px', margin: '0 auto 30px' }}>
                      <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🏆</div>
                      <h3 style={{ margin: '0 0 4px 0', color: 'var(--navy)' }}>Election Winner</h3>
                      <h2 style={{ fontSize: '1.75rem', margin: '0 0 10px 0' }}>{winner.name}</h2>
                      <p style={{ margin: '0 0 16px 0', fontSize: '1rem', color: 'var(--text-secondary)' }}>Party: <strong>{winner.party}</strong></p>
                      <div className="badge badge-success" style={{ fontSize: '1.1rem', padding: '8px 20px', display: 'inline-block' }}>
                        Votes: {winner.voteCount}
                      </div>
                      {selectedElection.contractAddress && (
                        <small className="form-text" style={{ marginTop: '14px' }}>
                          Verified on-chain at address: <span className="wallet-address">{selectedElection.contractAddress}</span>
                        </small>
                      )}
                    </div>
                  )}

                  {/* Vote tallies comparison (DB vs Blockchain Ledger) */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>
                    
                    {/* Database Ballots */}
                    <div className="card" style={{ padding: '24px' }}>
                      <h3>Database Ballot Tallies</h3>
                      <div className="elections-table-wrapper">
                        <table className="elections-table">
                          <thead>
                            <tr>
                              <th>Candidate</th>
                              <th>Party</th>
                              <th>Votes (DB)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {dbCandidates.map((cand) => {
                              const candVotes = dbVotes.filter(v => v.candidate.id === cand.id).length;
                              return (
                                <tr key={cand.id}>
                                  <td style={{ padding: '12px' }}>{cand.name}</td>
                                  <td style={{ padding: '12px' }}>{cand.party}</td>
                                  <td style={{ padding: '12px' }}><strong>{candVotes}</strong></td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Blockchain Ledger Tallies */}
                    <div className="card" style={{ padding: '24px' }}>
                      <h3>On-Chain Ledger Tallies</h3>
                      {selectedElection.contractAddress ? (
                        chainCandidates.length > 0 ? (
                          <div className="elections-table-wrapper">
                            <table className="elections-table">
                              <thead>
                                <tr>
                                  <th>Candidate</th>
                                  <th>Party</th>
                                  <th>Votes (On-Chain)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {chainCandidates.map((cand, idx) => (
                                  <tr key={idx}>
                                    <td style={{ padding: '12px' }}>{cand.name}</td>
                                    <td style={{ padding: '12px' }}>{cand.party}</td>
                                    <td style={{ padding: '12px' }}><strong>{cand.voteCount}</strong></td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <p className="text-muted" style={{ padding: '20px 0' }}>No votes have been cast on-chain yet.</p>
                        )
                      ) : (
                        <p className="text-muted" style={{ padding: '20px 0' }}>This election is not deployed on the blockchain yet.</p>
                      )}
                    </div>
                  </div>

                  {/* Voter Audit Log (Transaction Hashes) */}
                  <div className="card" style={{ padding: '24px' }}>
                    <h3>Voter Ballot Audit Log</h3>
                    {dbVotes.length === 0 ? (
                      <p className="text-muted" style={{ padding: '20px 0' }}>No vote transaction logs recorded.</p>
                    ) : (
                      <div className="elections-table-wrapper">
                        <table className="elections-table">
                          <thead>
                            <tr>
                              <th>Voter Email</th>
                              <th>Selected Candidate</th>
                              <th>Blockchain Transaction Hash</th>
                              <th>Time (UTC)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {dbVotes.map((v) => (
                              <tr key={v.id}>
                                <td style={{ padding: '12px' }}>{v.user.email}</td>
                                <td style={{ padding: '12px' }}>{v.candidate.name} ({v.candidate.party})</td>
                                <td style={{ padding: '12px' }} className="tx-hash" title={v.transactionHash}>
                                  {v.transactionHash}
                                </td>
                                <td style={{ padding: '12px', fontSize: '0.85rem' }}>{new Date(v.votedAt).toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                </div>
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
