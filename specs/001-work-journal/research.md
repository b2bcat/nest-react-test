# Research: Журнал работ (001-work-journal)

**Date**: 2026-05-25  
**Updated**: post-`/speckit-clarify` session 2026-05-25

## 1. Persistence: PostgreSQL + TypeORM

**Decision**: PostgreSQL 16 in Docker Compose; TypeORM with versioned migrations and seed scripts.

**Rationale**: Relational model fits dictionaries + journal entries; NestJS integration is mature.

**Alternatives considered**: MySQL (rejected — project standard PostgreSQL); Prisma (rejected — TypeORM chosen in plan).

## 2. Authentication & authorization

**Decision**: JWT access token; `users.role` ∈ `{ foreman, admin }`; PATCH/DELETE guarded by author-or-admin (FR-014).

**Rationale**: Clarification session: only author or admin may edit/delete; foreman sees all entries but mutates own only.

**Alternatives considered**: Any logged-in user can edit all (rejected per clarify Q2).

## 3. Reference data: combo Select + «Другое»

**Decision**: Separate seeded tables `measurement_units` and `executors`; API `GET` lists for UI; entry stores resolved `unit` and `executor_name` strings.

**Rationale**: Clarify Q1 (units) and Q4 (executors) — combo pattern consistent with work types; no free-text catalog pollution.

**Alternatives considered**: Free-text only (rejected); FK-only without «Другое» (rejected).

## 4. Journal default filter

**Decision**: Frontend initializes list query with `date=today` (local timezone); user may clear filter or pick range.

**Rationale**: Clarify Q5 — journal is day-oriented; API remains stateless.

**Alternatives considered**: Show all entries on load (rejected).

## 5. Date validation

**Decision**: Hard reject `performed_on` > today with 400 validation error (no confirm override).

**Rationale**: Clarify Q3 — unambiguous tests, aligns with FR-012.

## 6. Frontend stack

**Decision**: Vite, React 19, React Router 7, Ant Design 5, axios; `openapi-typescript` for DTOs.

**Rationale**: User requirements; contract-first constitution II.

## 7. Testing

**Decision**: Jest unit + e2e (Supertest), Vitest RTL, Playwright smoke; e2e covers 403 on unauthorized mutate.

**Rationale**: SC-005, constitution III–IV; FR-014 requires authz tests.

## 8. Auth UI order

**Decision**: Login UI (US5) in Phase 2.5 before journal pages (documented in tasks.md).

**Rationale**: FR-011; analyze remediation I1.
