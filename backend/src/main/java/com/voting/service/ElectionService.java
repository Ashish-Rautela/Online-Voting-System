package com.voting.service;

import com.voting.dto.ElectionRequest;
import com.voting.entity.Election;
import com.voting.enums.ElectionStatus;
import com.voting.exception.ApiException;
import com.voting.repository.ElectionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 * Service class handling election lifecycle and management.
 */
@Service
public class ElectionService {

    private final ElectionRepository electionRepository;

    public ElectionService(ElectionRepository electionRepository) {
        this.electionRepository = electionRepository;
    }

    /**
     * Create an upcoming election (Admin only).
     */
    public Election createElection(ElectionRequest request) {
        if (request.getStartDate().isAfter(request.getEndDate())) {
            throw new ApiException("Start date cannot be after end date.", HttpStatus.BAD_REQUEST);
        }

        Election election = new Election();
        election.setTitle(request.getTitle());
        election.setDescription(request.getDescription());
        election.setStartDate(request.getStartDate());
        election.setEndDate(request.getEndDate());
        election.setStatus(ElectionStatus.UPCOMING);

        return electionRepository.save(election);
    }

    /**
     * Start the election by deploying its smart contract (Admin only).
     */
    public Election startElection(String id, String contractAddress) {
        Election election = electionRepository.findById(id)
                .orElseThrow(() -> new ApiException("Election not found.", HttpStatus.NOT_FOUND));

        if (election.getStatus() != ElectionStatus.UPCOMING) {
            throw new ApiException("Only upcoming elections can be started.", HttpStatus.BAD_REQUEST);
        }

        election.setContractAddress(contractAddress);
        election.setStatus(ElectionStatus.ACTIVE);

        return electionRepository.save(election);
    }

    /**
     * Stop/End the election (Admin only).
     */
    public Election stopElection(String id) {
        Election election = electionRepository.findById(id)
                .orElseThrow(() -> new ApiException("Election not found.", HttpStatus.NOT_FOUND));

        if (election.getStatus() != ElectionStatus.ACTIVE) {
            throw new ApiException("Only active elections can be stopped.", HttpStatus.BAD_REQUEST);
        }

        election.setStatus(ElectionStatus.ENDED);

        return electionRepository.save(election);
    }

    /**
     * Retrieve all elections in the database.
     */
    public List<Election> getAllElections() {
        return electionRepository.findAll();
    }

    /**
     * Retrieve only active elections open for voting.
     */
    public List<Election> getActiveElections() {
        return electionRepository.findByStatus(ElectionStatus.ACTIVE);
    }

    /**
     * Retrieve an election by its ID.
     */
    public Election getElectionById(String id) {
        return electionRepository.findById(id)
                .orElseThrow(() -> new ApiException("Election not found.", HttpStatus.NOT_FOUND));
    }
}
