# Project Report: Blockchain-Based Voting System

## Abstract

This project presents an educational prototype of a blockchain-based voting application implemented as a Solidity smart contract. The contract manages dummy candidates, registered voter wallet addresses, election states, a fixed voting period, one-vote-per-wallet enforcement, aggregate vote counts and audit-oriented events. Hardhat tests and Remix VM simulation are used to validate functional and security-oriented requirements.

The prototype demonstrates how deterministic smart-contract rules can make accepted election transactions tamper-evident and reduce reliance on manual vote counting. It does not claim to solve the much broader requirements of real elections, including verified identity, ballot secrecy, coercion resistance, accessibility, availability, legal compliance and independent auditing.

## Introduction

Electronic voting systems require trustworthy registration, ballot handling, counting and auditing. A blockchain can provide a replicated transaction history and smart contracts can enforce deterministic rules. However, blockchain transparency can conflict with secret-ballot requirements, so the choice of architecture must match the election threat model.

## Problem Statement

Centralized digital voting can depend on trusted operators and databases. Unauthorized database changes, weak access control, poor audit trails and manual reconciliation are examples of risks a blockchain prototype can illustrate and partially mitigate.

## Existing Voting Systems

Traditional paper voting can provide strong procedural controls but may require manual counting and significant logistics. Centralized electronic voting can automate counting but concentrates infrastructure and administrative trust. Blockchain-based approaches attempt to make state changes independently verifiable while moving trust into cryptography, consensus, smart-contract code and the surrounding operational system.

## Objectives

- Implement an admin-controlled election lifecycle.
- Register eligible wallet addresses.
- Register candidates before the election.
- Enforce one vote per registered wallet.
- Count votes automatically.
- Record important lifecycle actions as events.
- Test normal and invalid paths.
- Document privacy and security limitations.

## Scope

The system is limited to dummy data and local/test environments. It is designed for coursework, demonstrations and GitHub proof of work.

## Architecture

```text
Wallets -> Remix/React -> VotingSystem.sol -> Ethereum-compatible chain
                              |
                 +------------+-------------+
                 |            |             |
              Voters      Candidates     Election
                 |            |             |
                 +------------+-------------+
                              |
                    Aggregate Vote Counts
                              |
                         Event History
```

## Actors

### Admin

The deploying account becomes the immutable `admin`. It registers voters and candidates, starts the election and ends it after the scheduled time.

### Voter

A voter is represented by a registered wallet address. The contract records registration and whether that address has voted.

### Candidate

A candidate record contains an ID, name, optional party/group and aggregate vote count.

## Election Lifecycle

`NOT_STARTED -> ACTIVE -> ENDED`

During `NOT_STARTED`, configuration is allowed. During `ACTIVE`, registered voters can vote and configuration is frozen. During `ENDED`, voting is disabled and final results can be queried.

## Smart Contract Design

The contract uses Solidity 0.8.24. An enum represents election state. Mappings provide constant-time lookup for candidate IDs and voter addresses. Structs group related fields. Modifiers enforce administrative permissions and pre-start configuration rules.

## Candidate Registration

`addCandidate(name, party)` validates the caller and election state, rejects an empty name, increments the candidate ID and stores a new candidate with zero votes.

## Voter Registration

`registerVoter(address)` checks that the caller is the admin, the election has not started, the address is not zero and the address has not already been registered. A batch function is also supplied for convenience.

## Voting Algorithm

1. Require `ACTIVE` state.
2. Require the current timestamp to be before `endTime`.
3. Require `msg.sender` to be registered.
4. Require `hasVoted == false`.
5. Validate candidate ID.
6. Increment the selected candidate's aggregate counter.
7. Mark the voter as having voted.
8. Increment total votes.
9. Emit `VoteRecorded`.

This creates the one-vote-per-wallet rule at the smart-contract level.

## Double-Vote Prevention

The `hasVoted` flag is set in the same successful transaction that increments the candidate counter. A later transaction from the same address therefore fails the validation check.

## Result Calculation

After the election ends, `getWinner()` scans candidate counters and returns the leading candidate, winning vote count and a tie flag. If no votes were cast, it reports `No votes`.

## Testing

Automated tests cover deployment, authorization, registration, invalid inputs, state transitions, valid voting, double voting, unregistered voters, invalid candidate IDs, ending, winner calculation, ties, zero-vote elections and events.

## Remix Simulation

The recommended simulation uses account 1 as admin and accounts 2–4 as dummy voters. Candidates A–C are registered, voter eligibility is configured, invalid early voting is attempted, the election is started, each voter votes once, invalid repeat/unregistered voting is attempted, and the election is ended before results are inspected.

## Security Analysis

### Double voting

Prevented for the same registered wallet by `hasVoted`.

### Unauthorized administration

Administrative functions use `onlyAdmin`.

### Invalid candidate

Candidate IDs are checked against the candidate registry.

### Admin abuse

The admin is trusted in this prototype. A malicious admin could register or exclude wallets and control lifecycle timing. Production designs should consider stronger governance such as multisig, role separation, independent authorization and auditable procedures.

### Wallet identity

A wallet address is not proof that the person behind it is an eligible human voter. Sybil resistance and real-world identity require external mechanisms.

### Ballot secrecy

The contract intentionally avoids storing `votedCandidateId` in the voter struct and avoids putting the candidate ID in `VoteRecorded`. Nevertheless, `vote(candidateId)` transaction calldata is visible on a transparent public chain. Therefore this prototype does not provide secret ballots.

### Coercion and vote buying

A public transaction history can make voting behavior easier to prove or infer. Smart-contract logic alone cannot solve coercion or vote buying.

### Front-running

A simple public vote transaction exposes its intended call data before inclusion. In some environments, this can create privacy or ordering concerns. Commit-reveal or privacy-preserving schemes can reduce this class of issue.

### Smart-contract vulnerabilities

This prototype avoids external calls and payable functions, reducing the attack surface. It has not been formally verified or professionally audited.

### Private key loss

A voter who loses control of the wallet cannot authenticate with that address. A compromised wallet can submit an unwanted vote.

### Availability and accessibility

A blockchain transaction requires infrastructure, a usable wallet and network access. These are not sufficient for accessible or universally available elections.

## Privacy-Preserving Future Work

- Commit-reveal voting
- Zero-knowledge eligibility and vote proofs
- Anonymous credentials
- Decentralized identity
- Encrypted ballots
- Threshold decryption
- End-to-end verifiable election protocols

## Results

The expected demonstration result is deterministic enforcement of registration, candidate configuration, election state, one-vote-per-wallet behavior, automatic counting and final result calculation.

## Advantages

- Tamper-evident transaction history
- Deterministic smart-contract rules
- Automatic counting
- Auditable lifecycle events
- Reduced manual reconciliation
- Useful platform for learning decentralized governance

## Limitations

- Not a public-election system
- No ballot secrecy
- No real-world identity verification
- Centralized admin authority
- No coercion resistance
- No production accessibility framework
- No formal verification or professional audit

## Future Scope

The next stage could introduce multisig administration, privacy-preserving voting, identity credentials, formal verification, richer monitoring, independent audit processes and a more complete DApp. Any move toward real elections would require legal, policy, operational, accessibility and security review beyond the smart contract itself.

## Conclusion

The project demonstrates how blockchain and Solidity can enforce a transparent, deterministic set of educational voting rules. Its strongest value is as a reproducible student proof of work showing smart-contract design, testing, security reasoning and Web3 integration. Its limitations are equally important: blockchain immutability and transparency are not substitutes for identity, secrecy, coercion resistance, accessibility or democratic election governance.
