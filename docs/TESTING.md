# VoxPilot AI — Testing & Smoke Test Log

## Automated Test Commands

### Backend (Pytest)

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend (Lint & Production Build)

```powershell
cd frontend
npm run lint
npm run build
```

---

## Standard Smoke Test Procedure (Section 15A)

1. Start the backend using the README command (`uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload`).
2. Start the frontend using the README command (`npm run dev`).
3. Open `http://127.0.0.1:8000/api/v1/health` and confirm it returns `"status": "ok"`.
4. Open `http://localhost:5173` in the browser.
5. Test the main feature of the current phase from the screen.
6. Test one feature from an earlier phase again (from Phase 2 onward).
7. Check the browser console and the backend terminal for errors.
8. Record the dated result below.

---

## Smoke Test Result Log

### 2026-12-06 — Phase 1 (Setup, API and UI foundation)

- **Tester:** Agent (backend/build/server checks) + User review pending for browser steps 4–7
- **Automated suite results:**
  - `pytest -v`: **4/4 passed** (`tests/test_health.py`).
  - `npm run lint`: **0 warnings, 0 errors**.
  - `npm run build`: **Passed** (`vite build`).
- **Smoke test step results:**
  1. Start backend via Uvicorn (`127.0.0.1:8000`): **PASS** (started cleanly; `Application startup complete`).
  2. Start frontend via Vite (`localhost:5173`): **PASS** (ready in 712 ms; HTTP 200 with `<title>VoxPilot AI</title>`).
  3. Open `/api/v1/health`: **PASS** (`200 OK`, returned `status: "ok"`, `app_name: "VoxPilot AI"`, `mode: "DEMO"`).
  4. Open app in browser (`http://localhost:5173`): **NOT VERIFIED** (Chrome DevTools MCP could not attach: `DevToolsActivePort` missing).
  5. Test main feature (health display, light/night toggle persistence across refresh, clear error when backend is off, mobile drawer): **NOT VERIFIED** (awaiting user browser verification).
  6. Earlier-phase re-test: **N/A** (Phase 1 is the first phase).
  7. Backend terminal & browser console check: Backend terminal **PASS** (no errors; clean `GET /api/v1/health` 200 OK). Browser console **NOT VERIFIED** (awaiting user check).
- **Overall Phase 1 Smoke Test Status:** `READY FOR USER REVIEW` (steps 4–7 pending user confirmation).
