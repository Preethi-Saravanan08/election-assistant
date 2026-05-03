"""
api/routes/auth.py
──────────────────
Authentication endpoints:
  POST /api/auth/register  → create account, return JWT
  POST /api/auth/login     → verify credentials, return JWT

Flow:
  Request → route → security.hash_password / verify_password → DB → TokenResponse
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password, create_access_token
from app.db.database import get_db
from app.db import models, schemas

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=schemas.TokenResponse, status_code=201)
def register(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    """
    Create a new user account.
    Returns a JWT so the client is immediately logged in after sign-up.
    """
    # Duplicate email check
    if db.query(models.User).filter(models.User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = models.User(
        email=payload.email,
        full_name=payload.full_name,
        hashed_password=hash_password(payload.password),
        location=payload.location or "",
        language=payload.language or "en",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Create empty progress row for this user
    progress = models.UserProgress(user_id=user.id)
    db.add(progress)
    db.commit()

    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}


@router.post("/login", response_model=schemas.TokenResponse)
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    """
    Verify email + password, return JWT.
    """
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account deactivated")

    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}
