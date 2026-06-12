package com.voting.controller;

import com.voting.dto.ElectionRequest;
import com.voting.entity.Election;
import com.voting.service.ElectionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

/**
 * REST Controller for managing elections.
 */
@RestController
@RequestMapping("/api/elections")
public class ElectionController {

    private final ElectionService electionService;

    public ElectionController(ElectionService electionService) {
        this.electionService = electionService;
    }

    /**
     * POST /api/elections
     * Create a new election (Admin only).
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Election> createElection(@Valid @RequestBody ElectionRequest request) {
        Election election = electionService.createElection(request);
        return ResponseEntity.ok(election);
    }

    /**
     * PUT /api/elections/{id}/start
     * Start an election and associate its smart contract address (Admin only).
     */
    @PutMapping("/{id}/start")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Election> startElection(
            @PathVariable String id, 
            @RequestBody Map<String, String> requestBody) {
        String contractAddress = requestBody.get("contractAddress");
        Election election = electionService.startElection(id, contractAddress);
        return ResponseEntity.ok(election);
    }

    /**
     * PUT /api/elections/{id}/stop
     * Stop/End an election (Admin only).
     */
    @PutMapping("/{id}/stop")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Election> stopElection(@PathVariable String id) {
        Election election = electionService.stopElection(id);
        return ResponseEntity.ok(election);
    }

    /**
     * GET /api/elections
     * Get all elections (Voter and Admin).
     */
    @GetMapping
    public ResponseEntity<List<Election>> getAllElections() {
        List<Election> elections = electionService.getAllElections();
        return ResponseEntity.ok(elections);
    }

    /**
     * GET /api/elections/active
     * Get only active elections open for voting.
     */
    @GetMapping("/active")
    public ResponseEntity<List<Election>> getActiveElections() {
        List<Election> elections = electionService.getActiveElections();
        return ResponseEntity.ok(elections);
    }

    /**
     * GET /api/elections/{id}
     * Get election details by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Election> getElectionById(@PathVariable String id) {
        Election election = electionService.getElectionById(id);
        return ResponseEntity.ok(election);
    }
}
