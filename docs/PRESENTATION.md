# Presentation Script — ChainVote

## Slide 1 — Title
"Good morning. Our project is **ChainVote — A Blockchain-Based E-Voting System**. It demonstrates how blockchain can bring transparency and tamper-evidence to elections."

## Slide 2 — Problem statement
"Traditional EVMs are opaque. Once a vote is cast, voters cannot audit it. Any tampering — hardware or software — is undetectable to the public. We propose a system where every vote becomes a cryptographically linked block that anyone can verify."

## Slide 3 — Objective
1. Simulate a full voter journey — identity check, biometric, ballot, confirmation.
2. Store each vote as a block chained to the previous via SHA-256.
3. Provide a public explorer so any citizen can validate the chain.

## Slide 4 — Tech stack
- Frontend: React, Tailwind, Framer Motion, Chart.js.
- Backend: FastAPI, MongoDB.
- Cryptography: SHA-256 (Python `hashlib`).

## Slide 5 — Architecture diagram
```
[Browser React] ⇄ REST /api ⇄ [FastAPI] ⇄ [MongoDB]
                                    │
                               [Blockchain module]
                             (Block, Blockchain classes)
```

## Slide 6 — Blockchain demo (live)
1. Open Landing Page → Click **Start Voting**.
2. Enter name + 12-digit Aadhaar → "Identity Verified".
3. Fingerprint scan animation → auto-forward.
4. Choose candidate → confirmation modal → **Vote Successful**.
5. Open **Blockchain Explorer** → point to new block with previous_hash matching prior block's current_hash.
6. Click **Validate Blockchain** → "Blockchain Valid".
7. Click **Tamper Demo** → shows "Blockchain Tampered" with the exact block index that failed.

## Slide 7 — Key differentiators
- SHA-256 hashing = tamper-evident.
- Aadhaar is hashed, never stored raw → privacy-first.
- One-voter-one-vote enforced cryptographically.
- Public audit via explorer.
- Beautiful, professional glassmorphism UI.

## Slide 8 — Limitations
- Single-node ledger (no distributed consensus).
- Aadhaar & biometric are simulated for demo purposes.
- Admin authentication is basic (hardcoded credentials).

## Slide 9 — Future scope
- Merkle tree per block.
- Distributed nodes with PBFT consensus.
- WebAuthn biometric.
- Digital signature per ballot.

## Slide 10 — Conclusion
"ChainVote proves that a full, transparent voting flow can be built on blockchain principles in under 200 lines of core logic. It's easy to explain, easy to audit, and impossible to secretly tamper with. Thank you."
