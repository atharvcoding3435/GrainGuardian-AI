# GrainGuardian AI — Project Notes

## Overview

IoT-Based Smart Grain Storage Monitoring System for small-scale Indian farmers.

## Business Rules

1. One farmer account can have only one warehouse.
2. One warehouse can have only one grain type: Wheat, Rice, or Maize.
3. A warehouse can have multiple storage units.
4. Farmers manually enter temperature, humidity, and grain moisture readings (initial version).
5. No sensor simulator or physical IoT hardware required now.
6. ML model development and integration performed separately; no ML in the website.

## Tech Stack

Frontend: React, Vite, TypeScript, Tailwind CSS, shadcn/ui, React Router, Lucide React, Recharts  
Backend: Python, FastAPI, Pydantic, Uvicorn  
Database/Auth: Supabase PostgreSQL, Supabase Authentication, RLS (planned)
