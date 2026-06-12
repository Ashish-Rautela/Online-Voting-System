package com.voting.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * MongoDB Document representing a Candidate.
 * Candidates are linked to a specific election via electionId.
 */
@Document(collection = "candidates")
public class Candidate {

    @Id
    private String id;

    private String electionId;
    private String name;
    private String party;
    private String photoUrl;

    // Default Constructor
    public Candidate() {}

    // Parameterized Constructor
    public Candidate(String electionId, String name, String party, String photoUrl) {
        this.electionId = electionId;
        this.name = name;
        this.party = party;
        this.photoUrl = photoUrl;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getElectionId() {
        return electionId;
    }

    public void setElectionId(String electionId) {
        this.electionId = electionId;
    }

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
