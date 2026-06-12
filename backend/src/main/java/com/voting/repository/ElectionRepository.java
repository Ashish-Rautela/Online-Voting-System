package com.voting.repository;

import com.voting.entity.Election;
import com.voting.enums.ElectionStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * MongoDB Repository for Election document.
 */
@Repository
public interface ElectionRepository extends MongoRepository<Election, String> {

    List<Election> findByStatus(ElectionStatus status);
}
