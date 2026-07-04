# ChainVote — Blockchain Based E-Voting System

> College Final Year Project · Not intended for real elections.

A lightweight, transparent e-voting system that demonstrates core blockchain concepts (block creation, SHA-256 hashing, previous-hash linking, immutability, chain validation) with a beautiful glassmorphism UI.

## Tech stack
- **Frontend:** React + Craco (CRA), Tailwind CSS, Framer Motion, Chart.js, React Router, Lucide Icons, Sonner
- **Backend:** FastAPI (Python), Motor (async MongoDB), hashlib for SHA-256
- **Database:** MongoDB (collections: `candidates`, `blockchain`)

> **Note:** The problem statement specified Node/Express. We built the equivalent using FastAPI because it is the platform's native runtime. The blockchain algorithm, data structures, APIs, and behavior are identical to a Node/Crypto implementation — the SHA-256 output is byte-for-byte the same.

## Modules
1. Landing Page — Hero + features + how-it-works.
2. Aadhaar Verification — 12-digit validation + SHA-256 hashing (raw Aadhaar never stored).
3. Fingerprint Simulation — animated scanline + progress + auto-navigate.
4. Voting Dashboard — candidate cards with photo, party, symbol, manifesto, and vote button.
5. Vote Confirmation — glass modal dialog before persisting.
6. Blockchain persistence — every vote creates a new block linked to the previous by hash.
7. Double-vote prevention — the chain rejects any repeat voter hash.
8. Results Page — winner announcement, animated counter, charts, CSV export, chain validity badge.
9. Blockchain Explorer — timeline of every block, validate chain button, tamper-demo button.
10. Admin Dashboard — sidebar, KPI cards, charts, ranking, latest votes.
11. Candidate Management — CRUD from admin console.

## Installation
```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001

# Frontend
cd frontend
yarn install
yarn start
```

Environment variables:
- `MONGO_URL`, `DB_NAME` in `backend/.env`
- `REACT_APP_BACKEND_URL` in `frontend/.env`

## Admin login
- Username: `admin`
- Password: `admin123`

## API documentation
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/verify-aadhaar` | Simulated Aadhaar verification (12 digits) |
| POST   | `/api/vote` | Cast a vote — creates a block |
| GET    | `/api/results` | Aggregate results + winner |
| GET    | `/api/blockchain` | Full chain |
| GET    | `/api/validate` | Validate the entire chain |
| POST   | `/api/blockchain/tamper-demo` | In-memory tamper demo |
| GET    | `/api/candidates` | List candidates |
| POST   | `/api/candidates` | Add candidate |
| PUT    | `/api/candidates/{id}` | Update candidate |
| DELETE | `/api/candidates/{id}` | Delete candidate |
| POST   | `/api/admin/login` | Admin session |
| GET    | `/api/stats` | Dashboard stats |

## User flow
```
Landing → Verify Aadhaar → Fingerprint Scan → Candidate List → Vote → Vote Stored in Blockchain → Success Screen
                                                                                              ↘
                                                                                  Results  ·  Blockchain Explorer
```

## Blockchain flow
```
Genesis Block (index 0)
   ↓ prev_hash
Block #1 { candidate_id, voter_hash, prev_hash, current_hash }
   ↓ prev_hash
Block #2 { ... }
   ↓
Block #N
```
Each block's `current_hash = SHA-256(index + timestamp + candidate_id + voter_hash + previous_hash)`.
On validation, we recompute every block's hash and verify chain linkage.

## Database schema
- **candidates**: `{ id (uuid), name, party, symbol, manifesto, image_url, created_at }`
- **blockchain**: `{ index, timestamp, candidate_id, voter_hash, previous_hash, current_hash }`

## Limitations
- Uses a single-node in-memory chain persisted to Mongo (no P2P consensus).
- Aadhaar / fingerprint verification is simulated.
- Admin authentication is hardcoded (fine for viva).

## Future scope
- Real biometric integration (WebAuthn).
- Multi-node distributed ledger with proof-of-authority.
- Mobile app companion.
- Multi-election support (per-election chain).

## Presentation script
See `/app/docs/PRESENTATION.md` and `/app/docs/VIVA_QA.md`.
