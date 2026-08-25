# Blockchain-Based Voting System

> **Educational prototype only.** This project is not suitable for governmental or public elections. Real elections require substantially stronger identity, ballot-secrecy, coercion-resistance, accessibility, availability, legal, operational, independent-audit, and end-to-end verifiability controls.

## Overview

A Solidity smart contract demonstrates an auditable election lifecycle: an admin configures candidates and eligible wallet addresses, starts a time-bounded election, registered wallets cast at most one vote, and the contract maintains aggregate candidate totals.

## Problem Statement

Traditional centralized digital voting can depend heavily on a single database/operator, creating risks around unauthorized changes, database compromise, weak auditability, availability, and manual reconciliation. Blockchain can make accepted transactions tamper-evident after inclusion in the chain and can execute deterministic voting rules through a smart contract.

## Project Scope

- Dummy voters, candidates and wallets only
- Local Hardhat/Remix VM execution
- Admin-controlled voter/candidate registration
- One-vote-per-registered-wallet enforcement
- Time-bounded election
- Aggregate vote counting
- Events for audit-oriented history
- Automated security and functional tests
- Optional React + Ethers.js frontend

## Educational Disclaimer

A blockchain does not automatically provide anonymous voting, real-world identity verification, coercion resistance, secure client devices, equal access, or legal election integrity. On a transparent blockchain, a simple `vote(candidateId)` transaction can reveal the selected candidate through transaction calldata even when the emitted event omits the candidate. This prototype therefore demonstrates smart-contract enforcement, not secret-ballot elections.

## Objectives

1. Learn Solidity state management and access control.
2. Implement voter eligibility and double-vote prevention.
3. Automate vote counting.
4. Demonstrate election state transitions.
5. Produce reproducible tests and GitHub evidence.

## Technology Stack

- Solidity 0.8.24
- Hardhat 2.29.1 for this beginner-friendly CommonJS setup
- Ethers.js through Hardhat Toolbox
- Remix VM for visual simulation
- React + Vite + Ethers.js for optional DApp
- MetaMask for local wallet interaction

## Actors

| Actor | Permissions |
|---|---|
| Admin | Add candidates, register voters, start/end election, inspect results |
| Registered voter | Check status and cast one vote |
| Candidate | Represented by a candidate record; no contract administration rights |
| Unregistered wallet | Cannot vote |

## Architecture

```text
Admin / Voter Wallets
        |
        v
React DApp / Remix
        |
        v
Ethereum-compatible network
        |
        v
VotingSystem.sol
 |       |        |
Voters Candidates Election State
        |
        v
Aggregate Vote Counts + Events
```

## Election Lifecycle

```text
NOT_STARTED -> ACTIVE -> ENDED
```

- `NOT_STARTED`: candidates and voter eligibility can be configured.
- `ACTIVE`: registered wallets can vote; configuration is frozen.
- `ENDED`: voting is disabled and the winner/tie result can be queried.

## Smart Contract Functions

- `addCandidate(name, party)`
- `registerVoter(address)`
- `registerMultipleVoters(address[])`
- `startElection()`
- `vote(candidateId)`
- `endElection()`
- `getCandidate(candidateId)`
- `getAllCandidates()`
- `getVoterStatus(address)`
- `getWinner()`
- `getElectionStatus()`

## Security Controls

- Admin-only configuration functions
- Zero-address validation
- Duplicate voter rejection
- Candidate name validation
- Minimum two candidates before start
- State-transition validation
- Time-window validation
- Registered-wallet requirement
- One-vote-per-wallet flag
- Candidate ID validation
- Post-election voting disabled

## Privacy Limitations

The contract stores voter eligibility and whether an address has voted. It intentionally does not store `votedCandidateId` in the voter record and its `VoteRecorded` event contains only the voter address. However, the public transaction input to `vote(candidateId)` still contains the candidate ID on transparent public chains. Therefore the prototype does not provide ballot secrecy.

Potential future privacy mechanisms include commit-reveal voting, zero-knowledge proofs, anonymous credentials, decentralized identity, and encrypted ballot architectures.

## Installation

```bash
npm install
npx hardhat compile
npx hardhat test
```

