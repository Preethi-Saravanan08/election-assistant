"""
db/database.py
──────────────
SQLAlchemy engine + session factory + Base declarative class.

All models (db/models.py) inherit from `Base`.
All routes use `get_db()` via FastAPI dependency injection (api/deps.py).
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.core.config import settings

# SQLite needs check_same_thread=False; ignored for other databases
connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    echo=settings.DEBUG,   # prints SQL when DEBUG=True
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """
    FastAPI dependency → yields a DB session, always closes it after the request.
    Usage in routes:  db: Session = Depends(get_db)
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all tables. Called once on startup from main.py."""
    Base.metadata.create_all(bind=engine)
