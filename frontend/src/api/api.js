/**
 * =============================================================================
 * National Election Portal — API Service Layer
 * =============================================================================
 *
 * This module serves as the centralized HTTP client for the entire frontend
 * application. It wraps axios with:
 *   1. A pre-configured base URL so every request targets the backend API.
 *   2. A request interceptor that automatically attaches the JWT bearer token
 *      (when available) to every outgoing request.
 *   3. A response interceptor that handles 401 (Unauthorized) errors globally
 *      by clearing stale session data and letting the UI react accordingly.
 *
 * All exported helper functions return axios Promises, so callers can simply
 * `await` them or chain `.then()` / `.catch()`.
 * =============================================================================
 */

// ---------------------------------------------------------------------------
// Dependency: axios — Promise-based HTTP client for the browser and Node.js
// ---------------------------------------------------------------------------
import axios from 'axios';

// ---------------------------------------------------------------------------
// Create a reusable axios instance with a base URL pointing to our backend API.
// Every request made through this instance will be prefixed with '/api',
// e.g. api.get('/elections') → GET /api/elections
// ---------------------------------------------------------------------------
const api = axios.create({
  baseURL: '/api',
});

// ===========================================================================
// REQUEST INTERCEPTOR
// ===========================================================================
// Before every request leaves the browser, this interceptor runs.
// It checks localStorage for a JWT token. If one exists, it attaches it as
// an Authorization header using the "Bearer" scheme so the Spring Boot
// backend can authenticate the request.
// ===========================================================================
api.interceptors.request.use(
  (config) => {
    // Retrieve the JWT token stored after a successful login
    const token = localStorage.getItem('token');

    // If a token exists, attach it to the Authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Return the (potentially modified) config so the request proceeds
    return config;
  },
  (error) => {
    // If something goes wrong while setting up the request, reject immediately
    return Promise.reject(error);
  }
);

