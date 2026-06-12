package com.voting.service;

import com.voting.dto.CandidateRequest;
import com.voting.entity.Candidate;
import com.voting.entity.Election;
import com.voting.enums.ElectionStatus;
import com.voting.exception.ApiException;
import com.voting.repository.CandidateRepository;
import com.voting.repository.ElectionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 * Service class handling candidate management.
 */
@Service
public class CandidateService {

    private final CandidateRepository candidateRepository;
    private final ElectionRepository electionRepository;

    public CandidateService(CandidateRepository candidateRepository, ElectionRepository electionRepository) {
        this.candidateRepository = candidateRepository;
        this.electionRepository = electionRepository;
    }

    /**
     * Add a candidate to an upcoming election (Admin only).
     */
    public Candidate addCandidate(String electionId, CandidateRequest request) {
        Election election = electionRepository.findById(electionId)
                .orElseThrow(() -> new ApiException("Election not found.", HttpStatus.NOT_FOUND));

        // Allow adding candidates only if the election has not started or ended
        if (election.getStatus() == ElectionStatus.ENDED) {
            throw new ApiException("Cannot add candidate to an ended election.", HttpStatus.BAD_REQUEST);
        }

        Candidate candidate = new Candidate();
        candidate.setElectionId(election.getId());
        candidate.setName(request.getName());
        candidate.setParty(request.getParty());
        candidate.setPhotoUrl(request.getPhotoUrl());

        return candidateRepository.save(candidate);
    }

    /**
     * Retrieve all candidates registered for an election.
     */
    public List<Candidate> getCandidatesByElection(String electionId) {
        return candidateRepository.findByElectionId(electionId);
    }
}
