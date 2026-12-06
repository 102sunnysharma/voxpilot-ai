# VoxPilot AI — Architecture

> This document describes **only what currently exists** in the codebase (as of Phase 1).

## Current System Overview

```text
Browser (http://localhost:5173)
  └── React + Vite + Tailwind CSS
        ├── index.html (pre-paint theme script via localStorage)
        ├── hooks/useTheme.js (light/dark state + storage sync)
        ├── components/AppShell.jsx (desktop sidebar, mobile drawer, top bar, ThemeToggle)
        ├── pages/HomePage.jsx (System Health screen)
        └── api/client.js (fetch wrapper -> ApiError on network/HTTP errors)
              │
              │  GET http://127.0.0.1:8000/api/v1/health
              ▼
FastAPI Backend (http://127.0.0.1:8000)
  └── app/main.py (create_app, CORSMiddleware, exception handlers, /api/v1 router)
        ├── app/core/config.py (Settings via pydantic-settings)
        ├── app/core/logging.py (stdout logger setup)
        ├── app/core/errors.py (AppError + standard {"success": false, "error": {...}} envelope)
        ├── app/schemas/health.py (HealthResponse)
        └── app/api/v1/health.py (GET /health)
```

## Module Summary

### Backend (`backend/app/`)
- `main.py` — `create_app()`: initializes logging, restricts CORS to `CORS_ORIGINS` (`http://localhost:5173,http://127.0.0.1:5173`), attaches central exception handlers, mounts `/api/v1`.
- `core/config.py` — `Settings` & `get_settings()`: reads runtime config from environment variables / `backend/.env`.
- `core/errors.py` — `AppError` & `register_exception_handlers()`: converts domain errors, HTTP errors, validation errors (422), and unexpected exceptions (500) into `{"success": false, "error": {"code": "...", "message": "..."}}`.
- `core/logging.py` — `setup_logging()`: configures timestamped stdout logging.
- `api/v1/health.py` — `get_health()`: returns `status`, `app_name`, `environment`, `mode`, `version`, and UTC `timestamp`.

### Frontend (`frontend/src/`)
- `api/client.js` — `apiClient.getHealth()`: wraps `fetch`, parses backend JSON errors into `ApiError`, and produces a clear `BACKEND_UNREACHABLE` error when the backend is offline.
- `hooks/useTheme.js` — `useTheme()`: manages `'light' | 'dark'` state synced to `<html data-theme>`, `<meta name="color-scheme">`, and `localStorage` inside `try/catch`.
- `components/AppShell.jsx` & `ThemeToggle.jsx` — responsive layout with desktop sidebar, accessible mobile navigation drawer, mode badge, and light/night toggle on every route.
- `components/ui/` — reusable `Button`, `Card`, `Badge`, `Skeleton`, `EmptyState`, `ErrorState` styled exclusively through CSS theme tokens.
- `pages/HomePage.jsx` — displays loading skeleton, real backend health metrics, or actionable offline error state with retry.
