# Quickstart: Журнал работ

**Feature**: `001-work-journal`  
**Branch**: `001-work-journal`

## Prerequisites

- Node.js 20+
- Docker & Docker Compose
- npm (or pnpm with workspace config)

## Stack (summary)

| Layer | Choice |
|-------|--------|
| Backend | NestJS, TypeORM, PostgreSQL, JWT |
| Frontend | React, Vite, TypeScript, React Router, Ant Design, axios |
| Infra | Docker Compose (`postgres`, `backend`, `frontend`) |

See [plan.md](./plan.md) and [research.md](./research.md) for rationale.

## 1. Clone and configure

```bash
cd nest-react-test
cp .env.example .env
# Edit .env if needed (DB password, JWT secret)
```

## 2. Start database (minimal dev)

```bash
docker compose up -d postgres
```

Wait until Postgres is healthy (`docker compose ps`).

## 3. Backend setup

```bash
cd backend
npm install
npm run migration:run
npm run seed
npm run start:dev
```

API: http://localhost:3000/api  
Health (if implemented): http://localhost:3000/api/health

## 4. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

UI: http://localhost:5173

## 5. Login (after seed)

Default dev credentials (from `.env.example` / seed):

| User | Role | Password env |
|------|------|----------------|
| `foreman` | прораб (own entries edit/delete) | `SEED_FOREMAN_PASSWORD` |
| `admin` | администратор (any entry edit/delete) | `SEED_ADMIN_PASSWORD` |

Journal opens with **today's entries** filtered by default (FR-003).

## 6. Full stack via Docker Compose

```bash
# from repo root
docker compose up --build
```

- Frontend: http://localhost:5173  
- Backend: http://localhost:3000/api  
- Postgres: localhost:5432

## 7. Run tests

```bash
# Backend
cd backend && npm run test && npm run test:e2e

# Frontend
cd frontend && npm run test
```

## 8. Common issues

| Issue | Fix |
|-------|-----|
| ECONNREFUSED to DB | Ensure `postgres` is up; check `DATABASE_HOST` |
| 401 on API | Login again; check `Authorization: Bearer <token>` |
| CORS errors | Backend must allow `http://localhost:5173` |
| Empty work types | Run `npm run seed` in backend |

## MVP scope

MVP = Phases 1–4 in `tasks.md` (T001–T056): setup, backend, **auth UI (Phase 2.5)**, journal list, create entry.

## Next steps

- Analyze: `/speckit-analyze`
- Implement: `/speckit-implement`
