# PRD — Blockchain Based E-Voting System (College Final Year Project)

## Original problem
Build a college-level Blockchain E-Voting System demonstrating a lightweight blockchain (Block class, SHA-256, previous hash linking, chain validation). Simulated Aadhaar verification + fingerprint scan, candidate voting, admin dashboard, results, and a public blockchain explorer.

## Architecture
- **Frontend:** React (CRA + Craco), Tailwind, Framer Motion, Chart.js, Lucide, React Router, Sonner
- **Backend:** FastAPI (Python) — MongoDB via Motor
- **Blockchain:** Pure Python (`backend/blockchain.py`), SHA-256 via hashlib, persisted per-block in `blockchain` MongoDB collection.

## Modules implemented (2026-02)
- Landing page (hero, features, how-it-works)
- Aadhaar verification (12-digit validation, hashed, checks already_voted)
- Fingerprint scan simulation (animated scanline + progress)
- Candidate list, search, manifesto modal, confirmation dialog
- Vote persisted to blockchain with double-vote prevention
- Vote success screen showing new block details
- Results page (winner, doughnut/bar/ranking, animated counter, chain validity, CSV export)
- Blockchain Explorer (timeline of blocks, validate, tamper demo)
- Admin login (admin/admin123) with sidebar dashboard, candidate CRUD, blockchain view

## APIs
- `POST /api/verify-aadhaar`, `POST /api/vote`, `GET /api/results`, `GET /api/blockchain`, `GET /api/validate`, `POST /api/blockchain/tamper-demo`
- `GET /api/candidates`, `POST /api/candidates`, `PUT /api/candidates/{id}`, `DELETE /api/candidates/{id}`
- `POST /api/admin/login`, `GET /api/stats`

## What's next (P1)
- CSV / PDF export for entire blockchain
- Advanced admin filters (search candidates)
- Audit log of admin actions
- Optional biometric image capture (webcam-based mock)

## What's next (P2)
- Multi-election support
- Real Aadhaar OTP integration (out of scope by design)
- Docker compose bundle
