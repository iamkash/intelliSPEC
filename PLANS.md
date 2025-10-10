# plans.md — Exec Plan for <feature / task name>

## Goal / End state

Describe exactly what success looks like for this feature. What should be implemented, behavior, interface, side effects, constraints.

## Context & background

- Why this feature is needed
- Dependencies it interacts with
- Any constraints / non-goals (what you are _not_ doing)

## Milestones & sub-tasks

1. Research & design
   - Investigate library X, feasibility, alternatives
   - Decide integration point
2. API / interface definition
   - Define method signatures, types, boundaries
3. Implementation
   - Module A
   - Module B
   - Glue / wiring
4. Tests
   - Unit tests
   - Integration tests
5. Validation / benchmarking / safety
   - Performance considerations
   - Edge-case handling
6. Review, polish, cleanup
   - Refactor, doc, prepare for merge

## Progress & status

- [ ] Task A
- [ ] Task B
- etc.

(As you do work, tick off or annotate dates / blockers)

## Surprises & discoveries

- Notes of things that changed during implementation
- Unexpected constraints, trade-offs encountered

## Decision log

| Decision                | Reasoning                              | Alternatives considered | Chosen option |
| ----------------------- | -------------------------------------- | ----------------------- | ------------- |
| e.g. Use library X vs Y | X integrates easier, more maintainable | Y faster, lighter       | Chose X       |

## Risks & mitigation

- What could go wrong (e.g. performance, compatibility)
- Backup approaches / fallback plan

## Done criteria & verification

- What tests / checks must pass
- How to verify feature correctness
- Any metrics / observability you need to set up

## Future enhancements (out of scope now)

- Things you’d like to add later but not for initial shipping
