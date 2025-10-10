# Turnaround Execution Module User Story Plan

## Table of Contents
1. [Overview](#overview)
2. [Kanban Snapshot](#kanban-snapshot)
3. [Story Catalog](#story-catalog)
   - [Field & Supervisory Roles](#field--supervisory-roles)
   - [Operations & Support](#operations--support)
   - [Compliance & Partners](#compliance--partners)
4. [Assumptions](#assumptions)
5. [Next Steps](#next-steps)

---

## Overview
- Source: `docs/modules/turnaround-execution.md`.
- Focus: agentic-aided execution, permit validation, real-time collaboration.
- Status: all stories are **Backlog**.

## Kanban Snapshot
| Backlog | Discovery | In Design | In Build | Validate |
| --- | --- | --- | --- | --- |
| US-TAE-01..US-TAE-21 | - | - | - | - |

---

## Story Catalog

### Field & Supervisory Roles

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-TAE-01 | Superintendent | Real-time command center with AI anomaly detection and crew status | Backlog | Needs live data feeds + GPT-5 summarization. |
| US-TAE-02 | Field Supervisor | Update progress offline with permit validation and hazard prompts | Backlog | CRDT sync + safety module integration. |
| US-TAE-03 | Field Supervisor | Trigger variance reports with GPT-5 recommended actions | Backlog | Temporal workflows. |
| US-TAE-04 | Permit Coordinator | Validate permits, isolations, competencies before work starts | Backlog | Safety integration + guardrails. |
| US-TAE-05 | Safety Observer | Log incidents/near misses with agentic root cause triage | Backlog | Works offline, pushes to compliance queue. |

### Operations & Support

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-TAE-06 | Operations Leader | Monitor KPIs (SLOs, cost, productivity, risk) with AI insights | Backlog | ClickHouse dashboards. |
| US-TAE-07 | Cost Analyst | Compare live spend vs baseline, receive auto alerts on variance | Backlog | FinOps instrumentation. |
| US-TAE-08 | Logistics Lead | Ensure materials, rentals, and crews arrive on time with route optimizations | Backlog | Asset inventory integration. |
| US-TAE-09 | Remote Expert | Co-pilot sessions overlaying digital twin, enabling live annotations | Backlog | WebRTC + twin integration. |
| US-TAE-10 | Shift Lead | Generate AI-crafted toolbox talks highlighting risks and focus tasks | Backlog | Shared brief generator. |

### Compliance & Partners

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-TAE-11 | Compliance Officer | Real-time guardrails block non-compliant work progression | Backlog | Policy engine + workflow hooks. |
| US-TAE-12 | Compliance Officer | Produce evidence packs of execution (permits, logs, approvals) | Backlog | Evidence locker integration. |
| US-TAE-13 | Tenant Admin | Manage AI tool access, quotas, spend for execution module | Backlog | Governance console. |
| US-TAE-14 | Partner Supervisor | Scoped workspace for contractor tasks and performance tracking | Backlog | Delegated tenancy. |
| US-TAE-15 | Platform FinOps | Forecast runtime compute/GPT costs during execution window | Backlog | OpenCost data. |
| US-TAE-16 | QA Lead | Automated regression of execution workflows before cutover | Backlog | Tests run via GitHub Actions. |
| US-TAE-17 | SRE | Chaos drills for execution environment (node failure, network latency) | Backlog | LitmusChaos, Argo workflows. |
| US-TAE-18 | Change Manager | Generate communication packs for stakeholders after each shift | Backlog | Reporting service. |
| US-TAE-19 | Plant Owner Executive | Monitor multi-site execution health, contractor performance, and spend via GPT-5 executive briefs | Backlog | Requires governed cross-tenant reporting and FinOps dashboards. |
| US-TAE-20 | Contractor Programme Director | Coordinate execution tasks assigned to partner crews, submit variance reports, and receive AI guidance within delegated workspace | Backlog | Depends on tenancy delegation, guardrails, and contract metadata. |
| US-TAE-21 | OEM / Specialist Advisor | Review execution evidence for critical equipment or coatings and push guidance back into workflows | Backlog | Needs partner collaboration workflows and compliance approval. |

---

## Assumptions
- Turnaround execution consumes planning baseline (schedule, permits, resource assignments).
- GPT-5 available for live guidance; fallback models for limited connectivity.
- Safety, permit, and incident workflows rely on safety module and compliance pack integrations.

## Next Steps
1. Validate story coverage with execution leadership and safety/compliance teams.  
2. Prepare development plan (`docs/plans/turnaround-execution-development-plan.md`).  
3. Keep Kanban statuses consistent with project tooling once build commences.  
