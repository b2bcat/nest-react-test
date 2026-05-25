# Data Model: Журнал работ

**Date**: 2026-05-25 (updated after `/speckit-clarify`)  
**ORM**: TypeORM  
**Database**: PostgreSQL 16

## Entity Relationship

```text
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│    users    │     │ work_log_entries │     │   work_types    │
├─────────────┤     ├──────────────────┤     ├─────────────────┤
│ id (PK)     │──┐  │ id (PK)          │  ┌──│ id (PK)         │
│ username    │  └─│ created_by_id(FK)│  │  │ name (unique)   │
│ password_hash│    │ work_type_id(FK) │──┘  └─────────────────┘
│ role        │    │ performed_on     │
│ display_name│    │ volume           │     ┌─────────────────┐
└─────────────┘    │ unit (resolved)  │     │measurement_units│
                   │ executor_name    │     ├─────────────────┤
                   │ created_at       │     │ id, name        │
                   └──────────────────┘     └─────────────────┘
                                            ┌─────────────────┐
                                            │   executors     │
                                            ├─────────────────┤
                                            │ id, full_name   │
                                            └─────────────────┘
```

Справочники `measurement_units` и `executors` используются для Select в UI; в записи журнала хранятся **итоговые строки** `unit` и `executor_name` (после выбора из списка или «Другое»).

## Tables

### `users`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | UUID | PK | |
| `username` | VARCHAR(64) | UNIQUE, NOT NULL | Login |
| `password_hash` | VARCHAR(255) | NOT NULL | bcrypt |
| `role` | VARCHAR(16) | NOT NULL | `foreman` \| `admin` (FR-014) |
| `display_name` | VARCHAR(128) | NOT NULL | |
| `created_at` | TIMESTAMPTZ | NOT NULL | |

**Seed**: `foreman` (role foreman), `admin` (role admin); пароли из `.env.example`.

### `work_types`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | UUID | PK | |
| `name` | VARCHAR(200) | UNIQUE, NOT NULL | |
| `is_active` | BOOLEAN | NOT NULL, default true | |
| `created_at` | TIMESTAMPTZ | NOT NULL | |

**Seed**: ≥5 видов работ (FR-010).

### `measurement_units`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | UUID | PK | |
| `name` | VARCHAR(32) | UNIQUE, NOT NULL | м³, м², п.м., шт., т |
| `sort_order` | SMALLINT | NOT NULL, default 0 | UI order |
| `is_active` | BOOLEAN | NOT NULL, default true | |

**Seed**: м³, м², п.м., шт., т. «Другое» — только в UI, не строка в таблице.

### `executors`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | UUID | PK | |
| `full_name` | VARCHAR(200) | UNIQUE, NOT NULL | |
| `is_active` | BOOLEAN | NOT NULL, default true | |
| `sort_order` | SMALLINT | NOT NULL, default 0 | |

**Seed**: ≥3–5 типовых ФИО работников/бригадиров.

### `work_log_entries`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | UUID | PK | |
| `performed_on` | DATE | NOT NULL | FR-012: ≤ today |
| `work_type_id` | UUID | FK, NOT NULL | |
| `volume` | DECIMAL(12,3) | NOT NULL, > 0 | FR-013 |
| `unit` | VARCHAR(32) | NOT NULL | Resolved label (catalog or «Другое» text) |
| `executor_name` | VARCHAR(200) | NOT NULL | Resolved FIO (catalog or «Другое») |
| `created_by_id` | UUID | FK → users.id, NOT NULL | FR-007/008 authorization |
| `created_at` | TIMESTAMPTZ | NOT NULL | |
| `updated_at` | TIMESTAMPTZ | NOT NULL | |

**Indexes**: `performed_on`, `work_type_id`, `created_by_id`.

## Authorization (FR-007, FR-008, FR-014)

| Action | foreman | admin |
|--------|---------|-------|
| Create entry | ✓ | ✓ |
| Update entry | own only | any |
| Delete entry | own only | any |
| List / read | ✓ all | ✓ all |

API returns **403** if foreman attempts PATCH/DELETE on another user's entry. UI hides Edit/Delete when `canMutate === false`.

## Validation Rules

| Rule | Field(s) | Error |
|------|----------|-------|
| All required | form fields | 400 |
| `performed_on` ≤ today | performed_on | 400 |
| `volume` > 0 | volume | 400 |
| `unit` 1–32 chars, not empty | unit | 400 |
| `executor_name` 2–200 chars | executor_name | 400 |
| «Другое» unit without text | unit | 400 (client + server) |
| «Другое» executor without text | executor_name | 400 |
| Active work_type_id | work_type_id | 400 |

## Query Parameters (list) — FR-003

| Param | Type | Description |
|-------|------|-------------|
| `date` | ISO date | Exact day (frontend default: today on first load) |
| `dateFrom` / `dateTo` | ISO date | Inclusive range |
| `sort` | `asc` \| `desc` | Default `desc` |

If `date` and range both set, `date` wins.

## Migrations & Seeds

1. `001_initial_schema` — all tables + FKs + indexes.
2. `npm run seed` — users (foreman, admin), work types, units, executors, sample entries.
