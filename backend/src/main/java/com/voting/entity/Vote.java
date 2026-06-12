package com.voting.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

/**
 * MongoDB Document representing a Vote.
 * Records which user voted, for which candidate, and in which election.
 * Stores the blockchain transaction hash for verification.
 * 
 * CompoundIndex enforces a unique constraint (one vote per user per election).
 */
@Document(collection = "votes")
@CompoundIndex(name = "uq_user_election", def = "{'user': 1, 'election': 1}", unique = true)
public class Vote {

    @Id
    private String id;

    @DBRef
    private User user;

    @DBRef
    private Election election;

    @DBRef
    private Candidate candidate;

    private String transactionHash;
    private LocalDateTime votedAt;

    // Default Constructor
    public Vote() {
        this.votedAt = LocalDateTime.now();
    }

    // Parameterized Constructor
    public Vote(User user, Election election, Candidate candidate, String transactionHash) {
        this.user = user;
        this.election = election;
        this.candidate = candidate;
        this.transactionHash = transactionHash;
        this.votedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Election getElection() {
        return election;
    }

    public void setElection(Election election) {
        this.election = election;
    }

    public Candidate getCandidate() {
        return candidate;
    }

    public void setCandidate(Candidate candidate) {
        this.candidate = candidate;
    }

    public String getTransactionHash() {
        return transactionHash;
    }

    public void setTransactionHash(String transactionHash) {
        this.transactionHash = transactionHash;
    }

    public LocalDateTime getVotedAt() {
        return votedAt;
    }

    public void setVotedAt(LocalDateTime votedAt) {
        this.votedAt = votedAt;
    }
}
