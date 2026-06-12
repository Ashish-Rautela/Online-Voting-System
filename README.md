# 🗳️ Decentralized Online Voting System

A secure, blockchain-based online voting system built with **React.js**, **Java Spring Boot**, **MongoDB**, and **Ethereum (Solidity)**. Designed to demonstrate decentralized voting for academic projects (B.Tech final year).

---

## 📋 Table of Contents

- [Architecture Overview](#architecture-overview)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
  - [1. Database Setup](#1-database-setup)
  - [2. Blockchain Setup](#2-blockchain-setup)
  - [3. Backend Setup](#3-backend-setup)
  - [4. Frontend Setup](#4-frontend-setup)
- [Running the Application](#running-the-application)
- [Default Credentials](#default-credentials)
- [How to Use](#how-to-use)
- [API Endpoints](#api-endpoints)
- [Smart Contract Details](#smart-contract-details)
- [Tech Stack](#tech-stack)

---

## Architecture Overview

```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   React.js       │────▶│  Spring Boot     │────▶│    MongoDB       │
│   (Port 5173)    │ API │  (Port 8080)     │ Mongo  (Port 27017)    │
│                  │     │                  │     │                  │
│  - Voter UI      │     │  - REST APIs     │     │  - Users         │
│  - Admin UI      │     │  - JWT Auth      │     │  - Elections     │
│  - MetaMask      │     │  - Spring Sec.   │     │  - Candidates    │
│  - Ethers.js     │     │  - Validation    │     │  - Votes         │
└────────┬─────────┘     └──────────────────┘     └──────────────────┘
         │
         │ Ethers.js
         ▼
┌──────────────────┐
│  Ethereum        │
│  (Hardhat Local) │
│  (Port 8545)     │
│                  │
│  - Voting.sol    │
│  - Vote Storage  │
│  - Double-vote   │
│    Prevention    │
└──────────────────┘
```

---

## Prerequisites

Before setting up, make sure you have these installed:

| Software | Version | Download Link |
|----------|---------|---------------|
| **Node.js** | v18+ | https://nodejs.org |
| **Java JDK** | 17+ | https://adoptium.net |
| **Maven** | 3.8+ | https://maven.apache.org |
| **MongoDB** | 6.0+ | https://www.mongodb.com/try/download/community |
| **MetaMask** | Latest | https://metamask.io (Browser Extension) |
| **Git** | Latest | https://git-scm.com |

---

## Project Structure

```
java voting/
├── blockchain/           # Solidity smart contract + Hardhat
│   ├── contracts/        # Voting.sol
│   ├── scripts/          # Deployment script
│   ├── test/             # Contract tests
│   └── hardhat.config.js
│
├── backend/              # Java Spring Boot REST API
│   └── src/main/java/com/voting/
│       ├── controller/   # REST endpoints
│       ├── service/      # Business logic
│       ├── repository/   # Database queries
│       ├── entity/       # JPA entities
│       ├── dto/          # Request/Response objects
│       ├── security/     # JWT + Spring Security
│       ├── config/       # CORS + Admin seeder
│       └── exception/    # Error handling
│
├── frontend/             # React.js (Vite)
│   └── src/
│       ├── pages/        # Home, Login, Register, Dashboards
│       ├── components/   # Navbar, Footer, Cards
│       ├── context/      # Auth state management
│       ├── api/          # Axios API calls
│       ├── utils/        # Blockchain helpers
│       └── contracts/    # Smart contract ABI
│
└── database/             # MongoDB data
```

---

## Setup Instructions

### 1. Database Setup

1. **Start MongoDB** server locally (usually runs on port `27017`).

2. The Spring Boot application will automatically create the database `voting_system` and the required collections (`users`, `elections`, `candidates`, `votes`) on startup.

> **Note:** If your MongoDB runs on a different port or host, update the connection URI in `backend/src/main/resources/application.properties`.

---

### 2. Blockchain Setup

1. **Navigate to blockchain directory:**
   ```bash
   cd blockchain
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local Hardhat network** (keep this terminal open):
   ```bash
   npx hardhat node
   ```
   This will:
   - Start a local Ethereum node on `http://localhost:8545`
   - Display 20 test accounts with private keys and 10000 ETH each
   - **Save the first private key** — you'll import it into MetaMask as the admin wallet

4. **Compile the smart contract** (in a new terminal):
   ```bash
   npx hardhat compile
   ```

5. **(Optional) Run tests:**
   ```bash
   npx hardhat test
   ```

> **Note:** You do NOT need to manually deploy the contract. The admin dashboard deploys a new contract for each election via the frontend.

---

### 3. Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Build the project:**
   ```bash
   mvn clean install -DskipTests
   ```

3. **Run the application:**
   ```bash
   mvn spring-boot:run
   ```
   
   The server starts at `http://localhost:8080`.
   
   On first run, the app automatically creates the admin account:
   ```
   Admin account created: admin@voting.com / admin123
   ```

---

### 4. Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   
   The app opens at `http://localhost:5173`.

---

## Running the Application

Start all 3 services in separate terminals:

| Terminal | Command | Port |
|----------|---------|------|
| Terminal 1 | `cd blockchain && npx hardhat node` | 8545 |
| Terminal 2 | `cd backend && mvn spring-boot:run` | 8080 |
| Terminal 3 | `cd frontend && npm run dev` | 5173 |

---

### Gas & Account Funding (Local Faucet)

Voter wallets are automatically created on-screen upon registration. To cover the transaction gas costs required by the local Ethereum node, the system automatically runs an on-chain transfer of **0.1 test ETH** from the Admin's pre-funded Hardhat account to the new voter's wallet. This faucet process executes instantly in the background.

---

## Default Credentials

### Admin Account
| Field | Value |
|-------|-------|
| Email | `admin@voting.com` |
| Password | `admin123` |

### Test Voter (register manually)
| Field | Value |
|-------|-------|
| Name | Any name |
| Email | Any valid email |
| Password | Min 6 characters |
| Voter ID | Any unique ID |
| Wallet | Auto-generated during registration |

---

## How to Use

### As Admin:

1. Login with admin credentials
2. **Create Election:** Fill in title, description, dates → Submit
3. **Add Candidates:** Select election → Add candidate name, party, photo URL
4. **Start Election:** Click "Start" → Smart contract deploys automatically in the background → Candidates are synchronized on-chain
5. **View Results:** Select election → See vote counts and winner
6. **Stop Election:** Click "Stop" to end voting

### As Voter:

1. Register a new account (Wallet address and private key are generated and funded automatically)
2. Login
3. Browse active elections
4. Select an election to view candidates
5. Click "Vote" on your chosen candidate
6. The transaction is signed automatically in the background (using your local key)
7. See confirmation with blockchain transaction hash

---

## API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new voter | No |
| POST | `/api/auth/login` | Login (admin/voter) | No |

### Elections
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/elections` | Get all elections | Yes |
| GET | `/api/elections/active` | Get active elections | Yes |
| GET | `/api/elections/{id}` | Get election by ID | Yes |
| POST | `/api/elections` | Create election | Admin |
| PUT | `/api/elections/{id}/start` | Start election | Admin |
| PUT | `/api/elections/{id}/stop` | Stop election | Admin |

### Candidates
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/elections/{id}/candidates` | Get candidates | Yes |
| POST | `/api/elections/{id}/candidates` | Add candidate | Admin |

### Votes
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/votes` | Cast vote | Yes |
| GET | `/api/votes/election/{id}` | Get votes for election | Yes |
| GET | `/api/votes/check?electionId={id}` | Check if voted | Yes |
| GET | `/api/votes/count/{candidateId}` | Get vote count | Yes |

---

## Smart Contract Details

### Voting.sol

The smart contract handles:
- **Candidate Management:** Admin can add candidates
- **Vote Recording:** Each vote is permanently recorded on the blockchain
- **Double-Vote Prevention:** One vote per wallet address
- **Result Calculation:** Winner determined by highest vote count

### Key Functions:
| Function | Description | Access |
|----------|-------------|--------|
| `addCandidate(name, party)` | Add a new candidate | Admin only |
| `vote(candidateId)` | Cast a vote | Any wallet (once) |
| `getCandidate(id)` | Get candidate details | Public |
| `getCandidateCount()` | Total candidates | Public |
| `getVotes(candidateId)` | Vote count for candidate | Public |
| `getWinner()` | Get winning candidate | Public |
| `hasUserVoted(address)` | Check if address voted | Public |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, Vite 5 |
| Styling | Vanilla CSS |
| Backend | Java 17, Spring Boot 3.2 |
| Database | MongoDB 6.0+ |
| ORM / Driver | Spring Data MongoDB |
| Authentication | JWT + Spring Security |
| Password Hashing | BCrypt |
| Blockchain | Ethereum (Solidity 0.8.20) |
| Smart Contract Dev | Hardhat |
| Blockchain Library | Ethers.js v6 |
| Wallet | MetaMask |
| API Communication | Axios |

---

## Troubleshooting

### Common Issues:

1. **MongoDB Connection Error:**
   - Ensure MongoDB is running
   - Check the connection URI in `application.properties`

2. **MetaMask Not Connecting:**
   - Ensure Hardhat node is running (`npx hardhat node`)
   - Switch MetaMask to Hardhat Local network
   - Check RPC URL is `http://127.0.0.1:8545`

3. **Transaction Fails:**
   - Ensure you have test ETH (Hardhat gives 10000 ETH per account)
   - Reset MetaMask account: Settings → Advanced → Clear Activity

4. **CORS Error:**
   - Backend must be running on port 8080
   - Frontend must be running on port 5173
   - Check `WebConfig.java` CORS settings

5. **JWT Token Expired:**
   - Tokens expire after 24 hours
   - Login again to get a new token

---

## License

This project is built for educational purposes as a B.Tech final year major project demonstrating blockchain-based secure decentralized voting.

---

**Built with ❤️ using Blockchain Technology**
