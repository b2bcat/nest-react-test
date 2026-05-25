# Tasks: Журнал работ

**Input**: Design documents from `/specs/001-work-journal/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/openapi.yaml, quickstart.md

**Tests**: REQUIRED per constitution (Principles III–IV) and SC-005 — contract/e2e for API, unit for services, Vitest for UI components.

**Organization**: Tasks grouped by user story. **Phase 2.5 (US5 UI)** runs before US1/US2 frontend to satisfy FR-011.

**Synced**: 2026-05-25 after `/speckit-clarify` (units/executors combo, roles, default today filter, author-or-admin mutate).

## Format: `[ID] [P?] [Story] Description`

## Path Conventions

- **Backend**: `backend/src/`, `backend/test/`
- **Frontend**: `frontend/src/`, `frontend/tests/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Monorepo scaffold, Docker, env, tooling

- [X] T001 Create `docker-compose.yml` with services `postgres`, `backend`, `frontend` at repository root
- [X] T002 Create `.env.example` with `DATABASE_*`, `JWT_SECRET`, `SEED_FOREMAN_PASSWORD`, `SEED_ADMIN_PASSWORD`, `VITE_API_URL` at repository root
- [X] T003 Create root `README.md` with stack rationale, launch steps, and MVP scope (US1+US2 after Phase 2.5 auth UI)
- [X] T004 Initialize NestJS app in `backend/` (`nest new` structure, global prefix `api`)
- [X] T005 Initialize Vite React TypeScript app in `frontend/` with React Router
- [X] T006 [P] Configure ESLint and Prettier in `backend/package.json` and `backend/.eslintrc.cjs`
- [X] T007 [P] Configure ESLint and Prettier in `frontend/package.json` and `frontend/eslint.config.js`
- [X] T008 [P] Add `backend/Dockerfile` multi-stage build for NestJS
- [X] T009 [P] Add `frontend/Dockerfile` for Vite dev or nginx static per plan
- [X] T010 Add root `.gitignore` entries for `node_modules`, `.env`, `dist`, `coverage`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database, entities, migrations, seeds, JWT auth API, API types from contract — **BLOCKS all user stories**

**⚠️ CRITICAL**: No user story implementation until this phase is complete

- [X] T011 Configure TypeORM + PostgreSQL in `backend/src/app.module.ts` using env vars
- [X] T012 [P] Create `backend/src/users/entities/user.entity.ts` with `role` enum `foreman` | `admin` (FR-014)
- [X] T013 [P] Create `backend/src/work-types/entities/work-type.entity.ts` per data-model.md
- [X] T013a [P] Create `backend/src/measurement-units/entities/measurement-unit.entity.ts` (м³, м², п.м., шт., т)
- [X] T013b [P] Create `backend/src/executors/entities/executor.entity.ts` (seeded worker names)
- [X] T014 [P] Create `backend/src/work-log-entries/entities/work-log-entry.entity.ts` with FKs and `created_by_id` NOT NULL
- [X] T015 Create migration `backend/src/database/migrations/001_initial_schema.ts` (users, work_types, measurement_units, executors, work_log_entries)
- [X] T016 Implement idempotent seed in `backend/src/database/seeds/run-seed.ts` (foreman + admin users, ≥5 work types, units, executors per clarify)
- [X] T017 Add npm scripts `migration:run`, `migration:revert`, `seed` in `backend/package.json`
- [X] T018 Implement `backend/src/auth/auth.module.ts`, `auth.service.ts`, `auth.controller.ts` — `POST /api/auth/login` returns `{ accessToken, role }`
- [X] T019 Implement `backend/src/auth/jwt.strategy.ts`, `backend/src/common/guards/jwt-auth.guard.ts`, and `backend/src/common/guards/entry-mutate.guard.ts` (author or admin for PATCH/DELETE)
- [X] T020 Implement `backend/src/work-types/work-types.module.ts` — `GET /api/work-types`
- [X] T020a [P] Implement `backend/src/measurement-units/` — `GET /api/measurement-units`
- [X] T020b [P] Implement `backend/src/executors/` — `GET /api/executors`
- [X] T021 Register global `ValidationPipe`, CORS for `http://localhost:5173`, and prefix in `backend/src/main.ts`
- [X] T022 Add `GET /api/health` in `backend/src/app.controller.ts` (DB ping optional)
- [X] T023 [P] Configure Jest e2e in `backend/test/jest-e2e.json` and `backend/test/setup-e2e.ts` (test DB or compose)
- [X] T024 [P] Add `openapi-typescript` and `npm run generate:api-types` in `frontend/package.json` outputting to `frontend/src/api/types.ts` from `specs/001-work-journal/contracts/openapi.yaml`
- [X] T025 [P] Create `frontend/src/api/client.ts` with axios instance and JWT Bearer interceptor (import types from `api/types.ts`)
- [X] T026 [P] Configure Vitest + React Testing Library in `frontend/vite.config.ts` and `frontend/tests/setup.ts`
- [X] T027 Add e2e auth helper `backend/test/helpers/auth.helper.ts` (login → token for tests)

