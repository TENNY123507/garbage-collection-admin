# Garbage Collection Admin System

Admin-only web platform for managing waste collection areas, customer accounts, monthly billing, payment tracking, and automated WhatsApp notifications.

## Quick Start (One Command)
1. Copy `.env.example` to `.env` and fill in your environment variables.
2. Install dependencies and start the local development server:

    npm install && npm run dev

## Project Architecture
- `src/app/` — UI pages (calls `/api` routes only)
- `src/app/api/` — Next.js backend API routes
- `src/components/` — Reusable UI components
- `src/services/` — Core business logic (billing math, reminders, retries)
- `src/repositories/` — Database queries and data access layer
- `src/constants/` — Centralized theme tokens and display strings
