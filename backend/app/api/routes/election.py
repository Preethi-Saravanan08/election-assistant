"""
api/routes/election.py
──────────────────────
Election data endpoints (public — no auth required):
  GET /api/election/timeline          → all events (optionally filter by state)
  GET /api/election/timeline/{state} → events for a specific state

Seeded automatically on first startup via election_service.seed_events().
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db import schemas
from app.services.election_service import get_events, seed_events

router = APIRouter(prefix="/api/election", tags=["election"])


@router.get("/timeline", response_model=List[schemas.ElectionEventResponse])
def timeline(
    state: Optional[str] = Query(None, description="Filter by state name"),
    db: Session = Depends(get_db),
):
    """
    Return election timeline events.
    Optional ?state=Tamil+Nadu filters to state-specific + nationwide events.
    """
    return get_events(db, state=state)


@router.get("/timeline/{state}", response_model=List[schemas.ElectionEventResponse])
def timeline_by_state(state: str, db: Session = Depends(get_db)):
    """Convenience path-param version: /api/election/timeline/Tamil%20Nadu"""
    return get_events(db, state=state)


@router.post("/seed", include_in_schema=False)
def seed(db: Session = Depends(get_db)):
    """Dev endpoint to re-seed election events."""
    seed_events(db)
    return {"message": "Seeded"}
