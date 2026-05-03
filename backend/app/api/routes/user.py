"""
api/routes/user.py
──────────────────
Authenticated user endpoints:
  GET  /api/user/me          → return current user profile
  PUT  /api/user/me          → update profile (name, location, language)
  GET  /api/user/progress    → return voter-ready score + completed steps
  POST /api/user/progress    → mark a guide step complete/incomplete
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.db import models, schemas
from app.utils.helpers import parse_int_list, serialize_int_list, parse_str_list, serialize_str_list

router = APIRouter(prefix="/api/user", tags=["user"])


@router.get("/me", response_model=schemas.UserResponse)
def get_me(current_user: models.User = Depends(get_current_user)):
    """Return the authenticated user's profile."""
    return current_user


@router.put("/me", response_model=schemas.UserResponse)
def update_me(
    payload: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Update name, location or language preference."""
    if payload.full_name is not None:
        current_user.full_name = payload.full_name
    if payload.location is not None:
        current_user.location = payload.location
    if payload.language is not None:
        current_user.language = payload.language
    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/progress", response_model=schemas.ProgressResponse)
def get_progress(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Return voter-ready progress: completed steps, score, and earned badges."""
    prog = db.query(models.UserProgress).filter(
        models.UserProgress.user_id == current_user.id
    ).first()
    return schemas.ProgressResponse(
        completed_steps=parse_int_list(prog.completed_steps if prog else ""),
        voter_score=prog.voter_score if prog else 0.0,
        badges=parse_str_list(prog.badges if prog else ""),
    )


@router.post("/progress", response_model=schemas.ProgressResponse)
def update_progress(
    payload: schemas.ProgressUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Mark a guide step as complete or incomplete.
    Recalculates voter_score and awards badges automatically.
    5 steps total → 20 pts each → score out of 100.
    """
    prog = db.query(models.UserProgress).filter(
        models.UserProgress.user_id == current_user.id
    ).first()
    if not prog:
        prog = models.UserProgress(user_id=current_user.id)
        db.add(prog)

    steps = parse_int_list(prog.completed_steps)

    if payload.completed and payload.step_id not in steps:
        steps.append(payload.step_id)
    elif not payload.completed and payload.step_id in steps:
        steps.remove(payload.step_id)

    prog.completed_steps = serialize_int_list(steps)
    prog.voter_score = round(len(steps) / 5 * 100, 1)

    # Badge logic
    badges = parse_str_list(prog.badges)
    if len(steps) >= 1 and "first-step" not in badges:
        badges.append("first-step")
    if len(steps) >= 5 and "voter-ready" not in badges:
        badges.append("voter-ready")
    prog.badges = serialize_str_list(badges)

    db.commit()
    db.refresh(prog)
    return schemas.ProgressResponse(
        completed_steps=parse_int_list(prog.completed_steps),
        voter_score=prog.voter_score,
        badges=parse_str_list(prog.badges),
    )
