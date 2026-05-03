"""
services/election_service.py
────────────────────────────
Business logic for election timeline data.

seed_events()  → called from main.py on startup to populate the DB
get_events()   → called from api/routes/election.py to serve the timeline
"""
from datetime import datetime
from typing import List, Optional
from sqlalchemy.orm import Session

from app.db import models


# ── Seed data ─────────────────────────────────────────────────────────────────
SEED_EVENTS = [
    {
        "title": "Election Notification",
        "description": "Official notification issued by the Election Commission of India marking the start of the election process.",
        "event_date": datetime(2025, 3, 5),
        "state": "Tamil Nadu",
        "status": "done",
        "category": "general",
    },
    {
        "title": "Voter Registration Window Opens",
        "description": "Citizens can apply for new voter registration, corrections, or deletions at voters.eci.gov.in or nearest ERO.",
        "event_date": datetime(2025, 3, 12),
        "state": "Tamil Nadu",
        "status": "done",
        "category": "registration",
    },
    {
        "title": "Voter Registration Deadline",
        "description": "Last date to submit voter registration forms. Ensure your name is on the final electoral roll.",
        "event_date": datetime(2025, 4, 10),
        "state": "Tamil Nadu",
        "status": "done",
        "category": "registration",
    },
    {
        "title": "Voter Slip Distribution",
        "description": "Voter slips containing booth address and voter serial number distributed to all registered voters.",
        "event_date": datetime(2025, 4, 25),
        "state": "Tamil Nadu",
        "status": "done",
        "category": "general",
    },
    {
        "title": "Polling Day",
        "description": "Polling booths open 7:00 AM to 6:00 PM. Carry your photo ID. Exercise your right to vote!",
        "event_date": datetime(2025, 5, 12),
        "state": "Tamil Nadu",
        "status": "soon",
        "category": "polling",
    },
    {
        "title": "Vote Counting & Results",
        "description": "Counting of votes begins. Live results available at results.eci.gov.in.",
        "event_date": datetime(2025, 5, 15),
        "state": "Tamil Nadu",
        "status": "upcoming",
        "category": "results",
    },
    # ── National events ──────────────────────────────────────────────────────
    {
        "title": "Model Code of Conduct Active",
        "description": "MCC in force across all constituencies. Political parties must follow ECI guidelines.",
        "event_date": datetime(2025, 3, 5),
        "state": "all",
        "status": "done",
        "category": "general",
    },
]


def seed_events(db: Session) -> None:
    """Insert seed events only if the table is empty."""
    if db.query(models.ElectionEvent).count() > 0:
        return
    for ev in SEED_EVENTS:
        db.add(models.ElectionEvent(**ev))
    db.commit()


def get_events(db: Session, state: Optional[str] = None) -> List[models.ElectionEvent]:
    """
    Return timeline events ordered by date.
    If state is provided, return events for that state + nationwide ('all') events.
    """
    query = db.query(models.ElectionEvent)
    if state:
        query = query.filter(
            (models.ElectionEvent.state == state) |
            (models.ElectionEvent.state == "all")
        )
    return query.order_by(models.ElectionEvent.event_date).all()
