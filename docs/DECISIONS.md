# VoxPilot AI — Technical Decisions

## Phase 1 Decisions

1. **Python 3.14.2 Compatibility & Pinned Backend Versions**
   - **Decision:** Installed and pinned `fastapi==0.165.2`, `uvicorn==0.55.0`, `pydantic==2.14.4`, `pydantic-settings==2.16.4`, `python-dotenv==1.2.4`, `pytest==9.2.0`, and `httpx==0.29.0` in `backend/requirements.txt`.
   - **Reason:** Python `3.14.2` requires modern Pydantic v2 (`2.12+`) and FastAPI (`0.118.3+`).

2. **Frontend Stack & Tailwind CSS v4 Tokens**
   - **Decision:** Used Vite `8.4.1`, React `19.3.1`, `react-router-dom==7.18.7`, `tailwindcss==4.3.5`, and `@tailwindcss/vite==4.3.5` (pinned in `frontend/package.json`), with `oxlint` (`1.96.0`) for linting.
   - **Reason:** Matches Section 3 and maps Section 11 CSS custom properties via `@theme` in `frontend/src/index.css` with zero hard-coded component colours.

3. **First-Visit Light Theme & Pre-First-Paint Application**
   - **Decision:** `frontend/index.html` defaults to `data-theme="light"` and applies `localStorage.getItem('voxpilot_theme')` inside `try/catch` before first paint.
   - **Reason:** Guarantees light mode on first visit, prevents FOUC, and survives page refresh.

4. **Default API Base URL in Frontend Client**
   - **Decision:** `frontend/src/api/client.js` defaults to `http://127.0.0.1:8000/api/v1` when `VITE_API_BASE_URL` is unset.
   - **Reason:** Works out-of-the-box locally without requiring a `frontend/.env` file.

5. **Incremental Shared UI Primitives**
   - **Decision:** Built `Button`, `Card`, `Badge`, `Skeleton`, `EmptyState`, `ErrorState` in Phase 1; added `Input`, `Textarea`, `Select`, `Toast` in Phase 2. Remaining `Table`, `Pagination`, `ConfirmDialog` will be added in Phase 3.
   - **Reason:** Follows Rule 1 ("Build only the current phase").

---

## Phase 2 Decisions

6. **SQLAlchemy 2.1.10 & Alembic 1.20.1 with SQLite Foreign Keys & Batch Migrations**
   - **Decision:** Pinned `sqlalchemy==2.1.10` and `alembic==1.20.1`; enabled `PRAGMA foreign_keys=ON` on SQLite connections in `app/db/session.py` and `render_as_batch=True` in `alembic/env.py`.
   - **Reason:** SQLite disables foreign-key enforcement by default and requires batch mode for future `ALTER TABLE` schema migrations.

7. **Integer Primary Keys & JSON String-List Columns**
   - **Decision:** Used auto-increment integer primary keys (`id`) on `tenants` and `agents`, UTC timezone-aware `DateTime` timestamps, and SQLAlchemy `JSON` columns for `supported_languages`, `allowed_topics`, and `restricted_topics`.
   - **Reason:** Keeps URLs, `X-Demo-Tenant` headers, and SQLite queries simple while validating lists cleanly via Pydantic (`list[str]`).

8. **Second Demo Business & Idempotent Lifespan Seeding**
   - **Decision:** Seeded **ABC Electronics** (with draft agent *Nova Support Assistant*) and **GreenLeaf Home Goods** (with draft agent *LeafCare Guide*) via `seed_demo_data()` during FastAPI lifespan startup whenever the `tenants` table exists and has 0 rows.
   - **Reason:** Provides two distinct businesses immediately after `alembic upgrade head` without auto-creating tables outside Alembic. Both seeded agents start as `is_active=False` to respect Phase 5's activation gate.

9. **Draft System Prompt Generation Without Extra Endpoints**
   - **Decision:** Placed draft prompt generation in `backend/app/services/prompt_builder.py` (used when `POST /api/v1/agents` receives an empty `system_prompt`) and mirrored the template in `AgentSetupPage.jsx`'s **"Generate Draft Prompt"** button.
   - **Reason:** Lets users generate and edit the prompt directly in the UI before saving without adding endpoints outside Section 7's Phase 2 list.
