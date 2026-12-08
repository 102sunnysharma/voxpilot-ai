# VoxPilot AI — Progress Log

## Phase Overview

| Phase | Title | Status | Notes |
|---|---|---|---|
| 1 | Setup, API and UI foundation | PASSED | Verified via Pytest (4/4), `oxlint`, `vite build`, and Chrome smoke test (2026-12-07). |
| 2 | Database, businesses and agent setup | PASSED | Verified via Pytest (10/10 including Alembic fresh/existing & cross-tenant isolation), `oxlint`, `vite build`, and Chrome smoke test (2026-12-07). |
| 3 | Customers, orders, tickets, leads and tools | NOT STARTED | — |
| 4 | Knowledge base | NOT STARTED | — |
| 5 | Conversation engine and chat | NOT STARTED | — |
| 6 | Voice | NOT STARTED | — |
| 7 | Dashboard, security and reliability | NOT STARTED | — |
| 8 | Final verification and placement readiness | NOT STARTED | — |

---

## Integration Matrix (Mandatory)

| # | Connection | Expected result | Phase | Status | Evidence |
|---|---|---|---|---|---|
| 1 | Frontend → Backend health | Screen shows real health; clear error when backend is off | 1 | VERIFIED | `backend/tests/test_health.py` (4/4 passed) + Chrome smoke test (2026-12-07) + re-verified in Phase 2 Chrome smoke test (2026-12-07: `status: ok`, 0 console errors). |
| 2 | Tenant selector → tenant routes | Every request carries the selected tenant and returns only its data | 2 | VERIFIED | `backend/tests/test_tenants_and_agents.py` (`test_tenant_header_validation_errors`, `test_update_current_tenant_updates_only_selected_business`) + Chrome smoke test (2026-12-07: switching ABC Electronics ↔ GreenLeaf Home Goods updated only that business). |
| 3 | Tenant → Agent | The selected business's agent loads, never another's | 2 | VERIFIED | `backend/tests/test_tenants_and_agents.py` (`test_cross_tenant_agent_isolation_and_crud` returns 404 across tenants) + Chrome smoke test (2026-12-07: GreenLeaf loaded LeafCare Guide; ABC loaded Nova Support Assistant). |
| 4 | Onboarding UI → API → database | Saved profile and agent are still there after refresh | 2 | VERIFIED | Chrome smoke test (2026-12-07): edited Support Hours on `/business` and Tone + Draft Prompt on `/agent`, refreshed both pages (`F5`), and confirmed SQLite values persisted. |

---

## Phase 1 — Setup, API and UI foundation

- **Status:** `PASSED`
- **Summary:** FastAPI `/api/v1/health`, central JSON errors, restricted CORS, React + Vite + Tailwind v4 shell, light/night tokens, pre-first-paint theme script, and `HomePage`. Verified via Pytest (`4/4`), `oxlint`, `vite build`, and Chrome smoke test.

---

## Phase 2 — Database, businesses and agent setup

- **Status:** `PASSED`
- **Parts:**
  - **2.1 Database, migrations & tenant API:** Added SQLAlchemy `2.1.10` + Alembic `1.20.1`, SQLite engine with `PRAGMA foreign_keys=ON`, `tenants` and `agents` ORM models (`backend/app/db/models.py`), Alembic migration `d93ccd25bb87_create_tenants_and_agents.py`, idempotent demo seeding (`ABC Electronics` + `GreenLeaf Home Goods` with draft agents), `get_current_tenant` (`X-Demo-Tenant`), paginated `/api/v1/tenants` and `/api/v1/agents` routes, and `build_draft_system_prompt`.
  - **2.2 Onboarding UI & selector:** Fixed `/favicon.ico` 404 via `/favicon.svg` in `frontend/index.html`, added `X-Demo-Tenant` support in `frontend/src/api/client.js`, `useDemoTenant` hook, shared `Input`, `Textarea`, `Select`, `Toast` UI primitives, top-bar demo business selector + `"Demo mode, no authentication"` label in `AppShell.jsx`, `BusinessSetupPage.jsx` (`/business`), and `AgentSetupPage.jsx` (`/agent`) with editable draft system-prompt generator.

### Change-Impact Notes (Phase 2)
- `backend/app/core/config.py`: Imported by `main.py`, `health.py`, `db/session.py`, `alembic/env.py`. Added `database_url`. Re-verified via `test_health.py` + `test_tenants_and_agents.py`.
- `backend/app/api/v1/__init__.py`: Imported by `main.py`. Mounted `tenants` and `agents` routers. Re-verified via `test_health.py` + `test_tenants_and_agents.py`.
- `backend/app/main.py`: Imported by `uvicorn` and `tests/`. Added lifespan check to seed demo data when `tenants` table exists. Re-verified via `test_health.py` + live Uvicorn startup.
- `frontend/index.html`: Added `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`. Verified 0 console errors in Chrome smoke test (`200` on `/favicon.svg`).
- `frontend/src/api/client.js`: Added `X-Demo-Tenant` header forwarding and tenant/agent methods while preserving `getHealth()`. Re-verified via `oxlint`, `vite build`, and live Chrome smoke test.
- `frontend/src/components/AppShell.jsx` & `frontend/src/App.jsx`: Added Business Setup / Agent Setup nav links, demo business selector, and `"Demo mode, no authentication"` badge. Re-verified across desktop (`1280x800`), mobile (`375x812`), light, and night modes in Chrome.

### Automated Verification Results
- Backend Pytest (`backend\.venv\Scripts\python.exe -m pytest -v`): **10 passed** (4 Phase 1 + 6 Phase 2 tests including Alembic fresh/existing DB migration and cross-tenant 404 isolation).
- Frontend Lint (`npm run lint` / `oxlint`): **0 warnings, 0 errors** across 21 files.
- Frontend Production Build (`npm run build` / `vite build`): **Passed**.
- Live Chrome Smoke Test (2026-12-07): **Passed** (all 5 checks, 0 console errors, 0 backend errors).
