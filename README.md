# Blink Arena

Production-ready baseline for a tech-fest webcam blink game with multi-mode gameplay, analytics, and real-time leaderboard.

## 1) System architecture (text diagram)

```text
┌───────────────────────────────────────────── Browser (React + Tailwind) ─────────────────────────────────────────────┐
│                                                                                                                      │
│  Webcam API ──> CV Hook (MediaPipe in-browser or backend stream fallback) ─┐                                        │
│                                                                              │ pointer/blink events                 │
│  Game Engine (Classic / Blitz / Survival / Math / Duel) <───────────────────┘                                        │
│      │                                                                                                               │
│      ├── Score + Combo + Power-ups + Analytics                                                                        │
│      ├── Adaptive Difficulty + AI Coach                                                                               │
│      └── Submit final result via REST                                                                                 │
│                                                                                                                      │
│  Live Leaderboard UI <──── WebSocket updates ─── FastAPI backend                                                     │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
                                            │
                                            │ REST + WS
                                            ▼
┌──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                           FastAPI Backend                                                            │
│  /api/scores (POST)   /api/leaderboard (GET)   /api/ws/leaderboard/{mode} (WS)                                     │
│  Ranking: score DESC, completion_time ASC, created_at ASC                                                           │
│  Modules: api, services, schemas, models, db                                                                         │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
                                            │
                                            ▼
                                  SQLite (local fest deployment)
                                  (swap-ready for Firestore/PostgreSQL)
```

## 2) Folder structure

```text
backend/
  app/
    api/routes.py
    core/{config.py,db.py}
    models/score.py
    schemas/score.py
    services/{leaderboard.py,ws.py}
    main.py
  tests/test_health.py
  requirements.txt
cv_module/
  blink_engine.py
frontend/
  src/
    components/{GameHUD.jsx,LeaderboardPanel.jsx}
    game/engine.js
    hooks/{useLeaderboard.js,useWebcamPointer.js}
    services/api.js
    styles/index.css
    {App.jsx,main.jsx}
  {index.html,package.json,vite.config.js,tailwind.config.js,postcss.config.js}
```

## 3) Backend (FastAPI)

- `POST /api/scores`: stores player profile, mode, score, completion time, and analytics.
- `GET /api/leaderboard?mode=...`: returns top 10 sorted by required ranking logic.
- `WS /api/ws/leaderboard/{mode}`: pushes leaderboard updates instantly.
- DB model already includes `player_name`, `score`, `timestamp`, and `mode` (+ analytics fields).

## 4) Frontend (React + Tailwind)

- Neon arcade-themed dashboard.
- Mode switcher for all required modes.
- Live HUD with score/combo/accuracy/reaction/blink metrics.
- Real-time leaderboard panel using WebSocket stream.
- Webcam preview + pointer overlay scaffolding for blink interaction.

## 5) Computer Vision module (Python)

`cv_module/blink_engine.py` includes:
- MediaPipe FaceMesh integration.
- EAR calculation from left/right eye landmarks.
- Blink detection with threshold + cooldown.
- Smoothed face-center pointer tracking.
- Standalone preview utility for calibration and hardware validation.

## 6) Real-time leaderboard

1. Player finishes game.
2. Frontend posts score to `/api/scores`.
3. Backend recomputes top list for mode.
4. Backend broadcasts JSON update to channel subscribers.
5. Leaderboard panels refresh with no polling.

## 7) Deployment steps

### Local (recommended for fest)

1. Backend
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
2. Frontend
   ```bash
   cd frontend
   npm install
   npm run dev -- --host 0.0.0.0 --port 5173
   ```
3. Set env if needed:
   - `VITE_API_URL=http://<server-ip>:8000/api`
   - `VITE_WS_URL=ws://<server-ip>:8000/api/ws/leaderboard`

### Online

- Backend: deploy FastAPI on Render/Railway/Fly.io.
- Frontend: deploy Vite build to Vercel/Netlify.
- Replace SQLite with PostgreSQL/Firestore for shared persistent leaderboard.
- Add TLS (`wss://`) for WebSocket in production.

## 8) Testing strategy

- Unit tests:
  - EAR correctness and blink edge cases in `cv_module`.
  - Score and ranking logic in backend services.
- API tests:
  - `/health`, score submission validation, leaderboard sorting.
- E2E tests:
  - Simulate game session (correct/wrong blinks) and verify final rank.
- Perf tests:
  - verify CV loop reaches >=20 FPS on fest hardware.
- Reliability tests:
  - network interruption + reconnect behavior for WS leaderboard display mode.

## Notes for festival operations

- Use a single “operator dashboard” laptop for scoreboard display.
- Keep one-click restart flow (front-end reset state + quick player entry).
- Use local LAN deployment to avoid internet dependency during event.
