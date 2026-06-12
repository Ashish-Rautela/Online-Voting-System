/**
 * Hardhat Configuration File
 * --------------------------
 * This file configures the Hardhat development environment for compiling,
 * testing, and deploying the Voting smart contract.
 *
 * Key settings:
 *  - Solidity compiler version: 0.8.20
 *  - Default network: hardhat (in-memory EVM for fast testing)
 *  - Localhost network: points to a local Hardhat node at 127.0.0.1:8545
 *    (launched via `npx hardhat node`)
 *
 * The @nomicfoundation/hardhat-toolbox plugin bundles:
 *  - ethers.js  – contract interaction
 *  - chai       – assertion library
 *  - Mocha      – test runner
 *  - Hardhat Network Helpers
 *  - Solidity coverage & gas reporter (optional)
 */

require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  // ---------------------------------------------------------------------------
  // Solidity Compiler Settings
  // ---------------------------------------------------------------------------
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200, // Optimise for average number of function calls
      },
    },
  },

  // ---------------------------------------------------------------------------
  // Network Configuration
  // ---------------------------------------------------------------------------
  networks: {
    // The default "hardhat" network is already provided implicitly.
    // Adding localhost so `--network localhost` targets a running Hardhat node.
    localhost: {
      url: "http://127.0.0.1:8545",
    },

    // To deploy to a public testnet (e.g. Sepolia), add an entry here:
    // sepolia: {
    //   url: `https://eth-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
    //   accounts: [PRIVATE_KEY],
    // },
  },

  // ---------------------------------------------------------------------------
  // Path Configuration (defaults shown for clarity)
  // ---------------------------------------------------------------------------
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
};
