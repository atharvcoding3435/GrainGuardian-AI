# GrainGuardian AI

IoT-Based Smart Grain Storage Monitoring System — helping small-scale Indian farmers monitor the condition of grains stored in warehouses.

## Tech Stack

**Frontend:** React, Vite, TypeScript, Tailwind CSS, shadcn/ui, React Router, Lucide React, Recharts  
**Backend:** Python, FastAPI, Pydantic, Uvicorn  
**Database/Auth (planned):** Supabase PostgreSQL, Supabase Authentication, Row Level Security (RLS)

## Project Decisions

- One farmer account = one warehouse
- One warehouse = one grain type (Wheat, Rice, or Maize)
- One warehouse = many storage units
- Farmers manually enter readings (initial version); no IoT simulator or hardware
- ML model development and integration handled separately; no ML in the website

## Repository Structure

```
GrainGuardian/
├── frontend/               # React + Vite + TypeScript app
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── components.json     # shadcn/ui
│   └── ...
├── backend/                # FastAPI Python app
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── requirements.txt
│   └── .env.example
├── docs/
├── .gitignore
└── README.md
```

## Getting Started

### Frontend

```powershell
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build
```

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload   # http://localhost:8000
```

### API

- `GET /api/health` — backend health check

## Status

Phase 1 (project setup) complete: frontend welcome page and backend health endpoint are running. Authentication, warehouse management, storage units, readings, and ML features are planned for later phases.
