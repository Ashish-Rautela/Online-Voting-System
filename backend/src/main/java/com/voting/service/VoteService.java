package com.voting.service;

import com.voting.dto.VoteRequest;
import com.voting.entity.Candidate;
import com.voting.entity.Election;
import com.voting.entity.User;
import com.voting.entity.Vote;
import com.voting.enums.ElectionStatus;
import com.voting.exception.ApiException;
import com.voting.repository.CandidateRepository;
import com.voting.repository.ElectionRepository;
import com.voting.repository.UserRepository;
import com.voting.repository.VoteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 * Service class handling voting logic and audits.
 */
@Service
public class VoteService {

    private final VoteRepository voteRepository;
    private final UserRepository userRepository;
    private final ElectionRepository electionRepository;
    private final CandidateRepository candidateRepository;

    public VoteService(VoteRepository voteRepository,
                       UserRepository userRepository,
                       ElectionRepository electionRepository,
                       CandidateRepository candidateRepository) {
        this.voteRepository = voteRepository;
        this.userRepository = userRepository;
        this.electionRepository = electionRepository;
        this.candidateRepository = candidateRepository;
    }

    /**
     * Records a vote in the database.
     * Validates that the election is active, the voter has not voted in this election yet,
     * and links the transaction hash from the blockchain.
     */
    public Vote castVote(String userEmail, VoteRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ApiException("User not found.", HttpStatus.NOT_FOUND));

        Election election = electionRepository.findById(request.getElectionId())
                .orElseThrow(() -> new ApiException("Election not found.", HttpStatus.NOT_FOUND));

        // Enforce active status
        if (election.getStatus() != ElectionStatus.ACTIVE) {
            throw new ApiException("Voting is only allowed for active elections.", HttpStatus.BAD_REQUEST);
        }

        // Prevent double voting in DB
        if (voteRepository.countByUserIdAndElectionId(user.getId(), election.getId()) > 0) {
            throw new ApiException("You have already voted in this election.", HttpStatus.BAD_REQUEST);
        }

        Candidate candidate = candidateRepository.findById(request.getCandidateId())
                .orElseThrow(() -> new ApiException("Candidate not found.", HttpStatus.NOT_FOUND));

        // Double check candidate belongs to this election
        if (!candidate.getElectionId().equals(election.getId())) {
            throw new ApiException("Candidate does not belong to this election.", HttpStatus.BAD_REQUEST);
        }

        Vote vote = new Vote();
        vote.setUser(user);
        vote.setElection(election);
        vote.setCandidate(candidate);
        vote.setTransactionHash(request.getTransactionHash());

        return voteRepository.save(vote);
    }

    /**
     * Check if a user has already voted in a specific election.
     */
    public boolean hasUserVoted(String userEmail, String electionId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ApiException("User not found.", HttpStatus.NOT_FOUND));

        return voteRepository.countByUserIdAndElectionId(user.getId(), electionId) > 0;
    }

    /**
     * Get all vote audits for an election (primarily for audit trail / tx hash verification).
     */
    public List<Vote> getVotesByElection(String electionId) {
        return voteRepository.findByElectionId(electionId);
    }

    /**
     * Count total votes cast for a candidate.
     */
    public long getVoteCountByCandidate(String candidateId) {
        return voteRepository.countByCandidateId(candidateId);
    }
}
