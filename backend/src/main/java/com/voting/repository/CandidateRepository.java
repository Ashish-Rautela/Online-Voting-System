package com.voting.repository;

import com.voting.entity.Candidate;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * MongoDB Repository for Candidate document.
 */
@Repository
public interface CandidateRepository extends MongoRepository<Candidate, String> {

    List<Candidate> findByElectionId(String electionId);
}
