# VoxPilot AI — Technical Decisions

## Phase 1 Decisions

1. **Python 3.14.2 Compatibility & Pinned Backend Versions**
   - **Decision:** Installed and pinned `fastapi==0.165.2`, `uvicorn==0.55.0`, `pydantic==2.14.4`, `pydantic-settings==2.16.4`, `python-dotenv==1.2.4`, `pytest==9.2.0`, and `httpx==0.29.0` in `backend/requirements.txt`.
   - **Reason:** Python `3.14.2` is the installed interpreter on this machine and requires modern Pydantic v2 (`2.12+`) and FastAPI (`0.118.3+`). All 4 Pytest tests pass cleanly on these pinned versions.

2. **Frontend Stack & Tailwind CSS v4 Tokens**
   - **Decision:** Used Vite `8.4.1`, React `19.3.1`, `react-router-dom==7.18.7`, `tailwindcss==4.3.5`, and `@tailwindcss/vite==4.3.5` (pinned in `frontend/package.json`), with `oxlint` (`1.96.0`) for linting.
   - **Reason:** Matches the fixed technology table (React + Vite, plain JSX, React Router, Tailwind CSS) and maps all Section 11 CSS custom properties (`--bg`, `--surface`, `--border`, `--text`, `--text-muted`, `--primary`, `--on-primary`, `--success`, `--warning`, `--danger`) via `@theme` in `frontend/src/index.css` so no component uses hard-coded colours.

3. **First-Visit Light Theme & Pre-First-Paint Application**
   - **Decision:** `frontend/index.html` defaults to `data-theme="light"` and runs a small synchronous inline `<script>` inside `try/catch` to read `localStorage.getItem('voxpilot_theme')` before CSS/React mounts.
   - **Reason:** Ensures first visit is always light mode, avoids flash of wrong theme, survives browser refresh, and safely degrades to light mode if `localStorage` is blocked.

4. **Default API Base URL in Frontend Client**
   - **Decision:** `frontend/src/api/client.js` reads `import.meta.env.VITE_API_BASE_URL` and falls back to `http://127.0.0.1:8000/api/v1`.
   - **Reason:** Lets the frontend connect out-of-the-box in local development without requiring a separate `frontend/.env` setup step, while still allowing overrides via `frontend/.env.example`.

5. **Minimal Shared UI Scope for Phase 1**
   - **Decision:** Built the shared UI primitives needed in Phase 1 (`Button`, `Card`, `Badge`, `Skeleton`, `EmptyState`, `ErrorState`) plus `AppShell` and `ThemeToggle` in `frontend/src/components/`. Form, table, pagination, toast, and confirm-dialog primitives (`Input`, `Select`, `Table`, `Pagination`, `ConfirmDialog`, `Toast`) will be added in Phases 2–3 when those screens exist.
   - **Reason:** Follows rule 1 ("Build only the current phase") and Section 13 ("Create folders only when needed").
