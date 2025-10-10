# Turnaround Planning Module User Story Plan

## Table of Contents
1. [Overview](#overview)
2. [Kanban Snapshot](#kanban-snapshot)
3. [Story Catalog](#story-catalog)
   - [Planners & Controllers](#planners--controllers)
   - [Engineering & Safety](#engineering--safety)
   - [Leadership & Partners](#leadership--partners)
4. [Assumptions](#assumptions)
5. [Next Steps](#next-steps)

---

## Overview
- Source: `docs/modules/turnaround-planning.md`.
- Stories emphasize agentic planning workflows, multitenant orchestration, and GPT-5 assistance.
- All stories currently **Backlog**.

## Kanban Snapshot
| Backlog | Discovery | In Design | In Build | Validate |
| --- | --- | --- | --- | --- |
| US-TAP-01..US-TAP-21 | - | - | - | - |

> Status note: backlog only until squads pick up work.

---

## Story Catalog

### Planners & Controllers

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-TAP-01 | Turnaround Planner | Import scope from inspections/NDT/integrity with dedupe via GPT-5 agent | Backlog | Requires cross-module ingestion. |
| US-TAP-02 | Turnaround Planner | Scenario engine compares cost/schedule/resource impacts across options | Backlog | Leverages analytics + simulation. |
| US-TAP-03 | Turnaround Planner | Auto-generate baseline schedule with critical path and risk commentary | Backlog | GPT-5 summarization w/ guardrails. |
| US-TAP-04 | Turnaround Planner | Batch approve scope changes with audit trail and version history | Backlog | Temporal-based approvals. |
| US-TAP-05 | Cost Controller | Receive real-time what-if forecasts and variance alerts | Backlog | Integrates FinOps metrics. |

### Engineering & Safety

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-TAP-06 | Engineering Lead | Link digital twin layouts for scaffold/crane path planning | Backlog | Requires 3D integration. |
| US-TAP-07 | Safety Lead | Ensure all tasks have permits, hazard controls, and PPE requirements | Backlog | Ties to safety module. |
| US-TAP-08 | Safety Lead | Generate safety readiness dashboards and AI focus points for plan reviews | Backlog | GPT-5 insights + dashboards. |
| US-TAP-09 | Maintenance Planner | Reserve assets, rentals, and materials with conflict detection | Backlog | Depends on asset inventory module. |
| US-TAP-10 | Scheduler | Create crew/resource leveling suggestions respecting labor agreements | Backlog | Constraint solver integration. |

### Leadership & Partners

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-TAP-11 | Operations Leader | Executive dashboard summarizing readiness, risks, decision logs | Backlog | ClickHouse + GPT-5 narrative. |
| US-TAP-12 | Finance Leader | Visibility into budget vs forecast with scenario comparison | Backlog | FinOps instrumentation. |
| US-TAP-13 | Contractor Manager | Delegated workspace to review assigned scope and submit bids | Backlog | Tenant delegation features. |
| US-TAP-14 | Compliance Officer | Track regulatory obligations within scopes and ensure approvals | Backlog | Guardrail, evidence integration. |
| US-TAP-15 | Tenant Admin | Configure template packs (permits, checklists) by vertical/region | Backlog | Uses template model. |
| US-TAP-16 | Platform FinOps | Forecast compute/storage/GPT costs for planning workloads | Backlog | OpenCost tie-in. |
| US-TAP-17 | Change Manager | Produce communication packs with GPT-5 summaries per stakeholder | Backlog | Reporting + localization. |
| US-TAP-18 | QA Lead | Validate plan versions automatically against corporate standards | Backlog | Automated policy checks. |
| US-TAP-19 | Plant Owner Executive | Receive GPT-5 readiness briefs spanning all owned sites and contractors with drill-down to critical scopes | Backlog | Requires governed cross-tenant reporting and compliance approvals. |
| US-TAP-20 | Contractor Programme Director | Coordinate multi-company turnaround scope via delegated workspace, sharing AI insights and bid status | Backlog | Depends on tenancy delegation, contract metadata, and guardrail policies. |
| US-TAP-21 | OEM / Paint Manufacturer Advisor | Provide product-specific recommendations based on planned tasks and historical performance | Backlog | Needs data-sharing workflows, template pack updates, compliance review. |

---

## Assumptions
- Turnaround planning consumes inspection/integrity outputs already tenant-scoped.
- GPT-5 orchestrator available via MCP; plan templates stored using template pack tables.
- Integration with asset inventory, safety, and compliance modules required before execution.

## Next Steps
1. Review story set with turnaround and finance stakeholders.  
2. Align with upcoming development plan (`docs/plans/turnaround-planning-development-plan.md`).  
3. Sync statuses with delivery tooling when backlog is refined into sprints.  
