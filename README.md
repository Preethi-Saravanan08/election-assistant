# 🗳️ VoteAssist — Election Assistant

A full-stack civic tech app that guides Indian citizens through the election process with an AI chatbot, personalized timelines, step-by-step guides, and voter-progress tracking.

---

## 🏗️ Architecture

```
User (Browser)
    │
    ▼
React Frontend (port 3000)
    │  axios + JWT in Authorization header
    ▼
FastAPI Backend (port 8000)
    │
    ├── /api/auth/*      → JWT auth (register / login)
    ├── /api/user/*      → profile + progress
    ├── /api/election/*  → timeline events (public)
    └── /api/chat/*      → AI chatbot (Anthropic Claude)
    │
    ├── SQLite / PostgreSQL  (SQLAlchemy ORM)
    └── Anthropic Claude API (claude-sonnet-4-20250514)
```

---

## 📁 Project Structure

```
election-assistant/
├── backend/
│   ├── app/
│   │   ├── main.py               ← FastAPI app, startup, CORS, router mounting
│   │   ├── core/
│   │   │   ├── config.py         ← Pydantic settings (env vars, DB URL, secret key)
│   │   │   └── security.py       ← bcrypt hashing, JWT create/decode
│   │   ├── db/
│   │   │   ├── database.py       ← SQLAlchemy engine, SessionLocal, init_db()
│   │   │   ├── models.py         ← User, ChatSession, ChatMessage, ElectionEvent, UserProgress
│   │   │   └── schemas.py        ← Pydantic v2 request/response schemas
│   │   ├── api/
│   │   │   ├── deps.py           ← get_db(), get_current_user() dependencies
│   │   │   └── routes/
│   │   │       ├── auth.py       ← POST /register, POST /login
│   │   │       ├── user.py       ← GET/PUT /me, GET/POST /progress
│   │   │       ├── election.py   ← GET /timeline
│   │   │       └── chatbot.py    ← POST /message, GET /sessions
│   │   ├── services/
│   │   │   ├── chatbot_service.py  ← Anthropic API call + rule-based fallback
│   │   │   └── election_service.py ← seed_events(), get_events()
│   │   └── utils/
│   │       └── helpers.py        ← parse/serialize int and str lists
│   └── requirements.txt
│
└── frontend/
    └── src/
        ├── assets/styles/theme.css   ← Design tokens, global styles
        ├── components/
        │   ├── UI/
        │   │   ├── Button.js         ← Reusable button (primary/secondary/ghost)
        │   │   ├── Card.js           ← Hover-lift card wrapper
        │   │   ├── Navbar.js         ← Fixed top nav with back button
        │   │   ├── Loader.js         ← Centered spinner
        │   │   └── ProgressBar.js    ← Animated fill bar
        │   ├── Chat/
        │   │   ├── ChatBox.js        ← Full chat UI: messages + input + suggestions
        │   │   └── MessageBubble.js  ← Single left/right chat bubble
        │   ├── Timeline/
        │   │   └── TimelineItem.js   ← Single event row with dot + line
        │   └── Guide/
        │       └── StepCard.js       ← Step icon + description + checklist
        ├── pages/
        │   ├── Login.js      ← Login + Register form
        │   ├── Home.js       ← Dashboard: score, action cards, quick timeline
        │   ├── Timeline.js   ← Full election timeline
        │   ├── Chat.js       ← AI chatbot page
        │   └── Guide.js      ← 5-step voting guide with completion screen
        ├── services/
        │   ├── api.js              ← Axios base instance + JWT interceptor
        │   ├── authService.js      ← login(), register(), logout(), getMe()
        │   ├── electionService.js  ← fetchTimeline(), fetchProgress(), updateProgress()
        │   └── chatbotService.js   ← sendMessage(), fetchSessions()
        ├── context/
        │   └── AuthContext.js  ← Global auth state + useAuth() hook
        ├── hooks/
        │   └── useFetch.js     ← Generic loading/error/data hook
        ├── App.js    ← Router + ProtectedRoute + BottomNav
        └── index.js  ← React entry point
```

---

## 🚀 Quick Start

### 1. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — set ANTHROPIC_API_KEY (optional, fallback works without it)

# Run
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Configure
cp .env.example .env
# REACT_APP_API_URL=http://localhost:8000  (already set)

# Run
npm start
```

App: http://localhost:3000

---

## 🔑 Environment Variables

### Backend (`backend/.env`)

| Variable                    | Default                 | Description                          |
|-----------------------------|-------------------------|--------------------------------------|
| `DATABASE_URL`              | `sqlite:///./election.db` | SQLite (dev) or PostgreSQL (prod)  |
| `SECRET_KEY`                | *(change this!)*        | JWT signing secret                   |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30`                  | JWT expiry                           |
| `ANTHROPIC_API_KEY`         | *(optional)*            | Claude AI — rule-based fallback if not set |
| `CORS_ORIGINS`              | `http://localhost:3000` | Allowed frontend origins             |

### Frontend (`frontend/.env`)

| Variable              | Default                    | Description       |
|-----------------------|----------------------------|-------------------|
| `REACT_APP_API_URL`   | `http://localhost:8000`    | Backend base URL  |

---

## 🔗 API Endpoints

| Method | Path                      | Auth | Description                    |
|--------|---------------------------|------|--------------------------------|
| POST   | `/api/auth/register`      | ❌   | Register new user              |
| POST   | `/api/auth/login`         | ❌   | Login, get JWT                 |
| GET    | `/api/user/me`            | ✅   | Get profile                    |
| PUT    | `/api/user/me`            | ✅   | Update profile                 |
| GET    | `/api/user/progress`      | ✅   | Get voter-ready score          |
| POST   | `/api/user/progress`      | ✅   | Mark guide step complete       |
| GET    | `/api/election/timeline`  | ❌   | Get election events            |
| POST   | `/api/chat/message`       | ✅   | Send chat message, get AI reply |
| GET    | `/api/chat/sessions`      | ✅   | List chat sessions             |

---

## 🤖 AI Chatbot

The chatbot calls **Anthropic claude-sonnet-4-20250514** if `ANTHROPIC_API_KEY` is set. Without it, a rule-based fallback handles common questions about registration, IDs, booth finding, and voting hours — so the app is fully functional without a paid API key during development.

---

## 🛡️ Security

- Passwords hashed with **bcrypt** via `passlib`
- Auth via **JWT** (HS256, 30-min expiry)
- CORS configured for frontend origin only
- All protected routes require `Authorization: Bearer <token>`

---

## 🌐 Production Deployment

1. Switch `DATABASE_URL` to PostgreSQL
2. Set `DEBUG=False`, `SECRET_KEY` to a random 64-char string
3. Build frontend: `npm run build` → serve `build/` via nginx
4. Run backend with gunicorn: `gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker`

---

*Made for civic participation — Every vote counts 🇮🇳*
