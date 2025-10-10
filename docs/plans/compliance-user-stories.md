# Compliance Module User Story Plan

## Table of Contents
1. [Overview](#overview)
2. [Kanban Snapshot](#kanban-snapshot)
3. [Story Catalog](#story-catalog)
   - [Compliance & Risk](#compliance--risk)
   - [Operations & Partners](#operations--partners)
4. [Assumptions](#assumptions)
5. [Next Steps](#next-steps)

---

## Overview
- Source: `docs/modules/compliance.md`.
- Focus: agentic compliance monitoring, evidence automation, multitenant governance.
- All stories currently **Backlog**.

## Kanban Snapshot
| Backlog | Discovery | In Design | In Build | Validate |
| --- | --- | --- | --- | --- |
| US-COM-01..US-COM-19 | - | - | - | - |

---

## Story Catalog

### Compliance & Risk

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-COM-01 | Compliance Manager | Map obligations to assets, controls, and evidence automatically | Backlog | Requires integration with other modules. |
| US-COM-02 | Compliance Manager | Receive GPT-5 gap analysis summarizing missing controls | Backlog | RAG over obligation/evidence data. |
| US-COM-03 | Compliance Manager | Configure obligation packs per vertical/region with tenant overrides | Backlog | Uses template pack architecture. |
| US-COM-04 | Compliance Analyst | Review guardrail violations and approve remediation | Backlog | Policy engines + Temporal queue. |
| US-COM-05 | Compliance Analyst | Generate regulator-ready evidence packs with manifests | Backlog | Reports + evidence locker integration. |
| US-COM-06 | Data Protection Officer | Execute DSR workflows with automated routing | Backlog | Temporal orchestrations. |
| US-COM-07 | Risk Officer | Monitor control effectiveness dashboards, AI drift, cost per obligation | Backlog | ClickHouse/FinOps instrumentation. |
| US-COM-08 | Auditor | Access read-only workspace with cited evidence and audit trail | Backlog | Delegated tenancy, WORM storage. |

### Operations & Partners

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-COM-09 | Operations Leader | Understand compliance readiness across tenants and sites | Backlog | Exec dashboard + GPT-5 summary. |
| US-COM-10 | Safety Lead | Link safety permits/incidents into compliance evidence automatically | Backlog | Safety module integration. |
| US-COM-11 | Finance Partner | Track compliance programme cost vs risk reduction | Backlog | FinOps integration. |
| US-COM-12 | Vendor Manager | Manage third-party risk assessments and remediation | Backlog | Vendor registry + policy workflows. |
| US-COM-13 | Tenant Admin | Apply policy templates, AI usage caps, and residency rules | Backlog | Governance console. |
| US-COM-14 | Platform FinOps | Forecast GPT-5 usage, storage costs for compliance workloads | Backlog | OpenCost, ClickHouse. |
| US-COM-15 | Legal Counsel | Receive GPT-5 summarised regulatory changes with impact analysis | Backlog | Regulation feed ingestion. |
| US-COM-16 | Partner Auditor | Secure external portal for evidence review with fine-grained scope | Backlog | Delegated tenancy audit mode. |

### Plant Owners & Strategic Partners

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-COM-17 | Plant Owner Executive | Gain portfolio-level compliance posture, costs, and remediation status across plants, contractors, and OEM partners | Backlog | Requires governed cross-tenant reporting and FinOps integration. |
| US-COM-18 | Contractor Compliance Lead | Manage contracted obligations, submit evidence, and receive AI guidance within delegated space | Backlog | Depends on tenancy delegation, policy engine, contract metadata. |
| US-COM-19 | OEM / Specialist Compliance Advisor | Access anonymized compliance trends affecting their equipment/coatings and push updates into obligation packs | Backlog | Needs data-sharing agreements, template workflow updates, compliance approval. |



---

## Assumptions
- Obligation packs stored using template pack tables with tenant overrides.
- GPT-5 used for analysis; OSS fallback possible in restricted regions.
- Compliance integrates with inspections, NDT, safety, turnaround modules for evidence linkage.

## Next Steps
1. Validate stories with compliance, legal, and risk stakeholders.  
2. Build detailed backlog in development plan (`docs/plans/compliance-development-plan.md`).  
3. Keep Kanban synced with delivery tooling when execution starts.  
