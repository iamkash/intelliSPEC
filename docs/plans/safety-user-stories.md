# Safety Module User Story Plan

## Table of Contents
1. [Overview](#overview)
2. [Kanban Snapshot](#kanban-snapshot)
3. [Story Catalog](#story-catalog)
   - [Safety & Field Roles](#safety--field-roles)
   - [Operations & Compliance](#operations--compliance)
4. [Assumptions](#assumptions)
5. [Next Steps](#next-steps)

---

## Overview
- Source: `docs/modules/safety.md`.
- Captures agentic permit-to-work, hazard, incident, and observation workflows.
- All stories currently **Backlog**.

## Kanban Snapshot
| Backlog | Discovery | In Design | In Build | Validate |
| --- | --- | --- | --- | --- |
| US-SAF-01..US-SAF-21 | - | - | - | - |

---

## Story Catalog

### Safety & Field Roles

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-SAF-01 | Safety Coordinator | Issue permits with GPT-5 verifying isolations, competency, risk mitigations | Backlog | Requires integration with identity and planning data. |
| US-SAF-02 | Safety Coordinator | Maintain template packs for permits, hazards, and controls by vertical | Backlog | Utilizes template tables. |
| US-SAF-03 | Field Worker | Submit hazard or incident reports via voice/photo offline with AI classification | Backlog | Whisper.cpp + GPT-5 summarization. |
| US-SAF-04 | Field Worker | Receive AI hazard coaching (PPE, control suggestions) tailored to task | Backlog | Guardrails referencing safety policy. |
| US-SAF-05 | Safety Observer | Capture behavioural observations with GPT-5 trend analysis | Backlog | Analytics integration. |

### Operations & Compliance

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-SAF-06 | Operations Leader | Real-time safety dashboard showing permit status, incidents, leading indicators | Backlog | ClickHouse metrics. |
| US-SAF-07 | Operations Leader | Daily AI-generated toolbox safety focus points | Backlog | Shared brief generator. |
| US-SAF-08 | Compliance Officer | Ensure permits, incidents, and observations populate compliance evidence automatically | Backlog | Integration with compliance module. |
| US-SAF-09 | Compliance Officer | Run guardrail audits to ensure GPT-5 outputs cite regulations | Backlog | Policy engine. |
| US-SAF-10 | Data Protection Officer | Execute DSR/redaction actions for safety data | Backlog | Temporal workflow. |
| US-SAF-11 | Training Coordinator | Track competency requirements and schedule refreshers | Backlog | Identity integration. |
| US-SAF-12 | Tenant Admin | Configure AI permissions, alert thresholds, cost caps | Backlog | Governance console. |
| US-SAF-13 | Partner Supervisor | Scoped workspace for contractor permits and safety metrics | Backlog | Delegated tenancy. |
| US-SAF-14 | Platform FinOps | Forecast GPT-5, storage, and streaming costs for safety workloads | Backlog | OpenCost instrumentation. |
| US-SAF-15 | QA Lead | Automated regression of permit workflows and hazard coaching | Backlog | Test harness. |
| US-SAF-16 | SRE | Chaos drills for safety services (queue delay, device outage) | Backlog | SRE toolkit. |
| US-SAF-17 | Analytics Lead | Identify trends in leading indicators and recommend interventions | Backlog | GPT-5 analysis. |
| US-SAF-18 | Regulatory Liaison | Produce safety compliance packs (IEC 62443, OSHA) on demand | Backlog | Reporting integration. |
### Plant Owners & Strategic Partners
| US-SAF-19 | Plant Owner Executive | View multi-site safety readiness, contractor compliance, and spend via GPT-5 executive briefs | Backlog | Requires governed cross-tenant reporting and compliance approval. |
| US-SAF-20 | Contractor Safety Director | Manage permits, incidents, and corrective actions for contracted crews within delegated workspace | Backlog | Depends on tenancy delegation, guardrails, and change management workflows. |
| US-SAF-21 | OEM / Paint Manufacturer Safety Advisor | Receive anonymized safety observations impacting their products and submit updated guidance into permit templates | Backlog | Needs data-sharing agreements, template workflow integration, compliance review. |

---

## Assumptions
- Safety workflows integrate tightly with turnaround execution, inspections, and compliance.
- Template packs handle permits/hazard libraries per tenant/vertical.
- GPT-5 accessible for coaching and analyses; guardrails enforce regulatory compliance.

## Next Steps
1. Confirm requirements with safety and operations teams.  
2. Draft development plan (`docs/plans/safety-development-plan.md`).  
3. Sync statuses with project management tooling during implementation.  
