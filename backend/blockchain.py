"""
Lightweight Blockchain implementation for E-Voting System (College Project).

Concepts demonstrated:
- Block creation
- SHA-256 hashing
- Previous hash linking (immutability)
- Chain validation

This is a simple in-memory + MongoDB persisted chain — not a distributed ledger.
"""

import hashlib
import json
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional


class Block:
    """A single block in the blockchain."""

    def __init__(
        self,
        index: int,
        timestamp: str,
        candidate_id: str,
        voter_hash: str,
        previous_hash: str,
        current_hash: Optional[str] = None,
    ):
        self.index = index
        self.timestamp = timestamp
        self.candidate_id = candidate_id  # Candidate the vote is cast for
        self.voter_hash = voter_hash  # SHA-256 of Aadhaar (never stores raw Aadhaar)
        self.previous_hash = previous_hash
        # Compute hash unless one is loaded (for validation from DB)
        self.current_hash = current_hash if current_hash else self.calculate_hash()

    def calculate_hash(self) -> str:
        """Compute SHA-256 hash of the block's contents."""
        block_string = json.dumps(
            {
                "index": self.index,
                "timestamp": self.timestamp,
                "candidate_id": self.candidate_id,
                "voter_hash": self.voter_hash,
                "previous_hash": self.previous_hash,
            },
            sort_keys=True,
        )
        return hashlib.sha256(block_string.encode()).hexdigest()

    def to_dict(self) -> Dict[str, Any]:
        return {
            "index": self.index,
            "timestamp": self.timestamp,
            "candidate_id": self.candidate_id,
            "voter_hash": self.voter_hash,
            "previous_hash": self.previous_hash,
            "current_hash": self.current_hash,
        }

    @classmethod
    def from_dict(cls, d: Dict[str, Any]) -> "Block":
        return cls(
            index=d["index"],
            timestamp=d["timestamp"],
            candidate_id=d["candidate_id"],
            voter_hash=d["voter_hash"],
            previous_hash=d["previous_hash"],
            current_hash=d.get("current_hash"),
        )


class Blockchain:
    """The blockchain — a linked list of blocks with a genesis block."""

    GENESIS_CANDIDATE = "GENESIS"
    GENESIS_VOTER = "0"
    GENESIS_PREV_HASH = "0" * 64

    def __init__(self, blocks: Optional[List[Block]] = None):
        if blocks and len(blocks) > 0:
            self.chain: List[Block] = blocks
        else:
            self.chain = [self._create_genesis_block()]

    def _create_genesis_block(self) -> Block:
        """First block — hardcoded, no previous hash."""
        return Block(
            index=0,
            timestamp=datetime.now(timezone.utc).isoformat(),
            candidate_id=self.GENESIS_CANDIDATE,
            voter_hash=self.GENESIS_VOTER,
            previous_hash=self.GENESIS_PREV_HASH,
        )

    def get_latest_block(self) -> Block:
        return self.chain[-1]

    def add_block(self, candidate_id: str, voter_hash: str) -> Block:
        """Create and append a new block linking to previous block hash."""
        previous_block = self.get_latest_block()
        new_block = Block(
            index=previous_block.index + 1,
            timestamp=datetime.now(timezone.utc).isoformat(),
            candidate_id=candidate_id,
            voter_hash=voter_hash,
            previous_hash=previous_block.current_hash,
        )
        self.chain.append(new_block)
        return new_block

    def is_chain_valid(self) -> Dict[str, Any]:
        """Validate the entire blockchain integrity."""
        for i in range(1, len(self.chain)):
            current = self.chain[i]
            previous = self.chain[i - 1]

            # Recompute hash and compare
            if current.current_hash != current.calculate_hash():
                return {
                    "valid": False,
                    "reason": f"Block {current.index} hash is invalid (tampered data)",
                    "block_index": current.index,
                }

            # Check chain linkage
            if current.previous_hash != previous.current_hash:
                return {
                    "valid": False,
                    "reason": f"Block {current.index} previous_hash does not match previous block",
                    "block_index": current.index,
                }

        return {"valid": True, "reason": "Blockchain is valid and untampered"}

    def voter_has_voted(self, voter_hash: str) -> bool:
        """Prevent double voting by scanning the chain (skip genesis)."""
        for block in self.chain[1:]:
            if block.voter_hash == voter_hash:
                return True
        return False

    def to_list(self) -> List[Dict[str, Any]]:
        return [b.to_dict() for b in self.chain]


def hash_aadhaar(aadhaar: str) -> str:
    """Return SHA-256 of Aadhaar number — original is never stored."""
    return hashlib.sha256(aadhaar.encode()).hexdigest()
