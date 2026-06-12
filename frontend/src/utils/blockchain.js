/**
 * blockchain.js - Local Blockchain Utility Module (Zero-MetaMask Mode)
 *
 * This module connects directly to the local Hardhat blockchain node running at
 * http://localhost:8545. It uses an ethers.js JsonRpcProvider and signs all
 * transactions programmatically using user private keys stored in the database.
 * No MetaMask browser extension is required.
 */

import VotingContract from '../contracts/Voting.json';
import { ethers } from 'ethers';

const ABI = VotingContract.abi;
const BYTECODE = VotingContract.bytecode;

// The deterministic private key of Hardhat Account #0 (Admin account)
const ADMIN_PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const LOCAL_RPC_URL = "http://localhost:8545";

/**
 * Get the local Ethereum JSON-RPC provider.
 */
export const getLocalProvider = () => {
  return new ethers.JsonRpcProvider(LOCAL_RPC_URL);
};

/**
 * Get a local signer (Wallet instance) for a given private key.
 */
export const getLocalSigner = (privateKey) => {
  const provider = getLocalProvider();
  return new ethers.Wallet(privateKey, provider);
};

/**
 * Get the admin signer.
 */
export const getAdminSigner = () => {
  return getLocalSigner(ADMIN_PRIVATE_KEY);
};

/**
 * Faucet Utility: Fund a newly generated voter wallet address with gas money (0.1 ETH)
 * so it can execute transactions. Funded directly from the admin account.
 */
export const fundWallet = async (toAddress) => {
  try {
    const adminSigner = getAdminSigner();
    
    // Transfer 0.1 ETH to the target voter wallet address
    const tx = await adminSigner.sendTransaction({
      to: toAddress,
      value: ethers.parseEther("0.1")
    });
    
    // Wait for the transaction to be mined locally
    await tx.wait();
    console.log(`Faucet: Funded 0.1 ETH to ${toAddress}. Tx Hash: ${tx.hash}`);
    return tx.hash;
  } catch (error) {
    console.error("Faucet funding failed:", error);
    throw new Error(`Failed to fund local wallet: ${error.message}`);
  }
};

/**
 * Get an instance of the Voting contract at the specified address,
 * bound to a specific signer.
 */
export const getContract = (contractAddress, signer) => {
  return new ethers.Contract(contractAddress, ABI, signer);
};

/**
 * Deploy a new Voting smart contract instance using the admin signer.
 */
export const deployContract = async () => {
  try {
    const adminSigner = getAdminSigner();
    const factory = new ethers.ContractFactory(ABI, BYTECODE, adminSigner);
    
    const contract = await factory.deploy();
    await contract.waitForDeployment();
    
    const contractAddress = await contract.getAddress();
    return contractAddress;
  } catch (error) {
    throw new Error(`Failed to deploy contract: ${error.message}`);
  }
};

/**
 * Add a candidate to the blockchain contract instance.
 * Executed by the admin signer.
 */
export const addCandidateToBlockchain = async (contractAddress, name, party) => {
  try {
    const adminSigner = getAdminSigner();
    const contract = getContract(contractAddress, adminSigner);
    
    const tx = await contract.addCandidate(name, party);
    await tx.wait();
    return tx.hash;
  } catch (error) {
    throw new Error(`Failed to add candidate to blockchain: ${error.message}`);
  }
};

/**
 * Cast a vote for a candidate.
 * Signed by the voter's local signer.
 */
export const voteOnBlockchain = async (contractAddress, candidateId, voterPrivateKey) => {
  try {
    const voterSigner = getLocalSigner(voterPrivateKey);
    const contract = getContract(contractAddress, voterSigner);
    
    const tx = await contract.vote(candidateId);
    await tx.wait();
    return tx.hash;
  } catch (error) {
    throw new Error(`Failed to cast vote on blockchain: ${error.message}`);
  }
};

/**
 * Retrieve candidates list from the contract.
 * Uses the admin signer for read-only access.
 */
export const getCandidatesFromBlockchain = async (contractAddress) => {
  try {
    const adminSigner = getAdminSigner();
    const contract = getContract(contractAddress, adminSigner);
    
    const count = await contract.getCandidateCount();
    const candidates = [];
    
    for (let i = 0; i < Number(count); i++) {
      const result = await contract.getCandidate(i);
      candidates.push({
        id: Number(result[0]),
        name: result[1],
        party: result[2],
        voteCount: Number(result[3])
      });
    }
    return candidates;
  } catch (error) {
    throw new Error(`Failed to fetch candidates from blockchain: ${error.message}`);
  }
};

/**
 * Retrieve winner information from the contract.
 */
export const getWinnerFromBlockchain = async (contractAddress) => {
  try {
    const adminSigner = getAdminSigner();
    const contract = getContract(contractAddress, adminSigner);
    
    const result = await contract.getWinner();
    return {
      id: Number(result[0]),
      name: result[1],
      party: result[2],
      voteCount: Number(result[3])
    };
  } catch (error) {
    throw new Error(`Failed to fetch winner from blockchain: ${error.message}`);
  }
};

/**
 * Check if a voter has cast their vote on the blockchain mapping.
 */
export const hasVotedOnBlockchain = async (contractAddress, address) => {
  try {
    const adminSigner = getAdminSigner();
    const contract = getContract(contractAddress, adminSigner);
    
    const voted = await contract.hasUserVoted(address);
    return Boolean(voted);
  } catch (error) {
    throw new Error(`Failed to check voting status on blockchain: ${error.message}`);
  }
};
