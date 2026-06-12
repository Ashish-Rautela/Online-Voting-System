/**
 * Voting.test.js – Comprehensive Test Suite for the Voting Smart Contract
 * ========================================================================
 *
 * Run with:  npx hardhat test
 *
 * This test file covers:
 *   1. Deployment       – admin is set to the deployer's address.
 *   2. addCandidate     – only the admin can add candidates.
 *   3. vote             – voters can cast a single vote; double-voting is blocked.
 *   4. getCandidate     – returns correct candidate data.
 *   5. getWinner        – identifies the candidate with the most votes.
 *
 * Testing strategy:
 *   - "Happy path" tests verify expected behaviour.
 *   - "Negative path" tests ensure proper revert messages on misuse.
 *   - Events are checked via `expect(...).to.emit(...)`.
 */

const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Voting Contract", function () {
  // -------------------------------------------------------------------------
  // Shared variables – populated in beforeEach
  // -------------------------------------------------------------------------
  let Voting;          // Contract factory
  let voting;          // Deployed contract instance
  let admin;           // Signer – deployer / admin
  let voter1;          // Signer – first voter
  let voter2;          // Signer – second voter
  let nonAdmin;        // Signer – used to test access control

  /**
   * beforeEach: Deploy a fresh Voting contract before every test so that
   * tests are fully isolated from one another.
   */
  beforeEach(async function () {
    // Retrieve test accounts provided by Hardhat's local network.
    [admin, voter1, voter2, nonAdmin] = await ethers.getSigners();

    // Compile and deploy the Voting contract.
    Voting = await ethers.getContractFactory("Voting");
    voting = await Voting.deploy();
    await voting.waitForDeployment();
  });

  // =========================================================================
  //  1. DEPLOYMENT TESTS
  // =========================================================================
  describe("Deployment", function () {
    it("should set the deployer as admin", async function () {
      // The constructor sets admin = msg.sender, which should be `admin`.
      expect(await voting.admin()).to.equal(admin.address);
    });

    it("should initialise totalVotes to zero", async function () {
      expect(await voting.totalVotes()).to.equal(0);
    });

    it("should start with zero candidates", async function () {
      expect(await voting.getCandidateCount()).to.equal(0);
    });
  });

  // =========================================================================
  //  2. ADD CANDIDATE TESTS
  // =========================================================================
  describe("addCandidate", function () {
    it("should allow admin to add a candidate", async function () {
      // Admin adds a candidate and we verify the event is emitted.
      await expect(voting.addCandidate("Alice Johnson", "Democratic"))
        .to.emit(voting, "CandidateAdded")
        .withArgs(0, "Alice Johnson", "Democratic");

      // Verify the candidate count increased.
      expect(await voting.getCandidateCount()).to.equal(1);
    });

    it("should assign sequential IDs to candidates", async function () {
      await voting.addCandidate("Alice Johnson", "Democratic");
      await voting.addCandidate("Bob Smith", "Republican");

      // First candidate should have ID 0, second should have ID 1.
      const [id0] = await voting.getCandidate(0);
      const [id1] = await voting.getCandidate(1);

      expect(id0).to.equal(0);
      expect(id1).to.equal(1);
    });

    it("should NOT allow non-admin to add a candidate", async function () {
      // Connect as nonAdmin and attempt to add a candidate.
      await expect(
        voting.connect(nonAdmin).addCandidate("Mallory", "Independent")
      ).to.be.revertedWith("Voting: caller is not the admin");
    });
  });

  // =========================================================================
  //  3. VOTING TESTS
  // =========================================================================
  describe("vote", function () {
    beforeEach(async function () {
      // Pre-register two candidates for all voting tests.
      await voting.addCandidate("Alice Johnson", "Democratic");
      await voting.addCandidate("Bob Smith", "Republican");
    });

    it("should allow a voter to cast a vote", async function () {
      // voter1 votes for candidate 0 (Alice).
      await expect(voting.connect(voter1).vote(0))
        .to.emit(voting, "VoteCast")
        .withArgs(voter1.address, 0);

      // Verify vote was recorded.
      expect(await voting.getVotes(0)).to.equal(1);
      expect(await voting.totalVotes()).to.equal(1);
    });

    it("should mark the voter as having voted", async function () {
      await voting.connect(voter1).vote(0);

      // hasUserVoted should now return true for voter1.
      expect(await voting.hasUserVoted(voter1.address)).to.equal(true);
    });

    it("should NOT allow a voter to vote twice", async function () {
      // First vote succeeds.
      await voting.connect(voter1).vote(0);

      // Second vote from the same address should revert.
      await expect(
        voting.connect(voter1).vote(1)
      ).to.be.revertedWith("Voting: you have already voted");
    });

    it("should revert when voting for an invalid candidate ID", async function () {
      // There are only 2 candidates (IDs 0 and 1), so ID 99 is invalid.
      await expect(
        voting.connect(voter1).vote(99)
      ).to.be.revertedWith("Voting: invalid candidate ID");
    });

    it("should allow multiple distinct voters to vote", async function () {
      await voting.connect(voter1).vote(0); // Alice gets 1 vote
      await voting.connect(voter2).vote(1); // Bob gets 1 vote

      expect(await voting.getVotes(0)).to.equal(1);
      expect(await voting.getVotes(1)).to.equal(1);
      expect(await voting.totalVotes()).to.equal(2);
    });
  });

  // =========================================================================
  //  4. getCandidate TESTS
  // =========================================================================
  describe("getCandidate", function () {
    it("should return correct candidate data", async function () {
      await voting.addCandidate("Alice Johnson", "Democratic");

      const [id, name, party, voteCount] = await voting.getCandidate(0);

      expect(id).to.equal(0);
      expect(name).to.equal("Alice Johnson");
      expect(party).to.equal("Democratic");
      expect(voteCount).to.equal(0);
    });

    it("should revert for an invalid candidate ID", async function () {
      await expect(voting.getCandidate(0)).to.be.revertedWith(
        "Voting: invalid candidate ID"
      );
    });
  });

  // =========================================================================
  //  5. getWinner TESTS
  // =========================================================================
  describe("getWinner", function () {
    it("should return the candidate with the most votes", async function () {
      // Register two candidates.
      await voting.addCandidate("Alice Johnson", "Democratic");
      await voting.addCandidate("Bob Smith", "Republican");

      // Give Alice 2 votes and Bob 1 vote.
      await voting.connect(voter1).vote(0); // Alice
      await voting.connect(voter2).vote(0); // Alice (different voter)
      // Note: admin votes for Bob.
      await voting.connect(admin).vote(1);  // Bob

      // Alice should be the winner with 2 votes.
      const [winnerId, name, party, voteCount] = await voting.getWinner();

      expect(winnerId).to.equal(0);
      expect(name).to.equal("Alice Johnson");
      expect(party).to.equal("Democratic");
      expect(voteCount).to.equal(2);
    });

    it("should revert when no candidates are registered", async function () {
      await expect(voting.getWinner()).to.be.revertedWith(
        "Voting: no candidates registered"
      );
    });

    it("should return the first candidate in case of a tie", async function () {
      await voting.addCandidate("Alice Johnson", "Democratic");
      await voting.addCandidate("Bob Smith", "Republican");

      // Each candidate gets exactly 1 vote → tie.
      await voting.connect(voter1).vote(0); // Alice
      await voting.connect(voter2).vote(1); // Bob

      // Alice was registered first (index 0), so she wins the tie.
      const [winnerId, name] = await voting.getWinner();
      expect(winnerId).to.equal(0);
      expect(name).to.equal("Alice Johnson");
    });
  });

  // =========================================================================
  //  6. hasUserVoted TESTS
  // =========================================================================
  describe("hasUserVoted", function () {
    it("should return false for a voter who has not voted", async function () {
      expect(await voting.hasUserVoted(voter1.address)).to.equal(false);
    });

    it("should return true after the voter has voted", async function () {
      await voting.addCandidate("Alice Johnson", "Democratic");
      await voting.connect(voter1).vote(0);

      expect(await voting.hasUserVoted(voter1.address)).to.equal(true);
    });
  });
});
