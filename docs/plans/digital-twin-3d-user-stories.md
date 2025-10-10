# 3D Digital Twin Module User Story Plan

## Table of Contents
1. [Overview](#overview)
2. [Kanban Snapshot](#kanban-snapshot)
3. [Story Catalog](#story-catalog)
   - [Engineers & Planners](#engineers--planners)
   - [Field & Remote Collaboration](#field--remote-collaboration)
   - [Operations & Governance](#operations--governance)
4. [Assumptions](#assumptions)
5. [Next Steps](#next-steps)

---

## Overview
- Source: `docs/modules/digital-twin-3d.md`.
- Emphasizes photogrammetry/LiDAR ingestion, collaboration, and AI overlays.
- All stories set to **Backlog**.

## Kanban Snapshot
| Backlog | Discovery | In Design | In Build | Validate |
| --- | --- | --- | --- | --- |
| US-DT-01..US-DT-19 | - | - | - | - |

---

## Story Catalog

### Engineers & Planners

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-DT-01 | Reliability Engineer | Overlay inspection/NDT findings with GPT-5 annotations in twin | Backlog | Requires data fusion. |
| US-DT-02 | Turnaround Planner | Simulate scaffolding, crane paths, and laydown areas in twin | Backlog | Planning integration. |
| US-DT-03 | Integrity Engineer | Track degradation hotspots across time-lapse twin versions | Backlog | Version management. |
| US-DT-04 | Photogrammetry Specialist | Validate capture quality metrics and receive AI improvement guidance | Backlog | Links to photogrammetry module. |

### Field & Remote Collaboration

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-DT-05 | Remote Expert | Launch co-pilot sessions with contextual retrieval and annotation sync | Backlog | WebRTC + MCP integration. |
| US-DT-06 | Field Technician | Download offline twin packages with selective layers | Backlog | Offline packaging. |
| US-DT-07 | Field Technician | Sync annotations/evidence back to cloud with conflict handling | Backlog | CRDT + merge policies. |
| US-DT-08 | Digital Twin Specialist | Manage layer permissions and tenant-specific overlays | Backlog | Governance controls. |

### Operations & Governance

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-DT-09 | Operations Leader | Dashboard showing twin usage, capture backlog, asset coverage | Backlog | ClickHouse metrics. |
| US-DT-10 | Compliance Officer | Ensure twin data follows retention, residency, and export policies | Backlog | DSR workflow integration. |
| US-DT-11 | Tenant Admin | Control AI usage, cost, and layer access per tenant/site | Backlog | Governance console. |
| US-DT-12 | Platform FinOps | Forecast compute/storage for twin processing workloads | Backlog | GPU/storage metrics. |
| US-DT-13 | Partner Contractor | Scoped access to twin for planning and execution | Backlog | Delegated tenancy. |
| US-DT-14 | SRE | Monitor streaming performance and run chaos tests | Backlog | OTel + chaos toolkit. |
| US-DT-15 | QA Lead | Automated regression for mesh processing and annotation sync | Backlog | Test harness. |
| US-DT-16 | Security Officer | Validate twin packages are signed, tamper-evident | Backlog | Evidence workflows. |
| US-DT-17 | Plant Owner Executive | Review multi-site twin health, capture backlog, and contractor contributions with GPT-5 insights | Backlog | Requires governed cross-tenant reporting and FinOps dashboards. |
| US-DT-18 | OEM / Coating Specialist | Access anonymized spatial trends affecting their products and push updated overlays and guidance | Backlog | Needs data-sharing agreements, template updates, compliance approval. |
| US-DT-19 | Contractor Twin Coordinator | Manage delegated twin layers, upload evidence, and synchronize annotations for contracted scope | Backlog | Depends on tenancy delegation and annotation workflows. |

---

## Assumptions
- Photogrammetry module delivers processed meshes and quality metrics.
- GPT-5 used for contextual recommendations/annotations where connectivity allows.
- Governance relies on template pack and tenancy framework for layer access.

## Next Steps
1. Confirm story coverage with digital twin, photogrammetry, and planning teams.  
2. Prepare development plan (`docs/plans/digital-twin-3d-development-plan.md`).  
3. Align timeline with photogrammetry processing roadmap.  
