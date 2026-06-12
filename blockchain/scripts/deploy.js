/**
 * deploy.js – Hardhat Deployment Script for the Voting Contract
 * ==============================================================
 *
 * Usage:
 *   1. Start a local Hardhat node:    npx hardhat node
 *   2. Deploy to that node:           npx hardhat run scripts/deploy.js --network localhost
 *
 * What this script does:
 *   - Retrieves the compiled contract factory for "Voting".
 *   - Deploys a new instance of the Voting contract to the target network.
 *   - Waits for the deployment transaction to be mined and confirmed.
 *   - Logs the deployed contract address to the console so that the
 *     Spring Boot backend (or any other consumer) can reference it.
 *
 * Notes:
 *   - The deployer account (first signer returned by ethers.getSigners())
 *     automatically becomes the contract's `admin`.
 *   - On the default Hardhat network, 20 funded test accounts are available.
 */

const hre = require("hardhat");

async function main() {
  // -------------------------------------------------------------------------
  // Step 1: Log deployment context
  // -------------------------------------------------------------------------
  console.log("🚀  Deploying Voting contract...");

  // Retrieve the deployer's address for transparency in logs.
  const [deployer] = await hre.ethers.getSigners();
  console.log(`📋  Deployer address : ${deployer.address}`);

  // Optionally log the deployer's ETH balance (useful for public networks).
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`💰  Deployer balance : ${hre.ethers.formatEther(balance)} ETH`);

  // -------------------------------------------------------------------------
  // Step 2: Get the contract factory
  // -------------------------------------------------------------------------
  // `getContractFactory` compiles (if needed) and returns a factory object
  // that can deploy new instances of the Voting contract.
  const Voting = await hre.ethers.getContractFactory("Voting");

  // -------------------------------------------------------------------------
  // Step 3: Deploy the contract
  // -------------------------------------------------------------------------
  // `deploy()` sends a deployment transaction and returns a Contract instance.
  // The constructor sets `admin = msg.sender` (the deployer).
  const voting = await Voting.deploy();

  // Wait for the deployment transaction to be mined.
  await voting.waitForDeployment();

  // -------------------------------------------------------------------------
  // Step 4: Log the deployed contract address
  // -------------------------------------------------------------------------
  const contractAddress = await voting.getAddress();
  console.log(`✅  Voting contract deployed at: ${contractAddress}`);
  console.log("");
  console.log("-------------------------------------------------------");
  console.log("  Copy the address above into your application config  ");
  console.log("  (e.g., Spring Boot application.properties):          ");
  console.log("                                                       ");
  console.log(`  blockchain.contract.address=${contractAddress}        `);
  console.log("-------------------------------------------------------");
}

// Execute the deployment and handle errors gracefully.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌  Deployment failed:", error);
    process.exit(1);
  });
