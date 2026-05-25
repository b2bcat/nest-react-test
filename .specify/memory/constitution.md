<!--
Sync Impact Report
- Version change: (template) → 1.0.0
- Modified principles: N/A (initial ratification from placeholders)
- Added sections: Technology Stack & Constraints, Development Workflow & Quality Gates
- Removed sections: none
- Templates: plan-template.md ✅ | spec-template.md ✅ (no changes required) |
  tasks-template.md ✅ | specify-rules.mdc ✅ | commands/*.md N/A (not present)
- Deferred: none
-->

# nest-react-test Constitution

## Core Principles

### I. Monorepo Separation

Backend and frontend MUST live in separate top-level directories (`backend/`,
`frontend/`). Shared code MUST reside only in an explicit shared package or
`contracts/` directory. Direct imports across backend and frontend source trees
are forbidden.

**Rationale**: Clear boundaries prevent coupling, simplify deployment, and keep
each tier independently testable.

### II. API Contract-First

Every HTTP API surface MUST be defined in `specs/<feature>/contracts/` before
implementation. The contract (OpenAPI or equivalent) is the source of truth.
Frontend data access MUST use types or clients derived from that contract.

**Rationale**: Contract-first design prevents drift between NestJS endpoints and
React consumers and enables parallel development.

### III. Test-First for Critical Paths (NON-NEGOTIABLE)

For P1 user stories: write failing tests → obtain approval → implement until
green. Contract tests are REQUIRED for every new or changed API endpoint.
Service-layer unit tests are REQUIRED for non-trivial business logic.

**Rationale**: Tests at boundaries and core logic catch regressions early in a
fullstack system where failures are expensive to debug end-to-end.

### IV. Integration at Boundaries

Integration tests are REQUIRED for: API endpoints (request/response against a
running app or test module), authentication and authorization flows, database
persistence, and primary frontend-to-API user journeys. Unit tests alone are
insufficient for cross-tier behavior.

**Rationale**: NestJS and React fail most often at integration points; boundary
tests provide the highest confidence per effort.

### V. Simplicity & Incremental Delivery

MVP delivery is P1 user story only. YAGNI applies: no speculative abstractions,
frameworks, or infrastructure. Any constitution violation MUST be recorded in the
plan's Complexity Tracking table with justification.

**Rationale**: Fullstack projects accumulate complexity quickly; incremental
delivery keeps the codebase reviewable and shippable.

## Technology Stack & Constraints

- **Backend**: NestJS with TypeScript; modular structure (modules, controllers,
  services, DTOs with validation).
- **Frontend**: React with TypeScript; component-driven UI with clear separation
  of presentation and data-fetching layers.
- **Persistence**: Chosen per feature in `plan.md` (e.g., PostgreSQL for
  production, SQLite for local dev); migrations MUST be versioned.
- **Tooling**: ESLint and Prettier enforced project-wide; environment config via
  `.env` files (never committed); secrets via environment variables only.
- **Structure**: Web application monorepo — `backend/` and `frontend/` at
  repository root; feature specs under `specs/<###-feature-name>/`.

## Development Workflow & Quality Gates

- Follow Spec Kit order: `/speckit-specify` → `/speckit-plan` → `/speckit-tasks`
  → `/speckit-implement` unless explicitly waived by the user.
- **Constitution Check** in `plan.md` MUST pass before Phase 0 research and be
  re-validated after Phase 1 design.
- Feature branches MUST follow project git conventions (see `.specify/extensions/git/`).
- Each user story MUST remain independently implementable, testable, and
  demonstrable per `spec.md` priorities.
- Commits SHOULD be atomic per task or logical group; use extension hooks when
  enabled.

## Governance

This constitution supersedes conflicting ad-hoc practices. Amendments require
running `/speckit-constitution`, updating version per semantic rules below, and
propagating changes to dependent templates. All implementation plans MUST
include a Constitution Check section; reviewers MUST verify compliance before
merge. Undocumented complexity is a governance failure.

**Amendment procedure**: Propose change → update this file → bump version → sync
templates listed in Sync Impact Report → commit with message referencing version.

**Versioning policy**: MAJOR = backward-incompatible principle removal or
redefinition; MINOR = new principle or materially expanded guidance; PATCH =
clarifications and non-semantic wording.

**Compliance review**: At plan creation, task generation, and PR review;
`/speckit-analyze` MAY flag constitution drift across spec, plan, and tasks.

Runtime development guidance: `.cursor/rules/specify-rules.mdc` and the current
feature `plan.md`.

**Version**: 1.0.0 | **Ratified**: 2026-05-25 | **Last Amended**: 2026-05-25
