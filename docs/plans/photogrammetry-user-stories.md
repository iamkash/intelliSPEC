# Photogrammetry Module User Story Plan

## Table of Contents
1. [Overview](#overview)
2. [Kanban Snapshot](#kanban-snapshot)
3. [Story Catalog](#story-catalog)
   - [Capture Teams](#capture-teams)
   - [Processing & QA](#processing--qa)
   - [Operations & Governance](#operations--governance)
4. [Assumptions](#assumptions)
5. [Next Steps](#next-steps)

---

## Overview
- Source: `docs/modules/photogrammetry.md`.
- Stories span capture planning, processing, QA, and integration with digital twin.
- All stories **Backlog**.

## Kanban Snapshot
| Backlog | Discovery | In Design | In Build | Validate |
| --- | --- | --- | --- | --- |
| US-PG-01..US-PG-19 | - | - | - | - |

---

## Story Catalog

### Capture Teams

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-PG-01 | Capture Lead | Download AI-generated capture plans with flight paths, hazards, device checks | Backlog | Offline support. |
| US-PG-02 | Capture Lead | Validate coverage and quality onsite using AI hints | Backlog | GPT-5 guidance on gaps. |
| US-PG-03 | Field Technician | Upload captures via resumable transfer with integrity checks | Backlog | MinIO ingestion. |
| US-PG-04 | Field Technician | Sync capture logs with compliance metadata | Backlog | Template packs. |

### Processing & QA

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-PG-05 | Processing Engineer | Automated pipeline reconstructs meshes with quality metrics | Backlog | GPU processing. |
| US-PG-06 | Processing Engineer | GPT-5 highlights quality issues and recommends remediation | Backlog | Model evaluation. |
| US-PG-07 | QA Reviewer | Approve processed models with change history and signatures | Backlog | Evidence workflow. |
| US-PG-08 | QA Reviewer | Compare versions, visualizing changes between captures | Backlog | Diff visualization. |

### Operations & Governance

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-PG-09 | Digital Twin Specialist | Publish processed models into twin with metadata | Backlog | Integration with twin module. |
| US-PG-10 | Operations Leader | Monitor capture backlog, processing time, costs | Backlog | Dashboards. |
| US-PG-11 | Compliance Officer | Ensure capture data retention/residency policies enforced | Backlog | Governance workflows. |
| US-PG-12 | Tenant Admin | Configure template packs for capture requirements | Backlog | Template tables. |
| US-PG-13 | Platform FinOps | Forecast GPU/storage spend for processing | Backlog | FinOps instrumentation. |
| US-PG-14 | Partner Vendor | Scoped portal to upload captures securely | Backlog | Delegated tenancy. |
| US-PG-15 | QA Lead | Automated regression suite for processing pipeline | Backlog | Testing harness. |
| US-PG-16 | SRE | Chaos tests for processing pipeline (GPU failure, queue backlog) | Backlog | Chaos experimentation toolkit. |
### Plant Owners & Strategic Partners

| US-PG-17 | Plant Owner Executive | Review capture coverage, quality, and spend across facilities with GPT-5 briefs | Backlog | Requires governed cross-tenant reporting and FinOps dashboards. |
| US-PG-18 | Contractor Capture Manager | Manage contracted missions, uploads, and QA feedback within delegated portal | Backlog | Depends on tenancy delegation and workflow guardrails. |
| US-PG-19 | OEM / Paint Manufacturer Analyst | Access anonymized capture metrics affecting their products and provide updated guidance to capture templates | Backlog | Needs data-sharing agreements and template workflow integration. |

---

## Assumptions
- Capture plans leverage template packs; GPT-5 assists with instructions.
- Processing pipeline outputs feed digital twin and analytics modules.
- Compliance automation handles retention, residency, and evidence.

## Next Steps
1. Validate stories with capture, processing, and digital twin teams.  
2. Build companion development plan (`docs/plans/photogrammetry-development-plan.md`).  
3. Update statuses when scheduling begins.  
