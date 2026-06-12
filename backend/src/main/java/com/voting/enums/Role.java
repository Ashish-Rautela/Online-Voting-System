package com.voting.enums;

/**
 * Enumeration representing user security roles.
 * 
 * ADMIN: System administrator who creates elections, candidates, and starts/stops elections.
 * VOTER: General public user who registers, logs in, connects MetaMask, and casts votes.
 */
public enum Role {
    ADMIN,
    VOTER
}