// ===========================================================================
// RESPONSE INTERCEPTOR
// ===========================================================================
// After every response arrives (or fails), this interceptor runs.
// On success we simply pass the response through.
// On error, if the server responds with 401 (Unauthorized), it means the
// user's session has expired or the token is invalid. We clear localStorage
// so the app can redirect the user to the login page.
// ===========================================================================
api.interceptors.response.use(
  (response) => {
    // Successful responses (2xx) pass through untouched
    return response;
  },
  (error) => {
    // Check if the error has a response and if the status is 401
    if (error.response && error.response.status === 401) {
      // Session has expired — remove authentication artifacts from storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }

    // Always reject so downstream .catch() handlers can still react
    return Promise.reject(error);
  }
);

// ===========================================================================
// AUTH ENDPOINTS
// ===========================================================================

/**
 * Authenticate a user with email and password.
 *
 * @param {Object} data - Login credentials.
 * @param {string} data.email    - The user's registered email address.
 * @param {string} data.password - The user's password.
 * @returns {Promise<import('axios').AxiosResponse>} Server response containing
 *          the JWT token and user details on success.
 */
export const login = (data) => {
  return api.post('/auth/login', {
    email: data.email,
    password: data.password,
  });
};

/**
 * Register a new voter account.
 *
 * @param {Object} data - Registration payload.
 * @param {string} data.name          - Full name of the voter.
 * @param {string} data.email         - Email address (must be unique).
 * @param {string} data.password      - Chosen password.
 * @param {string} data.voterId       - Government-issued voter ID.
 * @param {string} data.walletAddress - Ethereum wallet address (MetaMask).
 * @returns {Promise<import('axios').AxiosResponse>} Server response confirming
 *          successful registration.
 */
export const register = (data) => {
  return api.post('/auth/register', {
    name: data.name,
    email: data.email,
    password: data.password,
    voterId: data.voterId,
    walletAddress: data.walletAddress,
    privateKey: data.privateKey,
  });
};

// ===========================================================================
// ELECTION ENDPOINTS
// ===========================================================================

/**
 * Fetch all elections (active, upcoming, and completed).
 *
 * @returns {Promise<import('axios').AxiosResponse>} Array of election objects.
 */
export const getElections = () => {
  return api.get('/elections');
};

/**
 * Fetch only the currently active elections (status = ACTIVE).
 *
 * @returns {Promise<import('axios').AxiosResponse>} Array of active election objects.
 */
export const getActiveElections = () => {
  return api.get('/elections/active');
};

/**
 * Fetch a single election by its unique identifier.
 *
 * @param {string|number} id - The election's database ID.
 * @returns {Promise<import('axios').AxiosResponse>} The election object with
 *          full details including candidates and status.
 */
export const getElection = (id) => {
  return api.get(`/elections/${id}`);
};

/**
 * Create a new election (admin only).
 *
 * @param {Object} data - Election creation payload.
 * @param {string} data.title       - Title / name of the election.
 * @param {string} data.description - Detailed description or purpose.
 * @param {string} data.startDate   - ISO 8601 start date-time string.
 * @param {string} data.endDate     - ISO 8601 end date-time string.
 * @returns {Promise<import('axios').AxiosResponse>} The newly created election object.
 */
export const createElection = (data) => {
  return api.post('/elections', {
    title: data.title,
    description: data.description,
    startDate: data.startDate,
    endDate: data.endDate,
  });
};

/**
 * Start an election by deploying / associating a smart contract address.
 * Transitions the election status from PENDING to ACTIVE.
 *
 * @param {string|number} id              - The election's database ID.
 * @param {string}        contractAddress - Deployed smart contract address on Ethereum.
 * @returns {Promise<import('axios').AxiosResponse>} Updated election object.
 */
export const startElection = (id, contractAddress) => {
  return api.put(`/elections/${id}/start`, { contractAddress });
};

/**
 * Stop / end an election, preventing further votes.
 * Transitions the election status from ACTIVE to COMPLETED.
 *
 * @param {string|number} id - The election's database ID.
 * @returns {Promise<import('axios').AxiosResponse>} Updated election object.
 */
export const stopElection = (id) => {
  return api.put(`/elections/${id}/stop`);
};

// ===========================================================================
// CANDIDATE ENDPOINTS
// ===========================================================================

/**
 * Add a candidate to a specific election (admin only).
 *
 * @param {string|number} electionId - The election's database ID.
 * @param {Object}        data       - Candidate details.
 * @param {string}        data.name     - Full name of the candidate.
 * @param {string}        data.party    - Political party affiliation.
 * @param {string}        data.photoUrl - URL to the candidate's photo.
 * @returns {Promise<import('axios').AxiosResponse>} The newly created candidate object.
 */
export const addCandidate = (electionId, data) => {
  return api.post(`/elections/${electionId}/candidates`, {
    name: data.name,
    party: data.party,
    photoUrl: data.photoUrl,
  });
};

/**
 * Fetch all candidates for a given election.
 *
 * @param {string|number} electionId - The election's database ID.
 * @returns {Promise<import('axios').AxiosResponse>} Array of candidate objects.
 */
export const getCandidates = (electionId) => {
  return api.get(`/elections/${electionId}/candidates`);
};

// ===========================================================================
// VOTE ENDPOINTS
// ===========================================================================

/**
 * Cast a vote for a candidate in an election. The vote is recorded both
 * on-chain (via the provided transaction hash) and in the backend database.
 *
 * @param {Object} data - Vote payload.
 * @param {string|number} data.electionId     - The election being voted in.
 * @param {string|number} data.candidateId    - The chosen candidate's ID.
 * @param {string}        data.transactionHash - Ethereum transaction hash from MetaMask.
 * @param {string}        data.walletAddress   - Voter's Ethereum wallet address.
 * @returns {Promise<import('axios').AxiosResponse>} Confirmation of the recorded vote.
 */
export const castVote = (data) => {
  return api.post('/votes', {
    electionId: data.electionId,
    candidateId: data.candidateId,
    transactionHash: data.transactionHash,
    walletAddress: data.walletAddress,
  });
};

/**
 * Check whether the currently authenticated user has already voted in a
 * specific election. Used to prevent duplicate voting on the frontend.
 *
 * @param {string|number} electionId - The election's database ID.
 * @returns {Promise<import('axios').AxiosResponse>} Boolean or object indicating
 *          vote status.
 */
export const checkVoted = (electionId) => {
  return api.get(`/votes/check/${electionId}`);
};

/**
 * Retrieve all votes cast in a specific election.
 *
 * @param {string|number} electionId - The election's database ID.
 * @returns {Promise<import('axios').AxiosResponse>} Array of vote records.
 */
export const getVotes = (electionId) => {
  return api.get(`/votes/election/${electionId}`);
};

/**
 * Get the total vote count for a specific candidate.
 *
 * @param {string|number} candidateId - The candidate's database ID.
 * @returns {Promise<import('axios').AxiosResponse>} Numeric vote count or
 *          wrapped count object.
 */
export const getVoteCount = (candidateId) => {
  return api.get(`/votes/count/${candidateId}`);
};

// ---------------------------------------------------------------------------
// Default export: the configured axios instance itself, in case any component
// needs to make a custom request that isn't covered by the helpers above.
// ---------------------------------------------------------------------------
export default api;
