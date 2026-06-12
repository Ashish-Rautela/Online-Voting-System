package com.voting.enums;

/**
 * Enumeration representing the states of an election lifecycle.
 * 
 * UPCOMING: Election created but not yet open for voting.
 * ACTIVE: Election is ongoing, and voters can cast their votes on-chain.
 * ENDED: Election is closed. No new votes can be cast. Results are finalized.
 */
public enum ElectionStatus {
    UPCOMING,
    ACTIVE,
    ENDED
}