The repository intentionally pins Hardhat 2.29.1 and Toolbox 6.1.2 to keep the requested JavaScript/CommonJS tutorial simple. Current Hardhat releases are on the 3.x line, whose setup and plugin APIs differ.

## Local Blockchain

Terminal 1:

```bash
npx hardhat node
```

Terminal 2:

```bash
npm run deploy
```

The local node supplies test accounts and test ETH. No real cryptocurrency is required.

## Remix VM Simulation

1. Open Remix IDE.
2. Create `VotingSystem.sol` and paste `contracts/VotingSystem.sol`.
3. Compile with Solidity 0.8.24.
4. Deploy from Remix VM using `VotingSystem("Student Council Demo", 300)`.
5. Use account 1 as admin.
6. Add Candidate A, B and C.
7. Register accounts 2, 3 and 4.
8. Try voting before start; it must revert.
9. Start the election.
10. Vote once from accounts 2, 3 and 4.
11. Try a second vote from account 2; it must revert.
12. Try an unregistered account; it must revert.
13. Wait at least 300 seconds or use a shortened demo duration.
14. End the election.
15. Read candidate totals and `getWinner()`.

## Optional Frontend

```bash
cd frontend
npm install
```

Set the deployed contract address in `src/contract.js`, then:

```bash
npm run dev
```

The frontend demonstrates wallet connection, voter status, candidate display and voting. Admin operations can remain in Remix/Hardhat for the student demonstration.

## Testing

The Hardhat suite covers deployment, admin permissions, candidate registration, voter registration, duplicate registration, invalid addresses, state transitions, valid voting, double voting, unregistered voting, invalid candidates, ending the election, winner calculation, tie handling, zero-vote handling and event emission.

```bash
npx hardhat test
```

## Folder Structure

```text
Blockchain-Based-Voting-System/
├── contracts/VotingSystem.sol
├── scripts/deploy.js
├── test/VotingSystem.test.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── contract.js
│   │   ├── main.jsx
│   │   └── style.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── screenshots/
├── reports/
├── docs/
├── README.md
├── hardhat.config.js
├── package.json
└── .gitignore
```

## Results

A successful demo should show that only eligible wallets can vote, each eligible wallet can vote once, counts update automatically, the election cannot be configured after activation, voting stops after the scheduled period, and results can be derived from on-chain aggregate counters.

## Limitations

- Wallet address is not a real-world identity.
- Simple public-chain voting does not provide ballot secrecy.
- Admin remains trusted for registration and election lifecycle control.
- A compromised voter device can submit an unwanted transaction.
- Public transaction data can enable behavioral inference.
- The prototype does not address coercion or vote buying.
- It has no production-grade availability, accessibility or legal framework.
- No independent audit or formal verification has been performed.

## Future Improvements

- Multisig or role-based election administration
- Commit-reveal ballots
- Zero-knowledge eligibility and ballot proofs
- Anonymous credentials / decentralized identity
- Encrypted ballots and threshold decryption
- End-to-end verifiability
- Independent monitoring and audit infrastructure
- Accessibility and offline/assisted voting research
- Formal verification and professional security audit

## Learning Outcomes

This project demonstrates Solidity structs, mappings, arrays, enums, modifiers, events, `require`, timestamps, transaction hashes, gas awareness, access control, state transitions, automated testing, local blockchain development and basic DApp integration.

## GitHub Strategy

Suggested repository name: `Blockchain-Based-Voting-System`

Suggested description:

> Educational blockchain voting prototype using Solidity smart contracts for voter registration, candidate management, one-vote-per-wallet enforcement, transparent counting, and auditable election state management.

Suggested topics:
`blockchain`, `solidity`, `voting`, `ethereum`, `smart-contract`, `web3`, `hardhat`, `ethersjs`, `dapp`, `e-voting`

Suggested commits:

```text
Add election smart contract architecture
Implement candidate registration
Add voter eligibility registry
Implement election state management
Add secure one-vote-per-wallet logic
Implement result calculation
Add Hardhat tests
Add Remix simulation proof
Add optional Web3 frontend
Complete README and security analysis
```

## Author

Sumedha N  — educational use only.
