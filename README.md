# Журнал работ (Work Journal)

Monorepo for foreman work logging: **NestJS** API + **React** UI + **PostgreSQL**.

## Stack

- Backend: NestJS 11, TypeORM, JWT auth (`foreman` / `admin`)
- Frontend: React 19, Vite 6, Ant Design 5, React Router 7
- Database: PostgreSQL 16

## Quick start

```bash
cp .env.example .env
docker compose up -d postgres
cd backend && npm install && npm run migration:run && npm run seed && npm run start:dev
cd frontend && npm install && npm run dev
```

- API: http://localhost:3000/api
- UI: http://localhost:5173
- Default users: `foreman` / `foreman123`, `admin` / `admin123`

## MVP scope

Phases 1–4: auth, journal list (default filter: today), create entry with combo unit/executor fields.

Spec: `specs/001-work-journal/`
