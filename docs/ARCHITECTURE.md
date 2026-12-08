# VoxPilot AI — Architecture

> This document describes **only what currently exists** in the codebase (as of Phase 2).

## Current System Overview

```text
Browser (http://localhost:5173)
  └── React + Vite + Tailwind CSS
        ├── index.html (pre-paint theme script via localStorage + /favicon.svg)
        ├── hooks/useTheme.js (light/dark state + storage sync)
        ├── hooks/useDemoTenant.js (loads demo tenants, persists selectedTenantId)
        ├── components/AppShell.jsx (sidebar, mobile drawer, demo business selector, mode badges, ThemeToggle)
        ├── pages/HomePage.jsx (System Health screen)
        ├── pages/BusinessSetupPage.jsx (/business: view/edit current tenant + create demo business)
        ├── pages/AgentSetupPage.jsx (/agent: list/create/edit tenant agents + draft prompt generator)
        └── api/client.js (fetch wrapper attaching X-Demo-Tenant header on tenant-scoped calls)
              │
              │  HTTP JSON (CORS restricted to localhost:5173 / 127.0.0.1:5173)
              ▼
FastAPI Backend (http://127.0.0.1:8000)
  └── app/main.py (create_app, lifespan seed_demo_data, CORSMiddleware, exception handlers)
        ├── app/core/config.py (Settings including database_url)
        ├── app/core/errors.py (AppError + standard {"success": false, "error": {...}} envelope)
        ├── app/api/v1/deps.py (get_current_tenant validates X-Demo-Tenant against SQLite)
        ├── app/api/v1/health.py (GET /api/v1/health)
        ├── app/api/v1/tenants.py (GET/POST /tenants, GET/PUT/PATCH /tenants/current)
        ├── app/api/v1/agents.py (GET/POST /agents, GET/PUT/PATCH /agents/{agent_id}, filtered by tenant_id)
        ├── app/services/prompt_builder.py (build_draft_system_prompt)
        └── app/db/ (SQLAlchemy engine/session with PRAGMA foreign_keys=ON, Tenant & Agent ORM models, seed.py)
              │
              ▼
SQLite Database (backend/voxpilot.db, managed by Alembic migrations)
  ├── tenants (id, created_at, name, industry, description, website, timezone, supported_languages, support_hours, escalation_process)
  └── agents (id, created_at, updated_at, tenant_id -> tenants.id, name, purpose, system_prompt, language, tone, allowed_topics, restricted_topics, handoff_rules, is_active)
```

## Key Flows

### Tenant Scoping (`get_current_tenant`)
1. Public demo endpoints `GET /api/v1/tenants` and `POST /api/v1/tenants` do not require `X-Demo-Tenant`.
2. Every other business/agent route depends on `get_current_tenant`, which validates `X-Demo-Tenant` as a positive integer and loads the matching `Tenant` row (returning `400` if missing/invalid or `404` if unknown).
3. Agent queries (`GET /agents`, `GET/PUT/PATCH /agents/{agent_id}`) always filter by `Agent.tenant_id == tenant.id`, returning `404 AGENT_NOT_FOUND` for records belonging to another business.
