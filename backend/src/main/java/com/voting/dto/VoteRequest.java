package com.voting.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Data Transfer Object for casting a vote.
 */
public class VoteRequest {

    @NotBlank(message = "Election ID is required")
    private String electionId;

    @NotBlank(message = "Candidate ID is required")
    private String candidateId;

    @NotBlank(message = "Blockchain transaction hash is required")
    private String transactionHash;

    private String walletAddress;

    // Constructors
    public VoteRequest() {}

    public VoteRequest(String electionId, String candidateId, String transactionHash, String walletAddress) {
        this.electionId = electionId;
        this.candidateId = candidateId;
        this.transactionHash = transactionHash;
        this.walletAddress = walletAddress;
    }

    // Getters and Setters
    public String getElectionId() {
        return electionId;
    }

    public void setElectionId(String electionId) {
        this.electionId = electionId;
    }

    public String getCandidateId() {
        return candidateId;
    }

    public void setCandidateId(String candidateId) {
        this.candidateId = candidateId;
    }

    public String getTransactionHash() {
        return transactionHash;
    }

    public void setTransactionHash(String transactionHash) {
        this.transactionHash = transactionHash;
    }

    public String getWalletAddress() {
        return walletAddress;
    }

    public void setWalletAddress(String walletAddress) {
        this.walletAddress = walletAddress;
    }
}
