"""FastAPI backend for the Blockchain E-Voting System."""

from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import re
import logging
import uuid
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone

from blockchain import Blockchain, Block, hash_aadhaar

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="Blockchain E-Voting API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# -------------------- Models --------------------


class Candidate(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    party: str
    symbol: str
    manifesto: str
    image_url: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class CandidateCreate(BaseModel):
    name: str
    party: str
    symbol: str
    manifesto: str
    image_url: str


class CandidateUpdate(BaseModel):
    name: Optional[str] = None
    party: Optional[str] = None
    symbol: Optional[str] = None
    manifesto: Optional[str] = None
    image_url: Optional[str] = None


class AadhaarVerifyRequest(BaseModel):
    name: str
    aadhaar: str


class VoteRequest(BaseModel):
    aadhaar: str
    candidate_id: str


class AdminLoginRequest(BaseModel):
    username: str
    password: str


# -------------------- Blockchain Persistence --------------------


async def load_blockchain() -> Blockchain:
    docs = await db.blockchain.find({}, {"_id": 0}).sort("index", 1).to_list(10000)
    if not docs:
        bc = Blockchain()
        # Persist genesis
        await db.blockchain.insert_one(bc.chain[0].to_dict())
        return bc
    blocks = [Block.from_dict(d) for d in docs]
    return Blockchain(blocks=blocks)


async def save_block(block: Block):
    await db.blockchain.insert_one(block.to_dict())


# -------------------- Seed Data --------------------


DEFAULT_CANDIDATES = [
    {
        "name": "Arjun Sharma",
        "party": "Progressive Alliance",
        "symbol": "Lotus",
        "manifesto": "Better education, digital India, and sustainable growth for every citizen.",
        "image_url": "https://images.unsplash.com/flagged/photo-1553642618-de0381320ff3",
    },
    {
        "name": "Vikram Patel",
        "party": "National Unity Party",
        "symbol": "Hand",
        "manifesto": "Healthcare access, farmer welfare, and job creation for youth.",
        "image_url": "https://images.pexels.com/photos/26872232/pexels-photo-26872232.jpeg",
    },
    {
        "name": "Rohan Verma",
        "party": "Youth Reform Front",
        "symbol": "Torch",
        "manifesto": "Empowering young leaders, startup ecosystem and skill development.",
        "image_url": "https://images.pexels.com/photos/37148308/pexels-photo-37148308.jpeg",
    },
    {
        "name": "Priya Nair",
        "party": "Green Vision Party",
        "symbol": "Leaf",
        "manifesto": "Climate action, clean energy, and protecting our forests.",
        "image_url": "https://images.unsplash.com/photo-1734456611474-13245d164868?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwzfHxwcm9mZXNzaW9uYWwlMjBoZWFkc2hvdCUyMHBvcnRyYWl0JTIwd29tYW4lMjBpbiUyMHN1aXR8ZW58MHx8fHwxNzgzMTU4MjU1fDA&ixlib=rb-4.1.0&q=85",
    },
    {
        "name": "Ananya Iyer",
        "party": "Citizens First",
        "symbol": "Star",
        "manifesto": "Transparent governance, women empowerment and public safety.",
        "image_url": "https://images.unsplash.com/photo-1614786269829-d24616faf56d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBoZWFkc2hvdCUyMHBvcnRyYWl0JTIwd29tYW4lMjBpbiUyMHN1aXR8ZW58MHx8fHwxNzgzMTU4MjU1fDA&ixlib=rb-4.1.0&q=85",
    },
    {
        "name": "Meera Kapoor",
        "party": "Digital Democracy Party",
        "symbol": "Circuit",
        "manifesto": "Tech-driven governance, e-voting, and secure digital identity for all.",
        "image_url": "https://images.unsplash.com/photo-1604904612715-47bf9d9bc670?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwyfHxwcm9mZXNzaW9uYWwlMjBoZWFkc2hvdCUyMHBvcnRyYWl0JTIwd29tYW4lMjBpbiUyMHN1aXR8ZW58MHx8fHwxNzgzMTU4MjU1fDA&ixlib=rb-4.1.0&q=85",
    },
]


async def seed_candidates_if_empty():
    count = await db.candidates.count_documents({})
    if count == 0:
        for c in DEFAULT_CANDIDATES:
            cand = Candidate(**c)
            await db.candidates.insert_one(cand.model_dump())
        logger.info("Seeded 6 default candidates")


@app.on_event("startup")
async def startup_event():
    await seed_candidates_if_empty()
    await load_blockchain()  # ensures genesis exists
    logger.info("Blockchain initialized")


# -------------------- Health --------------------


@api_router.get("/")
async def root():
    return {"message": "Blockchain E-Voting API", "status": "online"}


# -------------------- Aadhaar Verification --------------------


@api_router.post("/verify-aadhaar")
async def verify_aadhaar(req: AadhaarVerifyRequest):
    """Simulated Aadhaar verification (no gov API calls)."""
    if not req.name.strip():
        raise HTTPException(status_code=400, detail="Name is required")
    if not re.fullmatch(r"\d{12}", req.aadhaar):
        raise HTTPException(status_code=400, detail="Aadhaar must be exactly 12 digits")

    voter_hash = hash_aadhaar(req.aadhaar)
    bc = await load_blockchain()
    already_voted = bc.voter_has_voted(voter_hash)

    return {
        "verified": True,
        "name": req.name,
        "voter_hash": voter_hash,
        "already_voted": already_voted,
        "message": "Identity Verified" if not already_voted else "Identity Verified - Already voted",
    }


# -------------------- Admin --------------------


ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin123"


@api_router.post("/admin/login")
async def admin_login(req: AdminLoginRequest):
    if req.username == ADMIN_USERNAME and req.password == ADMIN_PASSWORD:
        return {"success": True, "token": "admin-session-token", "username": ADMIN_USERNAME}
    raise HTTPException(status_code=401, detail="Invalid admin credentials")


# -------------------- Candidates --------------------


@api_router.get("/candidates", response_model=List[Candidate])
async def get_candidates():
    docs = await db.candidates.find({}, {"_id": 0}).to_list(1000)
    return docs


@api_router.post("/candidates", response_model=Candidate)
async def add_candidate(req: CandidateCreate):
    cand = Candidate(**req.model_dump())
    await db.candidates.insert_one(cand.model_dump())
    return cand


@api_router.put("/candidates/{cand_id}", response_model=Candidate)
async def update_candidate(cand_id: str, req: CandidateUpdate):
    update = {k: v for k, v in req.model_dump().items() if v is not None}
    if not update:
        raise HTTPException(status_code=400, detail="No fields to update")
    result = await db.candidates.update_one({"id": cand_id}, {"$set": update})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Candidate not found")
    doc = await db.candidates.find_one({"id": cand_id}, {"_id": 0})
    return doc


@api_router.delete("/candidates/{cand_id}")
async def delete_candidate(cand_id: str):
    result = await db.candidates.delete_one({"id": cand_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Candidate not found")
    return {"success": True, "message": "Candidate deleted"}


# -------------------- Voting --------------------


@api_router.post("/vote")
async def cast_vote(req: VoteRequest):
    # Validate Aadhaar format
    if not re.fullmatch(r"\d{12}", req.aadhaar):
        raise HTTPException(status_code=400, detail="Invalid Aadhaar number")

    # Validate candidate exists
    candidate = await db.candidates.find_one({"id": req.candidate_id}, {"_id": 0})
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    voter_hash = hash_aadhaar(req.aadhaar)

    # Load chain and check double vote
    bc = await load_blockchain()
    if bc.voter_has_voted(voter_hash):
        raise HTTPException(status_code=403, detail="You have already voted.")

    # Add block
    new_block = bc.add_block(candidate_id=req.candidate_id, voter_hash=voter_hash)
    await save_block(new_block)

    return {
        "success": True,
        "message": "Vote Successful",
        "block": new_block.to_dict(),
        "candidate_name": candidate["name"],
    }


# -------------------- Results --------------------


@api_router.get("/results")
async def get_results():
    bc = await load_blockchain()
    candidates = await db.candidates.find({}, {"_id": 0}).to_list(1000)

    tally = {c["id"]: 0 for c in candidates}
    for block in bc.chain[1:]:  # skip genesis
        if block.candidate_id in tally:
            tally[block.candidate_id] += 1

    total_votes = sum(tally.values())
    results = []
    for c in candidates:
        votes = tally[c["id"]]
        percentage = round((votes / total_votes) * 100, 2) if total_votes > 0 else 0
        results.append(
            {
                "candidate_id": c["id"],
                "name": c["name"],
                "party": c["party"],
                "symbol": c["symbol"],
                "image_url": c["image_url"],
                "votes": votes,
                "percentage": percentage,
            }
        )

    results.sort(key=lambda x: x["votes"], reverse=True)
    winner = results[0] if results and total_votes > 0 else None
    validity = bc.is_chain_valid()

    return {
        "total_votes": total_votes,
        "results": results,
        "winner": winner,
        "blockchain_valid": validity["valid"],
        "total_blocks": len(bc.chain),
    }


# -------------------- Blockchain APIs --------------------


@api_router.get("/blockchain")
async def get_blockchain():
    bc = await load_blockchain()
    candidates = await db.candidates.find({}, {"_id": 0}).to_list(1000)
    cand_map = {c["id"]: c for c in candidates}

    blocks = []
    for b in bc.chain:
        data = b.to_dict()
        if data["candidate_id"] in cand_map:
            data["candidate_name"] = cand_map[data["candidate_id"]]["name"]
            data["candidate_party"] = cand_map[data["candidate_id"]]["party"]
        else:
            data["candidate_name"] = "Genesis Block" if data["index"] == 0 else "Unknown"
            data["candidate_party"] = "-"
        blocks.append(data)

    return {"chain": blocks, "length": len(blocks)}


@api_router.get("/validate")
async def validate_chain():
    bc = await load_blockchain()
    return bc.is_chain_valid()


@api_router.post("/blockchain/tamper-demo")
async def tamper_demo():
    """
    Educational endpoint: tampers with a block in memory to demonstrate validation failure.
    NOTE: Only tampers the copy — does NOT persist changes to DB.
    """
    bc = await load_blockchain()
    if len(bc.chain) < 2:
        return {"tampered": False, "message": "Not enough blocks to demonstrate tampering. Cast a vote first."}
    # Alter candidate_id of block 1 in-memory
    bc.chain[1].candidate_id = "TAMPERED"
    result = bc.is_chain_valid()
    return {"tampered": True, "validation": result}


@api_router.get("/stats")
async def stats():
    bc = await load_blockchain()
    total_candidates = await db.candidates.count_documents({})
    total_votes = len(bc.chain) - 1  # exclude genesis
    validity = bc.is_chain_valid()
    return {
        "total_votes": total_votes,
        "total_candidates": total_candidates,
        "total_blocks": len(bc.chain),
        "chain_valid": validity["valid"],
        "chain_validity_message": validity["reason"],
    }


# -------------------- App wiring --------------------

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
