"""
db/schemas.py
─────────────
Pydantic v2 schemas for request validation and response serialization.
They form the contract between the HTTP layer (routes) and the DB layer (models).

Naming pattern:
  <Model>Base     – shared fields
  <Model>Create   – fields required to create a record (input)
  <Model>Update   – optional fields for PATCH
  <Model>Response – fields returned to the client (output)
"""
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, field_validator


# ── Auth / Token ──────────────────────────────────────────────────────────────
class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# ── User ──────────────────────────────────────────────────────────────────────
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    location: Optional[str] = ""
    language: Optional[str] = "en"


class UserCreate(UserBase):
    password: str

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    location: Optional[str] = None
    language: Optional[str] = None


class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Chat ──────────────────────────────────────────────────────────────────────
class ChatMessageCreate(BaseModel):
    content: str
    session_id: Optional[int] = None   # None → create a new session


class ChatMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatSessionResponse(BaseModel):
    id: int
    title: str
    created_at: datetime
    messages: List[ChatMessageResponse] = []

    model_config = {"from_attributes": True}


class ChatResponse(BaseModel):
    session_id: int
    reply: str
    messages: List[ChatMessageResponse]


# ── Election ──────────────────────────────────────────────────────────────────
class ElectionEventResponse(BaseModel):
    id: int
    title: str
    description: str
    event_date: datetime
    state: str
    status: str
    category: str

    model_config = {"from_attributes": True}


# ── Progress ──────────────────────────────────────────────────────────────────
class ProgressUpdate(BaseModel):
    step_id: int          # step being marked complete
    completed: bool = True


class ProgressResponse(BaseModel):
    completed_steps: List[int]
    voter_score: float
    badges: List[str]

    model_config = {"from_attributes": True}
