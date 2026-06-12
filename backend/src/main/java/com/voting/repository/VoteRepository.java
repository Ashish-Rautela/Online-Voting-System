package com.voting.repository;

import com.voting.entity.Vote;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * MongoDB Repository for Vote document.
 */
@Repository
public interface VoteRepository extends MongoRepository<Vote, String> {

    @Query(value = "{'user.$id': ?0, 'election.$id': ?1}", count = true)
    long countByUserIdAndElectionId(String userId, String electionId);

    @Query("{'election.$id': ?0}")
    List<Vote> findByElectionId(String electionId);

    @Query(value = "{'candidate.$id': ?0}", count = true)
    long countByCandidateId(String candidateId);
}
