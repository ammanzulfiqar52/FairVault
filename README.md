# FairVault

Milestone-based donation escrow verified on a transparent multi-node ledger.

FairVault holds donated funds in escrow and releases them in three stages, only after a recipient submits deliverable proof (SHA-256 fingerprinted) and two independent verifiers sign off. Every action is mined into a proof-of-work block and replicated across three simulated nodes so tamper attempts are immediately detected.

## Features

- **Role-based workflows**: Participate as a **Donor** (fund projects, settle unused balances), **Needs help / Recipient** (post requests, submit stage proofs), or **Verifier** (approve & sign stages, flag or resolve disputes).
- **3-stage milestone escrow**: Funds remain locked until each milestone receives 2-of-2 verifier signatures.
- **3-node SHA-256 blockchain ledger**: Every transaction (`CREATE`, `DONATE`, `PROOF`, `SIGN`, `DISPUTE`, `RESOLVE`, `SETTLE`, `CLOSE`) is hashed and mined into blocks with proof-of-work (`00` prefix) and replicated across Donor, Recipient, and Verifier nodes.
- **Interactive tamper simulation**: Test chain integrity with **Simulate Tamper** on any block and **Restore Record** to resync the compromised node from consensus.
- **Case Closure Certificates**: Sealed summary records with disbursed amounts, returned balances, proof hashes, and verifier sign-offs.

## Tech Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- Lucide React icons
- Web Crypto API (`SHA-256`)

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

Type-check:

```bash
npm run lint
```

## Project Structure

```text
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── types/
    │   └── fairvault.ts
    ├── lib/
    │   ├── blockchain.ts
    │   ├── constants.ts
    │   ├── escrow.ts
    │   ├── format.ts
    │   ├── seed.ts
    │   └── storage.ts
    └── components/
        ├── BlockchainLedger.tsx
        ├── CaseCard.tsx
        ├── ClosureCertificate.tsx
        ├── EscrowSummary.tsx
        ├── Hero.tsx
        ├── MilestoneTracker.tsx
        ├── Modals.tsx
        ├── NextActionPanel.tsx
        └── ui.tsx
```