**Checkpoint**: Foundation ready — all dictionaries seeded, login returns role, reference GET APIs

---

## Phase 2.5: User Story 5 — Вход в систему (FR-011 prerequisite)

**Purpose**: Login UI and protected routes **before** journal UI (fixes analyze I1)

**Goal**: Без входа журнал недоступен; login/logout с JWT

**Independent Test**: Unauthenticated → redirect `/login`; valid credentials → journal; logout → blocked

### Tests for User Story 5 ⚠️ Write FIRST, ensure FAIL

- [X] T028 [P] [US5] E2e auth login 401/200 in `backend/test/e2e/auth.e2e-spec.ts`
- [X] T029 [P] [US5] Test protected route redirect in `frontend/tests/auth/ProtectedRoute.test.tsx`
- [X] T030 [P] [US5] Test login form submit in `frontend/tests/auth/LoginPage.test.tsx`

### Implementation for User Story 5

- [X] T031 [US5] Create `frontend/src/auth/AuthContext.tsx` (token storage, login, logout)
- [X] T032 [US5] Create `frontend/src/auth/LoginPage.tsx` with Ant Design Form
- [X] T033 [US5] Create `frontend/src/auth/ProtectedRoute.tsx` redirecting unauthenticated users
- [X] T034 [US5] Wire routes: `/login`, protected `/` journal shell in `frontend/src/routes.tsx`
- [X] T035 [US5] Add logout control placeholder in `frontend/src/layout/AppLayout.tsx` (used by journal later)
- [X] T036 [US5] Audit JWT guard on all work-log and work-types controllers in `backend/src/`

**Checkpoint**: FR-011 satisfied for UI — journal pages can only be built behind ProtectedRoute

---

## Phase 3: User Story 1 — Просмотр и фильтрация журнала (Priority: P1) 🎯 MVP

**Goal**: Прораб видит таблицу записей с сортировкой и фильтром по дате

**Independent Test**: Login → journal opens with `date=today` → table shows today's rows; clear filter shows all; empty state works

### Tests for User Story 1 ⚠️ Write FIRST, ensure FAIL

- [X] T037 [P] [US1] E2e test list/filter/sort in `backend/test/e2e/work-log-entries-list.e2e-spec.ts` per openapi.yaml
- [X] T038 [P] [US1] Unit tests for query filters in `backend/test/unit/work-log-entries.service.spec.ts`
- [X] T039 [P] [US1] Component test table/filter in `frontend/tests/journal/JournalPage.test.tsx`

### Implementation for User Story 1

