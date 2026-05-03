"""
main.py
───────
FastAPI application entry point.

Startup sequence:
  1. Create DB tables (init_db)
  2. Seed election events if DB is empty (seed_events)
  3. Mount all API routers
  4. Configure CORS so React frontend can call the API

Run locally:
  cd backend
  uvicorn app.main:app --reload --port 8000

Docs:
  http://localhost:8000/docs   (Swagger UI)
  http://localhost:8000/redoc  (ReDoc)
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.database import get_db, init_db
from app.services.election_service import seed_events

# ── Route routers ─────────────────────────────────────────────────────────────
from app.api.routes.auth import router as auth_router
from app.api.routes.user import router as user_router
from app.api.routes.election import router as election_router
from app.api.routes.chatbot import router as chatbot_router

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "Backend API for the Election Assistant civic tech app. "
        "Provides authentication, election timeline data, AI chatbot, "
        "and voter-progress tracking."
    ),
)

# ── CORS ──────────────────────────────────────────────────────────────────────
# Allows the React dev server (localhost:3000) to call the FastAPI backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(user_router)
app.include_router(election_router)
app.include_router(chatbot_router)


# ── Startup ───────────────────────────────────────────────────────────────────
@app.on_event("startup")
def on_startup():
    """Initialize DB and seed data on first run."""
    init_db()
    db = next(get_db())
    seed_events(db)
    db.close()


# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/", tags=["health"])
def root():
    return {"status": "ok", "app": settings.APP_NAME, "version": settings.APP_VERSION}


@app.get("/health", tags=["health"])
def health():
    return {"status": "healthy"}
