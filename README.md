# VoxPilot AI

A local, browser-based AI customer support platform where businesses configure their own support agent, manage document knowledge, run safe backend tools, and handle text and voice interactions.

> **Note:** VoxPilot AI is a local educational/portfolio prototype and is not production-ready.

## Prerequisites (Verified on Windows 10/11)

- **Python:** 3.14.2 (`python --version`)
- **Node.js & npm:** Node v24.13.0, npm 11.6.2 (`node --version`, `npm --version`)
- **Git:** 2.52.0+

## Project Structure

```text
voxpilot-ai/
├── backend/       FastAPI app, core config/errors/logging, Pytest suite
├── frontend/      React + Vite + Tailwind CSS UI
├── docs/          PROGRESS.md, DECISIONS.md, ARCHITECTURE.md, TESTING.md
├── .gitignore
├── README.md
└── VoxPilot_Build_Prompt_v2.md
```

## Setup (Fresh Machine — Windows PowerShell)

### 1. Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\alembic.exe upgrade head
```

> Starting the backend automatically seeds two demo businesses (**ABC Electronics** and **GreenLeaf Home Goods**) with draft support agents if the database is empty.

### 2. Frontend Setup

```powershell
cd frontend
npm install
```

## Running the App

Start the backend in one terminal and the frontend in a second terminal.

### Start Backend (`http://127.0.0.1:8000`)

```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000 --reload
```

Health check URL: `http://127.0.0.1:8000/api/v1/health`

### Start Frontend (`http://localhost:5173`)

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

## Running Tests & Checks

### Backend Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend Lint & Production Build

```powershell
cd frontend
npm run lint
npm run build
```
