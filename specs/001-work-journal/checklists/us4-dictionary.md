# US4 Acceptance: Справочник видов работ

**Purpose**: Verify FR-009 and FR-010 without duplicate implementation (analyze D1 remediation)

**Created**: 2026-05-25

## Implementation references

| Requirement | Delivered by | Task IDs |
|-------------|--------------|----------|
| FR-010 Predfilled work types | Seed in `run-seed.ts` | T016 |
| FR-009 Separate dictionary table | `work_types` entity | T013, T015 |
| FR-009 Select only in form | Ant Design Select, no tags/input | T053, T054 |
| Work type name in list | `workType` embedded in list API | T040 |
| API list work types | `GET /api/work-types` | T020 |

## Verification checklist

- [ ] Seed contains ≥5 distinct work type names (Кладка перегородок, Монтаж опалубки, …)
- [ ] `GET /api/work-types` returns only active types (e2e T065)
- [ ] Entry form has no free-text field for work type name (test T049)
- [ ] Journal table shows `workType.name`, not raw UUID

## Notes

No separate US4 implementation phase — acceptance only after US2 complete.
