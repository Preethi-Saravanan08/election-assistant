"""
db/models.py
────────────
SQLAlchemy ORM models — each class maps to one database table.

Relationships:
  User  ──< ChatSession ──< ChatMessage
  User  ──< UserProgress
  ElectionEvent  (standalone, seeded from election_service.py)
"""
from datetime import datetime
from sqlalchemy import (
    Boolean, Column, DateTime, ForeignKey,
    Integer, String, Text, Float
)
from sqlalchemy.orm import relationship

from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    id            = Column(Integer, primary_key=True, index=True)
    email         = Column(String(255), unique=True, index=True, nullable=False)
    full_name     = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    location      = Column(String(255), default="")
    language      = Column(String(10), default="en")   # en | hi | ta
    is_active     = Column(Boolean, default=True)
    created_at    = Column(DateTime, default=datetime.utcnow)

    # One user → many chat sessions
    chat_sessions = relationship("ChatSession", back_populates="user", cascade="all, delete-orphan")
    # One user → one progress record
    progress      = relationship("UserProgress", back_populates="user", uselist=False, cascade="all, delete-orphan")


class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("users.id"), nullable=False)
    title      = Column(String(255), default="New Conversation")
    created_at = Column(DateTime, default=datetime.utcnow)

    user     = relationship("User", back_populates="chat_sessions")
    messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan", order_by="ChatMessage.created_at")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id         = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("chat_sessions.id"), nullable=False)
    role       = Column(String(20), nullable=False)   # "user" | "assistant"
    content    = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    session = relationship("ChatSession", back_populates="messages")


class ElectionEvent(Base):
    __tablename__ = "election_events"

    id          = Column(Integer, primary_key=True, index=True)
    title       = Column(String(255), nullable=False)
    description = Column(Text, default="")
    event_date  = Column(DateTime, nullable=False)
    state       = Column(String(100), default="all")   # "Tamil Nadu" | "all" etc.
    status      = Column(String(20), default="upcoming")  # done | upcoming | soon
    category    = Column(String(50), default="general")   # registration | polling | results

    created_at  = Column(DateTime, default=datetime.utcnow)


class UserProgress(Base):
    __tablename__ = "user_progress"

    id               = Column(Integer, primary_key=True, index=True)
    user_id          = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    completed_steps  = Column(String(255), default="")   # comma-separated step ids "1,2,3"
    voter_score      = Column(Float, default=0.0)        # 0-100
    badges           = Column(String(255), default="")   # comma-separated badge names
    updated_at       = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="progress")
