package com.voting.controller;

import com.voting.dto.VoteRequest;
import com.voting.entity.Vote;
import com.voting.service.VoteService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/**
 * REST Controller for voting operations and auditing.
 */
@RestController
@RequestMapping("/api/votes")
public class VoteController {

    private final VoteService voteService;

    public VoteController(VoteService voteService) {
        this.voteService = voteService;
    }

    /**
     * POST /api/votes
     * Cast a vote. The user identity is extracted from the JWT token in SecurityContext.
     */
    @PostMapping
    public ResponseEntity<Vote> castVote(@Valid @RequestBody VoteRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String userEmail = auth.getName(); // Extracts email from JWT claims
        
        Vote vote = voteService.castVote(userEmail, request);
        return ResponseEntity.ok(vote);
    }

    /**
     * GET /api/votes/check/{electionId}
     * Check if the currently authenticated user has voted in a specific election.
     */
    @GetMapping("/check/{electionId}")
    public ResponseEntity<Boolean> checkVoted(@PathVariable String electionId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String userEmail = auth.getName();
        
        boolean hasVoted = voteService.hasUserVoted(userEmail, electionId);
        return ResponseEntity.ok(hasVoted);
    }

    /**
     * GET /api/votes/election/{electionId}
     * Get all vote records (audits) for a specific election.
     */
    @GetMapping("/election/{electionId}")
    public ResponseEntity<List<Vote>> getVotesByElection(@PathVariable String electionId) {
        List<Vote> votes = voteService.getVotesByElection(electionId);
        return ResponseEntity.ok(votes);
    }

    /**
     * GET /api/votes/count/{candidateId}
     * Get the total vote count for a specific candidate.
     */
    @GetMapping("/count/{candidateId}")
    public ResponseEntity<Long> getVoteCount(@PathVariable String candidateId) {
        long count = voteService.getVoteCountByCandidate(candidateId);
        return ResponseEntity.ok(count);
    }
}
