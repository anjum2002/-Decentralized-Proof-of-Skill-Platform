# Decentralized Proof-of-Skill Platform

A full-stack starter for issuing verifiable on-chain skill badges instead of relying on traditional certificates.

## Architecture

- `frontend/`: React + Vite + Tailwind dashboard for wallet connection and challenge submission
- `backend/`: Express + MongoDB API for challenge workflows, reputation updates, and IPFS metadata hooks
- `contracts/`: Solidity contracts for skill NFTs, verification, and reputation

## Product Flow

1. A user connects a wallet and submits a challenge result.
2. The backend validates the submission and records verification state.
3. An authorized signer mints a Skill NFT for the verified wallet.
4. Companies can inspect the NFT and reputation score on-chain.

## Quick Start

```bash
npm install
npm run install:all
npm run dev
```
