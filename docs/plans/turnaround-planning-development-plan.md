# Turnaround Planning Module Development Plan

## Table of Contents
1. [Purpose](#purpose)
2. [Scope & Objectives](#scope--objectives)
3. [Milestones](#milestones)
4. [Workstreams](#workstreams)
   - [WS-TAP-1 Data & Template Packs](#ws-tap-1-data--template-packs)
   - [WS-TAP-2 Planning Engine](#ws-tap-2-planning-engine)
   - [WS-TAP-3 Experience & Collaboration](#ws-tap-3-experience--collaboration)
   - [WS-TAP-4 Integrations](#ws-tap-4-integrations)
   - [WS-TAP-5 Compliance & Governance](#ws-tap-5-compliance--governance)
   - [WS-TAP-6 Observability & Quality](#ws-tap-6-observability--quality)
5. [Dependencies](#dependencies)
6. [Resourcing](#resourcing)
7. [Next Actions](#next-actions)

---

## Purpose
Translate turnaround planning requirements into engineering tasks; keep all items in **Backlog** until scheduled.

---

## Scope & Objectives
- Consolidate scope intake across inspections, NDT, mechanical integrity, and manual inputs.
- Provide AI-assisted scenario planning, cost/risk forecasting, and collaboration.
- Ensure safety, compliance, and resource readiness ahead of execution.

---

## Milestones
Milestone | Target | Entry Criteria | Exit Criteria | Notes
---|---|---|---|---
M1 Scope Foundation | Weeks 1-4 | Platform data plane ready | Template packs seeded, scope intake APIs live | Requires WS-TAP-1.
M2 Scenario & Collaboration | Weeks 5-9 | M1 exit, integration stubs ready | Scenario engine, dashboards, AI guidance operational | WS-TAP-2/3 focus.
M3 Compliance & Launch | Weeks 10-14 | M2 exit | Reporting, governance, benchmarking, partner onboarding validated | Aligns with production readiness.

---

## Workstreams
All tasks currently **Backlog**.

### WS-TAP-1 Data & Template Packs
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-TAP-1.1 | Create turnaround template packs (scope forms, permits, safety checklists) per vertical | US-TAP-15 | Template tables | Clone global packs per tenant | Backlog
WS-TAP-1.2 | Build scope ingestion pipelines from inspections/NDT/mechanical integrity | US-TAP-01 | APIs from other modules | Dedup + GPT-5 classification | Backlog
WS-TAP-1.3 | Establish data model for scenarios, cost structures, and KPIs | US-TAP-02, US-TAP-05 | ClickHouse schema | Supports simulation outputs | Backlog

### WS-TAP-2 Planning Engine
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-TAP-2.1 | Develop GPT-5 scenario engine (cost/schedule/resource) with guardrails | US-TAP-02 | WS-TAP-1 data | Provide API/graph outputs | Backlog
WS-TAP-2.2 | Implement baseline schedule generator with critical path detection | US-TAP-03 | WS-TAP-1.2 | Use Temporal for expensive computations | Backlog
WS-TAP-2.3 | Build approval workflow for scope/schedule changes | US-TAP-04 | WS-TAP-2.2 | Integrate with compliance queue | Backlog
WS-TAP-2.4 | Extend resource leveling solver (crew, assets) | US-TAP-10 | Asset inventory data | Constraint solver with overrides | Backlog

### WS-TAP-3 Experience & Collaboration
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-TAP-3.1 | Design planner cockpit UI with scenario comparisons and AI briefs | US-TAP-02, US-TAP-11 | Planning engine | React microfrontend | Backlog
WS-TAP-3.2 | Integrate digital twin overlays for spatial planning | US-TAP-06 | Digital twin APIs | Show scaffolding/crane layouts | Backlog
WS-TAP-3.3 | Build safety readiness dashboard and permit visualization | US-TAP-07, US-TAP-08 | Safety module integration | Include GPT-5 focus cards | Backlog
WS-TAP-3.4 | Provide partner portal for contractor collaboration | US-TAP-13 | Delegated tenancy | Scoped template packs | Backlog

### WS-TAP-4 Integrations
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-TAP-4.1 | Synchronize asset/rental reservations with planning timeline | US-TAP-09 | Asset inventory module | Conflict detection + notifications | Backlog
WS-TAP-4.2 | Feed schedules to execution module for kickoff | US-TAP-01..US-TAP-05 | Execution module | Standardized APIs + Temporal events | Backlog
WS-TAP-4.3 | Connect FinOps metrics for cost variance and forecasting | US-TAP-05, US-TAP-12, US-TAP-16 | WS-TAP-2.1, cost instrumentation | Provide Grafana dashboards | Backlog
WS-TAP-4.4 | Enable communications/brief generation pipeline | US-TAP-17 | Reporting service | Multi-lingual output | Backlog

### WS-TAP-5 Compliance & Governance
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-TAP-5.1 | Implement guardrails ensuring regulatory requirements satisfied before approval | US-TAP-07, US-TAP-14 | Policy engine | Integrate into workflow gating | Backlog
WS-TAP-5.2 | Automate documentation for regulators and auditors | US-TAP-14 | Template packs | Evidence manifests + change logs | Backlog
WS-TAP-5.3 | Configure cost controls, quotas, and AI usage limits per tenant | US-TAP-16 | Governance console | Align with FinOps dashboards | Backlog

### WS-TAP-6 Observability & Quality
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-TAP-6.1 | Instrument scenario engine latency, AI usage metrics, and pipeline health | All | OTel stack | Support tenant filtering | Backlog
WS-TAP-6.2 | Build automated regression tests for scope import, approvals, reporting | All | WS-TAP-2/3 | Include GPT-5 evaluation set | Backlog
WS-TAP-6.3 | Run load/chaos tests for large-scale turnaround scenarios | US-TAP-11 | Infrastructure | Validate cluster autoscaling | Backlog

---

## Dependencies
1. Template packs seeded before scenario engine to ensure metadata available.  
2. Integration tasks rely on upstream modules delivering APIs (inspections, asset inventory, safety).  
3. Compliance guardrails require policy definitions early to block unsafe approvals.  
4. Observability/test tasks run in parallel once core services instrumented.

---

## Resourcing
- Dedicated planning squad (6 FTE) for WS-TAP-1..4.
- Shared compliance/FinOps and QA squads support WS-TAP-5/6 (~5 person-months).

---

## Next Actions
1. Confirm data contracts with inspections, NDT, mechanical integrity, safety, and asset inventory modules.  
2. Prioritize scenario engine spikes to validate GPT-5 cost/latency.  
3. Align compliance and finance teams on guardrail and cost governance expectations.  
4. Update this plan as tasks move beyond Backlog during roadmap execution.  
