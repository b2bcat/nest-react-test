# Implementation Plan: Журнал работ

**Branch**: `001-work-journal` | **Date**: 2026-05-25 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-work-journal/spec.md` (includes Clarifications session 2026-05-25)

## Summary

Веб-приложение «Журнал работ» для прораба: учёт работ на объекте с фильтром **по умолчанию «сегодня»**, справочниками (виды работ, единицы, исполнители) через **Select + «Другое»**, JWT-аутентификация, роли **прораб / администратор** (edit/delete своих или любых записей). Monorepo `backend/` + `frontend/`, PostgreSQL, OpenAPI 1.1.0, полное тестирование.

## Technical Context

**Language/Version**: TypeScript 5.x; Node.js 20 LTS

**Primary Dependencies**:
- Backend: NestJS 11, TypeORM, `pg`, `@nestjs/jwt`, `passport-jwt`, `class-validator`, `bcrypt`
- Frontend: React 19, Vite 6, React Router 7, Ant Design 5, axios, `openapi-typescript`

**Storage**: PostgreSQL 16; tables: `users`, `work_types`, `measurement_units`, `executors`, `work_log_entries`

**Testing**: Jest unit/e2e, Vitest RTL, Playwright smoke; e2e for 403 authz

**Target Platform**: Docker Compose (local); Linux/macOS dev

**Project Type**: Web monorepo (`backend/`, `frontend/`)

**Constraints**: `.env` local only; FR-012 hard reject future dates; FR-014 role-based mutate

**Scale/Scope**: Single site; ~5 screens; dictionaries seeded

## Constitution Check

*GATE: Pass (pre- and post-design)*

| Principle | Status |
|-----------|--------|
| I Monorepo | ✓ `backend/`, `frontend/` |
| II Contract-first | ✓ `contracts/openapi.yaml` v1.1.0 |
| III Test-first P1 | ✓ tasks require failing tests first |
| IV Integration | ✓ e2e + Playwright smoke |
| V Incremental | ✓ MVP = Phases 1–4 + 2.5 auth; full spec through Phase 7 |

## Clarifications Integrated (2026-05-25)

| Topic | Decision | Plan impact |
|-------|----------|-------------|
| Units | Combo list + Other | `measurement_units` table + GET API |
| Executors | Combo list + Other | `executors` table + GET API |
| Edit/delete | Author or admin | `users.role`, guards, `canMutate` in API |
| Future date | Hard reject | DTO + service validation |
| Default filter | Today on open | `useJournal` initial `date=today` |

## Project Structure

```text
backend/src/
├── auth/
├── users/
├── work-types/
├── measurement-units/      # NEW
├── executors/              # NEW
├── work-log-entries/
├── database/migrations|seeds/
└── common/guards|decorators/

frontend/src/
├── api/
├── auth/
├── journal/                # default filter today
└── routes.tsx

specs/001-work-journal/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/openapi.yaml
├── quickstart.md
└── tasks.md
```

## Implementation Phases

### Phase A — Setup

Docker, Nest, Vite, ESLint, README

### Phase B — Foundational

DB schema (5 tables), seeds (users+roles, dictionaries), JWT login with `role` in response, reference GET endpoints

### Phase B2 — Auth UI (US5 frontend, before journal)

Login, ProtectedRoute, logout — **FR-011**

### Phase C — P1 (US1 + US2)

List with default today filter; create with combo fields; `created_by_id` on create

### Phase D — P2 (US3 + US4 verify)

GET/PATCH/DELETE with 403; US4 acceptance checklist only

### Phase E — Polish

CI, Swagger, Playwright smoke, quickstart validation

## Artifacts

| Artifact | Path | Status |
|----------|------|--------|
| Research | [research.md](./research.md) | Updated |
| Data model | [data-model.md](./data-model.md) | Updated |
| API contract | [contracts/openapi.yaml](./contracts/openapi.yaml) | v1.1.0 |
| Quickstart | [quickstart.md](./quickstart.md) | Updated |
| Tasks | [tasks.md](./tasks.md) | Sync with clarify |

## Next Command

```text
/speckit-tasks    # re-sync if tasks drifted
/speckit-analyze
/speckit-implement
```
