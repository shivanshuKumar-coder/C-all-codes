# Viva Questions & Answers — Blockchain E-Voting

### 1. What is a blockchain?
A blockchain is an ordered chain of blocks where each block cryptographically references the previous block via its hash, making the ledger immutable — any change to a past block invalidates all subsequent blocks.

### 2. Why SHA-256?
SHA-256 is a one-way cryptographic hash producing a 256-bit fingerprint. Identical input → identical output; any tiny change → totally different hash. This lets us detect tampering.

### 3. What is a genesis block?
The first block of the chain, hard-coded (index 0, previous_hash = `0...0`). Every subsequent block links back to it.

### 4. How does your chain prevent tampering?
Each block stores `previous_hash` and its own `current_hash`. Recomputing a block's hash from its data must equal the stored hash. Also `previous_hash` must equal the previous block's `current_hash`. If either check fails, the chain is tampered.

### 5. Why hash the Aadhaar number?
Privacy. Storing raw Aadhaar is illegal and unsafe. Hashing keeps the identifier unique (for duplicate detection) without exposing PII.

### 6. How do you prevent double voting?
Before adding a block, the backend scans the chain for any block whose `voter_hash` equals the current voter's hash. If found, the vote is rejected with `403`.

### 7. Is this a real blockchain?
No. It's a single-node educational blockchain — no P2P, no consensus, no mining. It demonstrates the core data-structure concept only.

### 8. Why FastAPI and not Node/Express?
FastAPI provides identical semantics: async HTTP, JSON APIs, and Python's `hashlib.sha256` produces byte-identical hashes to Node's `crypto`. The underlying blockchain concepts remain the same.

### 9. What makes the vote anonymous?
Only a hash of the Aadhaar is stored — not the name or number. Combined with server-side hashing, no one can reverse the hash back to a real identity.

### 10. Can the admin change past votes?
No. Even the admin endpoint that "tampers" the chain (`/api/blockchain/tamper-demo`) mutates only an in-memory copy and returns a failed validation to demonstrate detection. The persisted Mongo records are read-only for the chain.

### 11. What if two people submit at the same time?
Each block's `previous_hash` is derived after reading the latest block. In a single-node backend, requests are handled sequentially — race conditions are avoided with database-level ordering by `index`.

### 12. How is a new block created?
`Blockchain.add_block(candidate_id, voter_hash)`:
1. Read latest block.
2. Instantiate `Block(index+1, now, candidate_id, voter_hash, prev.current_hash)`.
3. Constructor auto-calls `calculate_hash()` → SHA-256 of JSON payload.
4. Persist to Mongo.

### 13. What is `calculate_hash()` doing exactly?
Serializes `{index, timestamp, candidate_id, voter_hash, previous_hash}` in a deterministic (sorted keys) JSON string, then `sha256(...).hexdigest()`.

### 14. Why not Solidity/Ethereum?
Ethereum requires gas, wallets, and complex tooling. This project's goal is to *demonstrate* blockchain fundamentals in ~200 lines of code, suitable for a college viva.

### 15. Future improvements?
Merkle trees for block-body integrity, multi-node consensus (PBFT/RAFT), WebAuthn biometric, digital signatures per vote, ballot verifiability.
