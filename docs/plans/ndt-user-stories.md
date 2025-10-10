# NDT Module User Story Plan

## Table of Contents
1. [Overview](#overview)
2. [Kanban Snapshot](#kanban-snapshot)
3. [Story Catalog](#story-catalog)
   - [Technicians](#technicians)
   - [Supervisors & Reviewers](#supervisors--reviewers)
   - [Reliability & Integrity Engineers](#reliability--integrity-engineers)
   - [Compliance & Operations](#compliance--operations)
4. [Assumptions](#assumptions)
5. [Next Steps](#next-steps)

---

## Overview
- Source: `docs/modules/ndt.md`.
- Purpose: capture detailed agentic-AI, multitenant user stories for nondestructive testing.
- Status: all stories remain in **Backlog** until scheduling occurs.

## Kanban Snapshot
| Backlog | Discovery | In Design | In Build | Validate |
| --- | --- | --- | --- | --- |
| US-NDT-01..US-NDT-23 | - | - | - | - |

> Status note: stories are in Backlog while specifications mature. Delivery teams will move them through stages during planning.

---

## Story Catalog

### Technicians

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-NDT-01 | NDT Technician | Agentic checklist aligns procedure steps with equipment qualification and live hazard data | Backlog | Requires template packs per modality; offline capable. |
| US-NDT-02 | NDT Technician | Edge device highlights defects on imagery/waveforms with GPT-5 summary overlays | Backlog | Integrates YOLO/RT-DETR + GPT-5 for context. |
| US-NDT-03 | NDT Technician | On-device cue cards surface calibration settings and acceptance criteria | Backlog | Uses template metadata and asset history. |
| US-NDT-04 | NDT Technician | Immediate escalation workflow for suspect indications with remote expert co-pilot | Backlog | Hooks to Temporal escalation and digital twin pins. |

### Supervisors & Reviewers

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-NDT-05 | NDT Supervisor | Assign qualified crews and equipment with automatic lockout of expired certifications | Backlog | Requires roster service integration. |
| US-NDT-06 | NDT Supervisor | Approve batches of AI-tagged findings, routing high-risk items to integrity engineers | Backlog | Leverages guardrail tiers. |
| US-NDT-07 | Quality Reviewer | Workbench compares current indications with historical evidence and AI rationale | Backlog | Needs vector search across prior tests. |
| US-NDT-08 | Quality Reviewer | Generate sign-off packages with calibration logs, GPT-5 explanation, and evidence manifests | Backlog | Relies on evidence locker + reporting service. |

### Reliability & Integrity Engineers

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-NDT-09 | Integrity Engineer | Correlate NDT results with inspection and mechanical integrity data for risk scoring | Backlog | Cross-module analytics. |
| US-NDT-10 | Integrity Engineer | AI suggests mitigation actions including part availability and schedule windows | Backlog | Connects to asset inventory + turnaround plans. |
| US-NDT-11 | Reliability Engineer | Run what-if simulations for deferring NDT campaigns with probabilistic risk | Backlog | Extends Monte Carlo engine. |
| US-NDT-12 | Reliability Engineer | Configure vertical template packs (ASME, API) with tenant overrides | Backlog | Uses template pack model. |

### Compliance & Operations

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-NDT-13 | Compliance Officer | Guardrails ensure GPT-5 cites standard clauses before approving any recommendation | Backlog | Policy engine integration. |
| US-NDT-14 | Compliance Officer | Auto-generate regulator-specific reports (ASME, API, ISO 9712) | Backlog | Template library and reporting pipeline. |
| US-NDT-15 | Compliance Officer | Track AI model drift and cost per tenant for NDT workloads | Backlog | Observability/FinOps instrumentation. |
| US-NDT-16 | Operations Supervisor | Mission control dashboard shows campaign progress, equipment status, and anomalies | Backlog | Uses ClickHouse/OTel metrics. |
| US-NDT-17 | Operations Supervisor | Toolbox briefs highlight high-risk tests, safety focus, and equipment logistics | Backlog | Shared with inspections brief generator. |
| US-NDT-18 | Tenant Admin | Configure AI tool access by modality, residency, and budget | Backlog | Extends governance console. |
| US-NDT-19 | Partner Coordinator | Provide delegated contractor spaces with scoped access to relevant template packs | Backlog | Requires tenancy delegation. |
| US-NDT-20 | Platform FinOps Manager | Forecast GPU/storage spend for NDT AI workloads and suggest optimizations | Backlog | Builds on OpenCost models. |

### Plant Owners & Strategic Partners

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-NDT-21 | Plant Owner Executive | Receive consolidated NDT performance briefs across sites, contractors, and OEMs to guide risk and budget decisions | Backlog | Requires governed cross-tenant reporting and FinOps linkage. |
| US-NDT-22 | Contractor Programme Lead | Manage contracted NDT scope, personnel, and evidence within delegated workspace with AI guidance | Backlog | Depends on tenancy delegation, guardrails, and contract metadata. |
| US-NDT-23 | OEM / Coating Specialist | Access anonymised defect trends to improve product guidance and feed updates into template packs | Backlog | Needs data-sharing agreements, template override workflow, compliance approvals. |

---

## Assumptions
- Global template packs include modality-specific procedures (UT, RT, MT, EC) with localization.
- GPT-5 hosted via MCP connector; fallback models available for constrained tenants.
- NDT data volumes managed via MinIO with lifecycle policies (hot/warm/cold tiers).

## Next Steps
1. Validate story coverage with NDT SMEs, compliance, and reliability teams.  
2. Break stories into tickets and align with forthcoming development plan (`docs/plans/ndt-development-plan.md`).  
3. Keep Kanban statuses synchronized with delivery tooling as execution begins.  
