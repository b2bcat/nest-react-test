# Work Journal

Monorepo for on-site work logging: **NestJS** API + **React** UI + **PostgreSQL**.

## Screenshots

| Journal with date filter | Edit entry |
|--------------------------|------------|
| ![Journal list](docs/screenshots/journal-list.png) | ![Edit form](docs/screenshots/journal-edit.png) |

## Why this stack

| Layer | Technologies | Benefits |
|-------|--------------|----------|
| **Backend** | NestJS 11, TypeORM, JWT | Modular architecture, DI, role guards (foreman/admin), DTO validation, consistent API style |
| **Frontend** | React 19, Vite 6, Ant Design 5 | Fast HMR, ready-made tables/forms/modals for the journal, type-safe client types from OpenAPI |
| **Database** | PostgreSQL 16 | Reliable FKs and CHECK constraints, TypeORM migrations, seeded reference data |
| **Infra** | Docker Compose | Postgres and services up with one command; secrets stay in local `.env` only |

**Contract-first:** OpenAPI at `specs/001-work-journal/contracts/openapi.yaml` keeps the API and frontend aligned before implementation.

## Stack

- Backend: NestJS 11, TypeORM, JWT auth (`foreman` / `admin`)
- Frontend: React 19, Vite 6, Ant Design 5, React Router 7
- Database: PostgreSQL 16

## Quick start

Requires **Node.js 20+** (`nvm use` reads `.nvmrc`).

```bash
cp .env.example .env
docker compose up -d postgres
cd backend && npm install && npm run migration:run && npm run seed && npm run start:dev
cd frontend && npm install && npm run dev
```

- API: http://localhost:3000/api
- Swagger UI: http://localhost:3000/api/docs
- UI: http://localhost:5173
- Default users: `foreman` / `foreman123`, `admin` / `admin123`

## Tests

Requires Postgres (same as dev):

```bash
docker compose up -d postgres
cd backend && npm run migration:run && npm run seed
cd backend && npm test && npm run test:e2e
cd frontend && npm test
```

CI runs on push via `.github/workflows/ci.yml`.

## Docker (full stack)

```bash
cp .env.example .env
docker compose up --build
```

## MVP scope

Authentication, journal with **today** as the default date filter, entry CRUD, and reference fields (work types, units, executors) via Select + “Other”.

Specification: `specs/001-work-journal/`
