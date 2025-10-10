# Photogrammetry Module Development Plan

## Table of Contents
1. [Purpose](#purpose)
2. [Scope & Objectives](#scope--objectives)
3. [Milestones](#milestones)
4. [Workstreams](#workstreams)
   - [WS-PG-1 Capture Planning](#ws-pg-1-capture-planning)
   - [WS-PG-2 Ingestion & Processing](#ws-pg-2-ingestion--processing)
   - [WS-PG-3 Quality Assurance](#ws-pg-3-quality-assurance)
   - [WS-PG-4 Integration & Publishing](#ws-pg-4-integration--publishing)
   - [WS-PG-5 Governance & Cost](#ws-pg-5-governance--cost)
   - [WS-PG-6 Observability & Testing](#ws-pg-6-observability--testing)
5. [Dependencies](#dependencies)
6. [Resourcing](#resourcing)
7. [Next Actions](#next-actions)

---

## Purpose
Plan engineering work for capture planning, processing, and publishing pipelines. Tasks are **Backlog** until prioritized.

---

## Scope & Objectives
- Deliver AI-assisted capture planning for drones/handheld devices, including safety checks.
- Provide scalable processing pipelines with quality metrics and GPT-5 feedback.
- Publish processed models into digital twin while enforcing governance.

---

## Milestones
Milestone | Target | Entry Criteria | Exit Criteria | Notes
---|---|---|---|---
M1 Capture Planning | Weeks 1-3 | Template packs ready | Capture plan generator, offline client, metadata schema | Align with inspections/turnaround needs.
M2 Processing Pipeline | Weeks 4-7 | M1 exit, GPU infrastructure available | Automated processing, quality metrics, GPT-5 feedback | WS-PG-2/3.
M3 Publishing & Governance | Weeks 8-11 | M2 exit | Twin publishing, retention policies, FinOps dashboards, chaos tests | Production readiness.

---

## Workstreams
All tasks **Backlog**.

### WS-PG-1 Capture Planning
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-PG-1.1 | Create capture template packs (flight paths, hazards, device checklists) | US-PG-01, US-PG-12 | Template schema | Tenant localization | Backlog
WS-PG-1.2 | Build GPT-5 capture plan generator and validation agent | US-PG-01, US-PG-02 | WS-PG-1.1 | Offline-ready output | Backlog
WS-PG-1.3 | Extend mobile app for capture execution and metadata logging | US-PG-03, US-PG-04 | Shared mobile platform | Offline CRDT sync | Backlog

### WS-PG-2 Ingestion & Processing
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-PG-2.1 | Implement resumable ingest pipeline with checksum verification | US-PG-03 | Storage infrastructure | Support vendor uploads | Backlog
WS-PG-2.2 | Configure processing pipeline (Open3D/COLMAP) with autoscaling | US-PG-05 | GPU nodes | Step function/Temporal orchestration | Backlog
WS-PG-2.3 | Store intermediate artifacts with lifecycle management | US-PG-05 | WS-PG-2.2 | MinIO tiering | Backlog

### WS-PG-3 Quality Assurance
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-PG-3.1 | Compute quality metrics (coverage, reprojection error, texture completeness) | US-PG-05 | WS-PG-2 | Feed dashboards | Backlog
WS-PG-3.2 | Develop GPT-5 QA assistant for improvement recommendations | US-PG-06 | WS-PG-3.1 | Provide actionable feedback | Backlog
WS-PG-3.3 | Build approval workflow with version history and signatures | US-PG-07 | WS-PG-3.1 | Evidence locker integration | Backlog
WS-PG-3.4 | Provide version diff visualization tools | US-PG-08 | WS-PG-2.2 | 3D/2D diff UI | Backlog

### WS-PG-4 Integration & Publishing
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-PG-4.1 | Publish processed models to digital twin module with metadata | US-PG-09 | Digital twin APIs | Sync version info | Backlog
WS-PG-4.2 | Provide backlog and KPI dashboards for operations | US-PG-10 | ClickHouse metrics | Add GPT-5 insight cards | Backlog
WS-PG-4.3 | Build vendor portal for uploads and status tracking | US-PG-14 | Delegated tenancy | Auditable | Backlog

### WS-PG-5 Governance & Cost
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-PG-5.1 | Automate retention/residency policies for capture/processed data | US-PG-11 | Data governance | Temporal orchestrations | Backlog
WS-PG-5.2 | Configure FinOps dashboards for GPU/storage consumption | US-PG-13 | OpenCost | Provide forecasts | Backlog
WS-PG-5.3 | Manage template access and overrides per tenant | US-PG-12 | Governance console | Approvals logged | Backlog

### WS-PG-6 Observability & Testing
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-PG-6.1 | Instrument processing pipeline, queue latency, GPU utilization | All | OTel | Multi-tenant metrics | Backlog
WS-PG-6.2 | Develop regression tests for pipeline, QA metrics, publishing | US-PG-15 | WS-PG-2/3/4 | Golden dataset | Backlog
WS-PG-6.3 | Conduct chaos tests (GPU failure, queue backlog) | US-PG-16 | Platform SRE | Validate reliability | Backlog

---

## Dependencies
1. Capture templates precede plan generator and mobile updates.  
2. Processing pipeline must be stable before QA and publishing work.  
3. Digital twin integration depends on twin module readiness.  
4. Governance tasks rely on data pipeline outputs.

---

## Resourcing
- Photogrammetry squad (5-6 FTE) for WS-PG-1..4.  
- Governance/FinOps support for WS-PG-5.  
- QA/SRE ~3 person-months for WS-PG-6.

---

## Next Actions
1. Align capture/processing teams on template content and quality metrics.  
2. Define GPU capacity plan and autoscaling strategies.  
3. Coordinate with digital twin team on publishing interfaces.  
4. Update plan once backlog items are scheduled.  
