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

### 2026-12-06 / 2026-12-07 — Phase 1 (Setup, API and UI foundation)

- **Tester:** Agent (automated tests + Chrome DevTools browser verification)
- **Automated suite results:**
  - `pytest -v`: **4/4 passed** (`tests/test_health.py`).
  - `npm run lint`: **0 warnings, 0 errors**.
  - `npm run build`: **Passed** (`vite build`).
- **Smoke test step results:**
  1. Start backend via Uvicorn (`127.0.0.1:8000`): **PASS**.
  2. Start frontend via Vite (`localhost:5173`): **PASS**.
  3. Open `/api/v1/health`: **PASS** (`200 OK`, `status: "ok"`, `mode: "DEMO"`).
  4. Open app in browser (`http://localhost:5173`): **PASS**.
  5. Test main feature (first-visit light mode, Night toggle + refresh persistence, mobile `375x812` drawer, live health card, backend-off `BACKEND_UNREACHABLE` alert): **PASS**.
  6. Earlier-phase re-test: **N/A** (first phase).
  7. Backend terminal & browser console check: **PASS** (backend clean; browser console had 0 JS errors after reload and 1 `/favicon.ico` 404 fixed in Phase 2).
- **Overall Phase 1 Smoke Test Status:** `PASSED` (verified 2026-12-07).

### 2026-12-07 — Phase 2 (Database, businesses and agent setup)

- **Tester:** Agent (automated tests + Chrome DevTools browser verification in `isolatedContext="phase2-smoke-test"`)
- **Automated suite results:**
  - `pytest -v`: **10/10 passed** (`tests/test_health.py` + `tests/test_tenants_and_agents.py`).
  - `npm run lint`: **0 warnings, 0 errors** across 21 files.
  - `npm run build`: **Passed** (`vite build`).
- **Smoke test step results:**
  1. Start backend via Uvicorn (`127.0.0.1:8000`): **PASS** (migrated DB seeded ABC Electronics & GreenLeaf Home Goods).
  2. Start frontend via Vite (`localhost:5173`): **PASS** (ready in 756 ms).
  3. Open `/api/v1/health`: **PASS** (`200 OK`, `status: "ok"`, `mode: "DEMO"`).
  4. Open app in browser (`http://localhost:5173`): **PASS** (`Demo mode, no authentication` visible; selector populated with ABC Electronics and GreenLeaf Home Goods).
  5. Test Phase 2 main features: **PASS**
     - On `/business`: edited ABC Electronics Support Hours (`Mon-Fri 9:00 AM - 7:00 PM EST`), saved, reloaded page (`F5`), confirmed value persisted; switched selector to GreenLeaf Home Goods and confirmed isolated data (`Mon-Sat 8:00 AM - 7:00 PM PST`).
     - On `/agent`: confirmed GreenLeaf loaded `LeafCare Guide` and switching back to ABC Electronics loaded `Nova Support Assistant`; clicked `Generate Draft Prompt`, edited Tone (`Warm, clear, and helpful`), saved, reloaded page (`F5`), confirmed persisted.
     - Verified Night mode (`--bg: #0b1120`) and mobile width (`375x812`) drawer open/close with zero horizontal overflow.
  6. Earlier-phase re-test (Phase 1): **PASS** (`Backend is healthy and responding`, `DEMO mode`, theme toggle working).
  7. Backend terminal & browser console check: **PASS** (0 browser console errors, `/favicon.svg` 200 OK, backend terminal clean `200 OK` on all requests).
- **Overall Phase 2 Smoke Test Status:** `PASSED` (verified 2026-12-07).