- [X] T040 [US1] Implement `findAll` with filters/sort; embed `workType` and `canMutate` (author or admin) per entry in `backend/src/work-log-entries/work-log-entries.service.ts`
- [X] T041 [US1] Implement `GET /api/work-log-entries` in `backend/src/work-log-entries/work-log-entries.controller.ts` (JWT guard)
- [X] T042 [US1] Create `frontend/src/journal/useJournal.ts` with default query `date=today` (FR-003) and clear-filter action
- [X] T043 [US1] Create `frontend/src/journal/JournalPage.tsx` with Ant Design Table inside protected route
- [X] T044 [US1] Add DatePicker/range filter and sort controls in `frontend/src/journal/JournalPage.tsx` (FR-003 range)
- [X] T045 [US1] Add empty state message when no entries match filter in `frontend/src/journal/JournalPage.tsx`
- [X] T046 [US1] Mount `JournalPage` at protected `/` in `frontend/src/routes.tsx` (requires Phase 2.5 auth)

**Checkpoint**: US1 list works via authenticated UI

---

## Phase 4: User Story 2 — Добавление записи (Priority: P1)

**Goal**: Прораб создаёт запись через форму; справочник видов работ — только Select (FR-009, FR-010)

**Independent Test**: Login → create valid entry → appears in list; invalid → validation errors; reload persists

### Tests for User Story 2 ⚠️ Write FIRST, ensure FAIL

- [X] T047 [P] [US2] E2e test create + validation errors in `backend/test/e2e/work-log-entries-create.e2e-spec.ts`
- [X] T048 [P] [US2] Unit tests for date-not-future, volume>0 in `backend/test/unit/work-log-entries-validation.spec.ts`
- [X] T049 [P] [US2] Form validation + Select-only work type in `frontend/tests/journal/EntryForm.test.tsx`

### Implementation for User Story 2

- [X] T050 [P] [US2] Create DTOs `create-work-log-entry.dto.ts` in `backend/src/work-log-entries/dto/`
- [X] T051 [US2] Implement `create` with `created_by_id` from JWT in `backend/src/work-log-entries/work-log-entries.service.ts` (FR-012, FR-013)
- [X] T052 [US2] Implement `POST /api/work-log-entries` in `backend/src/work-log-entries/work-log-entries.controller.ts`
- [X] T053 [US2] Create `frontend/src/journal/EntryForm.tsx` with combo Select+Other for unit and executor (FR-004)
- [X] T054 [US2] Load work types, measurement-units, executors into Selects in `frontend/src/journal/EntryForm.tsx`
- [X] T055 [US2] Wire create submit in `frontend/src/journal/JournalPage.tsx` via `useJournal.ts`
- [X] T056 [US2] Display server validation errors in `frontend/src/journal/EntryForm.tsx`

**Checkpoint**: MVP — US1 + US2 + auth (Phases 1–4 + 2.5)

---

## Phase 5: User Story 3 — Редактирование и удаление (Priority: P2)

**Goal**: Прораб редактирует и удаляет записи; `GET :id` для формы редактирования

**Independent Test**: GET by id → edit → PATCH; DELETE with confirm → gone from list

### Tests for User Story 3 ⚠️ Write FIRST, ensure FAIL

- [X] T057 [P] [US3] E2e GET/PATCH/DELETE + 403 when foreman mutates other's entry in `backend/test/e2e/work-log-entries-mutate.e2e-spec.ts`
- [X] T058 [P] [US3] Unit tests update validation in `backend/test/unit/work-log-entries-update.spec.ts`

### Implementation for User Story 3

- [X] T059 [P] [US3] Create `update-work-log-entry.dto.ts` in `backend/src/work-log-entries/dto/`
- [X] T060 [US3] Implement `findOne`, `update`, `remove` with author-or-admin check in `backend/src/work-log-entries/work-log-entries.service.ts`
- [X] T061 [US3] Implement `GET`, `PATCH`, `DELETE /api/work-log-entries/:id` in `backend/src/work-log-entries/work-log-entries.controller.ts`
- [X] T062 [US3] Add edit mode to `frontend/src/journal/EntryForm.tsx` (load via GET `:id` or row, PATCH on save)
- [X] T063 [US3] Show Edit/Delete only when `entry.canMutate`; `Modal.confirm` on delete in `frontend/src/journal/JournalPage.tsx` (FR-008)
- [X] T064 [US3] Refresh list after update/delete in `frontend/src/journal/useJournal.ts`

