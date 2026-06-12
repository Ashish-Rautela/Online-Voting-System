package com.voting.controller;

import com.voting.dto.CandidateRequest;
import com.voting.entity.Candidate;
import com.voting.service.CandidateService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/**
 * REST Controller for managing candidates within elections.
 */
@RestController
@RequestMapping("/api/elections/{electionId}/candidates")
public class CandidateController {

    private final CandidateService candidateService;

    public CandidateController(CandidateService candidateService) {
        this.candidateService = candidateService;
    }

    /**
     * POST /api/elections/{electionId}/candidates
     * Add a candidate to an election (Admin only).
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Candidate> addCandidate(
            @PathVariable String electionId, 
            @Valid @RequestBody CandidateRequest request) {
        Candidate candidate = candidateService.addCandidate(electionId, request);
        return ResponseEntity.ok(candidate);
    }

    /**
     * GET /api/elections/{electionId}/candidates
     * Get all candidates for a specific election.
     */
    @GetMapping
    public ResponseEntity<List<Candidate>> getCandidates(@PathVariable String electionId) {
        List<Candidate> candidates = candidateService.getCandidatesByElection(electionId);
        return ResponseEntity.ok(candidates);
    }
}
