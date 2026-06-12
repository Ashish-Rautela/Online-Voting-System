/**
 * =============================================================================
 * CandidateCard Component - Candidate Display Card
 * =============================================================================
 * 
 * Purpose:
 *   Renders an individual candidate card for use in both the voter dashboard
 *   (with voting capability) and the admin dashboard (display only).
 *   Shows candidate photo/initials, name, party affiliation, and a vote button.
 * 
 * Features:
 *   - Photo display: Shows candidate photo if URL provided, otherwise displays
 *     initials in a colored circle (first letter of first two name words)
 *   - Vote button states: "Cast Vote" (active), "Voted ✓" (already voted),
 *     "Voting Closed" (disabled/election not active)
 *   - Professional card design with hover effect
 * 
 * Props:
 *   - candidate: Object with { id, name, party, photoUrl }
 *   - onVote: Function called with candidate ID when vote button is clicked
 *   - disabled: Boolean to disable voting (wallet not connected or election ended)
 *   - voted: Boolean indicating if user has already voted
 * 
 * =============================================================================
 */

import React from 'react';

/**
 * Extracts initials from a candidate's full name.
 * Takes the first letter of up to two words in the name.
 * 
 * Examples:
 *   "Rajesh Kumar" → "RK"
 *   "Priya" → "P"
 *   "Amit Kumar Singh" → "AK"
 * 
 * @param {string} name - The candidate's full name
 * @returns {string} One or two character initials, uppercase
 */
const getInitials = (name) => {
  if (!name) return '?';

  // Split name into words and take first letter of first two words
  const words = name.trim().split(/\s+/);
  const initials = words
    .slice(0, 2) // Take at most 2 words
    .map((word) => word.charAt(0).toUpperCase()) // Get first letter
    .join('');

  return initials;
};

/**
 * CandidateCard Component
 * 
 * Displays a candidate's information in a card format with voting capability.
 * The card adapts its button state based on voting eligibility.
 * 
 * @param {Object} props - Component props
 * @param {Object} props.candidate - Candidate data { id, name, party, photoUrl }
 * @param {Function} props.onVote - Callback function when vote is cast
 * @param {boolean} props.disabled - Whether voting is disabled (wallet issue, etc.)
 * @param {boolean} props.voted - Whether the user has already voted
 * @returns {JSX.Element} The candidate card component
 */
const CandidateCard = ({ candidate, onVote, disabled = false, voted = false }) => {
  /**
   * Determine the button class and text based on voting state.
   * Priority: voted > disabled > can vote
   */
  const getButtonConfig = () => {
    if (voted) {
      return {
        className: 'btn-vote voted',
        text: 'Voted ✓',
        isDisabled: true,
      };
    }
    if (disabled) {
      return {
        className: 'btn-vote disabled',
        text: 'Voting Closed',
        isDisabled: true,
      };
    }
    return {
      className: 'btn-vote can-vote',
      text: '🗳️ Cast Vote',
      isDisabled: false,
    };
  };

  const buttonConfig = getButtonConfig();

  return (
    <div className="candidate-card" role="article" aria-label={`Candidate: ${candidate.name}`}>
      {/* ── Card Body - Candidate Information ──────────────────────────── */}
      <div className="candidate-card-body">
        {/* 
          Candidate Photo / Initials Avatar
          If a photoUrl is provided, display the photo.
          Otherwise, show initials in a colored circle.
        */}
        <div className="candidate-photo" aria-hidden="true">
          {candidate.photoUrl ? (
            <img
              src={candidate.photoUrl}
              alt={`Photo of ${candidate.name}`}
              onError={(e) => {
                // If image fails to load, show initials instead
                e.target.style.display = 'none';
                e.target.parentNode.textContent = getInitials(candidate.name);
              }}
            />
          ) : (
            /* Show initials when no photo is available */
            getInitials(candidate.name)
          )}
        </div>

        {/* Candidate Name */}
        <h3 className="candidate-name">{candidate.name}</h3>

        {/* Candidate Party Affiliation */}
        <p className="candidate-party">{candidate.party}</p>
      </div>

      {/* ── Card Footer - Vote Button ─────────────────────────────────── */}
      <div className="candidate-card-footer">
        <button
          className={buttonConfig.className}
          onClick={() => !buttonConfig.isDisabled && onVote(candidate.id)}
          disabled={buttonConfig.isDisabled}
          aria-label={
            voted
              ? `Already voted for ${candidate.name}`
              : disabled
              ? 'Voting is currently closed'
              : `Cast vote for ${candidate.name}`
          }
        >
          {buttonConfig.text}
        </button>
      </div>
    </div>
  );
};

export default CandidateCard;
