# NDT Module Development Plan

## Table of Contents
1. [Purpose](#purpose)
2. [Scope & Objectives](#scope--objectives)
3. [Milestones](#milestones)
4. [Workstreams](#workstreams)
   - [WS-NDT-1 Infrastructure & Tooling](#ws-ndt-1-infrastructure--tooling)
   - [WS-NDT-2 Template Packs & Governance](#ws-ndt-2-template-packs--governance)
   - [WS-NDT-3 Workflow Services](#ws-ndt-3-workflow-services)
   - [WS-NDT-4 Edge & Mobile Experience](#ws-ndt-4-edge--mobile-experience)
   - [WS-NDT-5 AI & Analytics](#ws-ndt-5-ai--analytics)
   - [WS-NDT-6 Compliance & Reporting](#ws-ndt-6-compliance--reporting)
   - [WS-NDT-7 Observability & Quality](#ws-ndt-7-observability--quality)
5. [Dependencies & Sequencing](#dependencies--sequencing)
6. [Resourcing](#resourcing)
7. [Next Actions](#next-actions)

---

## Purpose
Translate the NDT module specification and user stories into actionable engineering work while keeping tasks in **Backlog** until scheduled. Aligns with the architecture and production-readiness plan.

---

## Scope & Objectives
- Support end-to-end NDT campaign planning, execution, defect analysis, and evidence approval across verticals.
- Deliver agentic assistance (GPT-5 + CV) for interpretation, while maintaining tenant isolation and regulatory compliance.
- Integrate with inspections, mechanical integrity, and asset tracking modules for holistic risk management.

Key deliverables:
- Template pack management for vertical procedures and tenant overrides.
- NDT ingest/processing pipeline with calibrated equipment validation.
- AI-assisted review console, reporting, and compliance guardrails.

---

## Milestones
Milestone | Target Window | Entry Criteria | Exit Criteria | Notes
---|---|---|---|---
M1 Foundations | Weeks 1-4 | Platform infra and identity from inspections MVP complete | NDT namespaces, template pack seeding, CV/Whisper edge services prepared | Reuses WS1/WS2 from global plan.
M2 Build & Integration | Weeks 5-10 | M1 exit, story refinement complete | Campaign scheduling, capture workflows, AI tagging, review console functional | Aligns with core module integration.
M3 Compliance & Scale | Weeks 11-14 | M2 exit, test env stable | Reporting, guardrails, FinOps dashboards, load/chaos tests, pilot tenant | Pre-production gate.

---

## Workstreams
All tasks currently **Backlog**.

### WS-NDT-1 Infrastructure & Tooling
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-NDT-1.1 | Provision dedicated NDT object storage tiers with lifecycle policies | US-NDT-02, US-NDT-08 | Platform infra | Include WORM bucket for compliance | Backlog
WS-NDT-1.2 | Configure GPU node pools for CV inference and GPT-5 workloads | US-NDT-02 | Platform infra | Share with inspections but ensure quota isolation | Backlog
WS-NDT-1.3 | Set up secure artifact registry for calibration files and model versions | US-NDT-03 | WS-NDT-1.1 | Integrate with evidence locker | Backlog

### WS-NDT-2 Template Packs & Governance
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-NDT-2.1 | Seed global template packs per modality (UT, RT, MT, EC) with regulation metadata | US-NDT-12 | Data model update | Leverage new template tables | Backlog
WS-NDT-2.2 | Build tenant onboarding workflow to clone/override template packs | US-NDT-12, US-NDT-19 | WS-NDT-2.1 | Connect to provisioning workflow | Backlog
WS-NDT-2.3 | Implement template diff/merge tooling with version audit trail | US-NDT-12 | WS-NDT-2.1 | Provide UI/API for planners | Backlog

### WS-NDT-3 Workflow Services
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-NDT-3.1 | Extend scheduling service for NDT campaigns (equipment, crew, modality) | US-NDT-05 | Template packs | Integrate with roster/asset modules | Backlog
WS-NDT-3.2 | Build media ingest pipeline for high-res imagery and waveform data | US-NDT-02, US-NDT-08 | Platform storage | Include resumable upload + hash | Backlog
WS-NDT-3.3 | Implement Temporal workflows for approvals, escalations, and remote expert sessions | US-NDT-04, US-NDT-06 | WS-NDT-3.1 | Hook to guardrail policies | Backlog

### WS-NDT-4 Edge & Mobile Experience
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-NDT-4.1 | Extend mobile app with modality-specific capture UI and calibration checks | US-NDT-01, US-NDT-03 | Template metadata | Offline-first; include device attestation | Backlog
WS-NDT-4.2 | Integrate real-time defect highlighting overlay (CV + GPT-5 reasoning) | US-NDT-02 | WS-NDT-4.1, WS-NDT-5.1 | Edge inference fallback when offline | Backlog
WS-NDT-4.3 | Provide remote expert co-pilot inside mobile/web clients | US-NDT-04, US-NDT-07 | WS-NDT-3.3 | WebRTC integration with digital twin pins | Backlog

### WS-NDT-5 AI & Analytics
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-NDT-5.1 | Train/host defect detection models per modality with feedback loop | US-NDT-02 | GPU infra | Capture override feedback for retraining | Backlog
WS-NDT-5.2 | Extend RAG index with historical NDT findings and calibration logs | US-NDT-07 | WS-NDT-3.2 | Ensure tenant isolation via vector schema | Backlog
WS-NDT-5.3 | Build mitigation recommendation service (parts, outage windows) | US-NDT-10 | Asset/turnaround data | Requires FinOps cost modeling | Backlog
WS-NDT-5.4 | Develop risk simulation engine for campaign deferrals | US-NDT-11 | Analytics platform | Reuse Monte Carlo from inspections | Backlog

### WS-NDT-6 Compliance & Reporting
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-NDT-6.1 | Generate regulator report templates (ASME, API, ISO) | US-NDT-14 | Template packs | Multi-language support | Backlog
WS-NDT-6.2 | Implement guardrail checks ensuring GPT-5 citations before action | US-NDT-13 | Policy engine | Connect to approval dashboards | Backlog
WS-NDT-6.3 | Track AI cost/drift metrics per tenant and expose dashboards | US-NDT-15 | Observability stack | Hooks to FinOps | Backlog

### WS-NDT-7 Observability & Quality
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-NDT-7.1 | Add modality-specific OTel spans/metrics (ingest latency, inference time) | US-NDT-16 | Platform OTel | Provide vertical filters | Backlog
WS-NDT-7.2 | Develop automated test suites (imagery, workflow, guardrail) | All | WS-NDT-3/4/5 | Include golden datasets for AI | Backlog
WS-NDT-7.3 | Run load/chaos tests for high-volume campaigns and GPU saturation | US-NDT-16, US-NDT-20 | Infrastructure | Validate autoscaling + failover | Backlog

---

## Dependencies & Sequencing
1. Template packs (WS-NDT-2) precede scheduling/UI work to ensure metadata is available.  
2. Ingest pipeline (WS-NDT-3.2) must be ready before AI defect detection (WS-NDT-5.1) and reporting.  
3. Guardrail/compliance tasks (WS-NDT-6) depend on core workflows and AI outputs.  
4. Observability/testing (WS-NDT-7) run in parallel but require instrumentation hooks from other streams.

---

## Resourcing
- Primary squads: Platform (shared), NDT Experience (WS-NDT-3/4), AI & Analytics (WS-NDT-5), Compliance (WS-NDT-6), QA/Release (WS-NDT-7).
- Expect ~14-16 person-months incremental over inspections work, plus shared platform time.

---

## Next Actions
1. Review story and workstream scope with NDT leadership and align sequencing with overall programme roadmap.  
2. Break high-risk items (defect detection, regulatory reporting) into technical spikes before commitment.  
3. Sync with compliance/FinOps teams to budget GPT-5 usage and GPU capacity for NDT workloads.  
4. Update Kanban statuses alongside delivery tooling once execution begins.  
