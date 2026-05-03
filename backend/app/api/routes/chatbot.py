"""
api/routes/chatbot.py
─────────────────────
AI chat endpoints (auth required):
  POST /api/chat/message         → send a message, get AI reply
  GET  /api/chat/sessions        → list user's chat sessions
  GET  /api/chat/sessions/{id}   → get a full session with messages

Flow:
  React ChatBox → POST /api/chat/message
               → chatbot_service.get_ai_reply()  (Anthropic Claude API)
               → persist user msg + assistant reply in DB
               → return ChatResponse to frontend
"""
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.db import models, schemas
from app.services.chatbot_service import get_ai_reply

router = APIRouter(prefix="/api/chat", tags=["chatbot"])


@router.post("/message", response_model=schemas.ChatResponse)
async def send_message(
    payload: schemas.ChatMessageCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Receive user message → call AI → persist both sides → return reply.
    If session_id is None a new ChatSession is created automatically.
    """
    # ── Resolve / create session ──────────────────────────────────────────────
    if payload.session_id:
        session = db.query(models.ChatSession).filter(
            models.ChatSession.id == payload.session_id,
            models.ChatSession.user_id == current_user.id,
        ).first()
        if not session:
            session = models.ChatSession(user_id=current_user.id)
            db.add(session)
            db.commit()
            db.refresh(session)
    else:
        session = models.ChatSession(
            user_id=current_user.id,
            title=payload.content[:60],   # first 60 chars become the title
        )
        db.add(session)
        db.commit()
        db.refresh(session)

    # ── Persist user message ──────────────────────────────────────────────────
    user_msg = models.ChatMessage(
        session_id=session.id,
        role="user",
        content=payload.content,
    )
    db.add(user_msg)
    db.commit()

    # ── Build conversation history for AI ────────────────────────────────────
    history = db.query(models.ChatMessage).filter(
        models.ChatMessage.session_id == session.id
    ).order_by(models.ChatMessage.created_at).all()

    ai_messages = [{"role": m.role, "content": m.content} for m in history]

    # ── Call AI service ───────────────────────────────────────────────────────
    reply_text = await get_ai_reply(
        messages=ai_messages,
        user_language=current_user.language,
        user_location=current_user.location,
    )

    # ── Persist assistant reply ───────────────────────────────────────────────
    bot_msg = models.ChatMessage(
        session_id=session.id,
        role="assistant",
        content=reply_text,
    )
    db.add(bot_msg)
    db.commit()
    db.refresh(session)

    # ── Return full updated message list ─────────────────────────────────────
    all_msgs = db.query(models.ChatMessage).filter(
        models.ChatMessage.session_id == session.id
    ).order_by(models.ChatMessage.created_at).all()

    return schemas.ChatResponse(
        session_id=session.id,
        reply=reply_text,
        messages=[schemas.ChatMessageResponse.model_validate(m) for m in all_msgs],
    )


@router.get("/sessions", response_model=List[schemas.ChatSessionResponse])
def get_sessions(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Return all chat sessions for the current user (without messages for performance)."""
    sessions = db.query(models.ChatSession).filter(
        models.ChatSession.user_id == current_user.id
    ).order_by(models.ChatSession.created_at.desc()).all()
    return sessions


@router.get("/sessions/{session_id}", response_model=schemas.ChatSessionResponse)
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Return one session with all its messages."""
    session = db.query(models.ChatSession).filter(
        models.ChatSession.id == session_id,
        models.ChatSession.user_id == current_user.id,
    ).first()
    return session
