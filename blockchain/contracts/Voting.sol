// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Voting
 * @author Decentralised Voting System Team
 * @notice A tamper-proof, on-chain voting smart contract designed for
 *         government-style elections. The contract guarantees that:
 *           1. Only the admin (deployer) can register candidates.
 *           2. Each Ethereum address may vote exactly once.
 *           3. All votes are publicly auditable on the blockchain.
 * @dev    Intended to be deployed behind a Spring Boot backend that relays
 *         MetaMask-signed transactions from authenticated voters.
 */
contract Voting {
    // =========================================================================
    //                              DATA STRUCTURES
    // =========================================================================

    /**
     * @notice Represents a single election candidate.
     * @param id        Unique, sequential identifier (index in the array).
     * @param name      Full display name of the candidate.
     * @param party     Political party or affiliation.
     * @param voteCount Running tally of votes received.
     */
    struct Candidate {
        uint256 id;
        string name;
        string party;
        uint256 voteCount;
    }

    // =========================================================================
    //                              STATE VARIABLES
    // =========================================================================

    /// @notice Ordered list of all registered candidates.
    Candidate[] public candidates;

    /// @notice Tracks whether a given address has already cast a vote.
    mapping(address => bool) public hasVoted;

    /// @notice The address that deployed the contract; has admin privileges.
    address public admin;

    /// @notice Global counter of all votes cast across every candidate.
    uint256 public totalVotes;

    // =========================================================================
    //                                  EVENTS
    // =========================================================================

    /**
     * @notice Emitted when the admin registers a new candidate.
     * @param candidateId Sequential ID assigned to the candidate.
     * @param name        Display name of the candidate.
     * @param party       Political party or affiliation.
     */
    event CandidateAdded(uint256 candidateId, string name, string party);

    /**
     * @notice Emitted every time a voter successfully casts a vote.
     * @param voter       The Ethereum address of the voter.
     * @param candidateId The ID of the candidate who received the vote.
     */
    event VoteCast(address indexed voter, uint256 candidateId);

    // =========================================================================
    //                                MODIFIERS
    // =========================================================================

    /**
     * @notice Restricts a function so that only the contract admin may call it.
     * @dev    Reverts with a descriptive message if `msg.sender` is not the admin.
     */
    modifier onlyAdmin() {
        require(msg.sender == admin, "Voting: caller is not the admin");
        _;
    }

    // =========================================================================
    //                              CONSTRUCTOR
    // =========================================================================

    /**
     * @notice Deploys the Voting contract and sets the deployer as admin.
     * @dev    No candidates are registered at deployment time; the admin must
     *         call `addCandidate` for each candidate before voting begins.
     */
    constructor() {
        admin = msg.sender;
    }

    // =========================================================================
    //                          ADMIN FUNCTIONS
    // =========================================================================

    /**
     * @notice Registers a new candidate for the election.
     * @dev    Only the admin may call this function. The candidate's `id` is
     *         derived from the current length of the `candidates` array,
     *         ensuring sequential, zero-based IDs.
     * @param _name  The display name of the candidate (e.g., "Alice Johnson").
     * @param _party The political party or affiliation (e.g., "Independent").
     *
     * Requirements:
     *  - Caller must be the admin.
     *  - `_name` should be a non-empty string (not enforced on-chain to save gas,
     *    but the backend should validate before submitting the transaction).
     *
     * Emits a {CandidateAdded} event.
     */
    function addCandidate(
        string memory _name,
        string memory _party
    ) public onlyAdmin {
        // The new candidate's ID equals the current array length (0-indexed).
        uint256 candidateId = candidates.length;

        // Push the new candidate with an initial vote count of zero.
        candidates.push(
            Candidate({
                id: candidateId,
                name: _name,
                party: _party,
                voteCount: 0
            })
        );

        // Notify off-chain listeners (backend / frontend) about the new candidate.
        emit CandidateAdded(candidateId, _name, _party);
    }

    // =========================================================================
    //                          VOTING FUNCTIONS
    // =========================================================================

    /**
     * @notice Casts a vote for the candidate identified by `_candidateId`.
     * @dev    Each address may vote exactly once. The function updates both the
     *         candidate's `voteCount` and the global `totalVotes` counter.
     * @param _candidateId The zero-based index of the candidate to vote for.
     *
     * Requirements:
     *  - The caller must not have voted previously (`hasVoted[msg.sender]` is false).
     *  - `_candidateId` must reference a valid candidate (< candidates.length).
     *
     * Emits a {VoteCast} event.
     */
    function vote(uint256 _candidateId) public {
        // Prevent double-voting: each wallet address may only vote once.
        require(!hasVoted[msg.sender], "Voting: you have already voted");

        // Validate that the candidate ID is within bounds.
        require(
            _candidateId < candidates.length,
            "Voting: invalid candidate ID"
        );

        // Mark the caller as having voted BEFORE making state changes
        // (checks-effects-interactions pattern to prevent re-entrancy).
        hasVoted[msg.sender] = true;

        // Increment the chosen candidate's vote tally.
        candidates[_candidateId].voteCount += 1;

        // Increment the global vote counter.
        totalVotes += 1;

        // Emit an event so off-chain systems can react in real time.
        emit VoteCast(msg.sender, _candidateId);
    }

    // =========================================================================
    //                          VIEW / GETTER FUNCTIONS
    // =========================================================================

    /**
     * @notice Returns full details of a single candidate.
     * @param _candidateId The zero-based index of the candidate.
     * @return id        The candidate's sequential ID.
     * @return name      The candidate's display name.
     * @return party     The candidate's political party.
     * @return voteCount The number of votes this candidate has received.
     *
     * Requirements:
     *  - `_candidateId` must be a valid index (< candidates.length).
     */
    function getCandidate(
        uint256 _candidateId
    ) public view returns (uint256, string memory, string memory, uint256) {
        require(
            _candidateId < candidates.length,
            "Voting: invalid candidate ID"
        );

        Candidate storage c = candidates[_candidateId];
        return (c.id, c.name, c.party, c.voteCount);
    }

    /**
     * @notice Returns the total number of registered candidates.
     * @return The length of the `candidates` array.
     */
    function getCandidateCount() public view returns (uint256) {
        return candidates.length;
    }

    /**
     * @notice Returns the current vote count for a specific candidate.
     * @param _candidateId The zero-based index of the candidate.
     * @return The number of votes the candidate has received.
     *
     * Requirements:
     *  - `_candidateId` must be a valid index (< candidates.length).
     */
    function getVotes(uint256 _candidateId) public view returns (uint256) {
        require(
            _candidateId < candidates.length,
            "Voting: invalid candidate ID"
        );
        return candidates[_candidateId].voteCount;
    }

    /**
     * @notice Determines the candidate with the highest number of votes.
     * @dev    In the event of a tie, the candidate who was registered first
     *         (lower index) wins. If no candidates exist, the function reverts.
     * @return winnerId  The ID of the winning candidate.
     * @return name      The winner's display name.
     * @return party     The winner's political party.
     * @return voteCount The winner's total vote count.
     */
    function getWinner()
        public
        view
        returns (
            uint256 winnerId,
            string memory name,
            string memory party,
            uint256 voteCount
        )
    {
        // There must be at least one candidate to determine a winner.
        require(candidates.length > 0, "Voting: no candidates registered");

        // Start by assuming the first candidate is the winner.
        uint256 maxVotes = candidates[0].voteCount;
        uint256 winnerIndex = 0;

        // Iterate through remaining candidates to find the one with the most votes.
        for (uint256 i = 1; i < candidates.length; i++) {
            if (candidates[i].voteCount > maxVotes) {
                maxVotes = candidates[i].voteCount;
                winnerIndex = i;
            }
        }

        // Return the winner's full details.
        Candidate storage winner = candidates[winnerIndex];
        return (winner.id, winner.name, winner.party, winner.voteCount);
    }

    /**
     * @notice Checks whether a specific address has already voted.
     * @param _voter The Ethereum address to query.
     * @return True if the address has voted, false otherwise.
     */
    function hasUserVoted(address _voter) public view returns (bool) {
        return hasVoted[_voter];
    }
}
