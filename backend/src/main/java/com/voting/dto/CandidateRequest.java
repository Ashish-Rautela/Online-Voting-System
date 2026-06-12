package com.voting.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Data Transfer Object for adding a candidate.
 */
public class CandidateRequest {

    @NotBlank(message = "Candidate name is required")
    private String name;

    @NotBlank(message = "Party name is required")
    private String party;

    private String photoUrl;

    // Constructors
    public CandidateRequest() {}

    public CandidateRequest(String name, String party, String photoUrl) {
        this.name = name;
        this.party = party;
        this.photoUrl = photoUrl;
    }

    // Getters and Setters
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getParty() {
        return party;
    }

    public void setParty(String party) {
        this.party = party;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }
}