**Checkpoint**: Full CRUD including contract `GET /work-log-entries/{id}`

---

## Phase 6: User Story 4 — Справочник видов работ (Priority: P2)

**Goal**: Acceptance verification only — implementation covered in Phase 2 seed + US2 Select (no duplicate work)

**Independent Test**: E2e confirms seeded work types; form has no free-text work type field

### Tests for User Story 4

- [X] T065 [P] [US4] E2e `GET /api/work-types` returns ≥5 seeded names in `backend/test/e2e/work-types.e2e-spec.ts`

### Implementation for User Story 4

- [X] T066 [US4] Document FR-009/FR-010 acceptance in `specs/001-work-journal/checklists/us4-dictionary.md` referencing T016, T054, T040

**Checkpoint**: US4 verified — dictionary enforced by seed + Select (analyze D1 resolved)

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Docs, CI, Swagger, integration smoke, quickstart validation

- [X] T067 [P] Add optional Swagger from OpenAPI in `backend/src/main.ts` at `/api/docs`
- [X] T068 [P] Add GitHub Actions workflow `.github/workflows/ci.yml` running backend and frontend tests (SC-005)
- [ ] T069 [P] Add Playwright (or Vitest browser) smoke: login → list → create in `frontend/e2e/journal-smoke.spec.ts`
- [X] T070 Run full `quickstart.md` flow and fix gaps in `README.md`
- [X] T071 [P] Document `docker compose up --build` in `README.md`
- [X] T072 Review eslint boundaries: no `frontend/` imports in `backend/` (constitution I)
- [X] T073 Regenerate `frontend/src/api/types.ts` after contract changes via `npm run generate:api-types`
- [X] T074 Final pass: `cd backend && npm run test:e2e` and `cd frontend && npm run test` and `npm run test:e2e` (if Playwright)

---

## Dependencies & Execution Order

### Phase Dependencies

| Phase | Depends on | Blocks |
|-------|------------|--------|
| 1 Setup | — | 2 |
| 2 Foundational | 1 | 2.5 |
| **2.5 US5 Auth UI** | 2 | 3, 4 (frontend) |
| 3 US1 | 2, **2.5** | — |
| 4 US2 | 3 list API | — |
| 5 US3 | 4 create | — |
| 6 US4 | 2, 4 | — |
| 7 Polish | 3–6 | — |

### User Story Dependencies

- **US5 (auth UI)**: After Foundational — **before US1/US2 frontend** (FR-011)
- **US1 (P1)**: After 2.5 — authenticated journal list
- **US2 (P1)**: After US1 — create + work type Select
- **US3 (P2)**: After US2 — GET/PATCH/DELETE
- **US4 (P2)**: Verification only after US2

### Parallel Opportunities

- Phase 1: T006–T009
- Phase 2: T012–T014, T023–T026
- Phase 2.5: T028–T030 tests parallel
- Per story: `[P]` test tasks parallel

---

## Implementation Strategy

### MVP (recommended path)

1. Phases **1 → 2 → 2.5** (setup, backend, **login UI**)
2. Phases **3 → 4** (list + create)
3. **STOP and VALIDATE** — full authenticated MVP
4. Phases 5–7 for full spec

### MVP task range

**T001–T056** (through US2 checkpoint) — includes FR-011 UI.

### Full delivery

**T001–T074**

---

## Notes

- Total tasks: **76** (T001–T074 + T013a, T013b, T020a, T020b); synced after clarify
- Contract source: `specs/001-work-journal/contracts/openapi.yaml`; types via `openapi-typescript` (T024)
- US5 backend auth remains in Phase 2; US5 frontend moved to Phase 2.5 per analyze I1
- `GET /work-log-entries/:id` covered in T057, T060, T061 (analyze E1)
