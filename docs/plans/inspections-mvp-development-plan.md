# Inspections MVP Development Plan

## Table of Contents
1. [Purpose](#purpose)
2. [MVP Scope](#mvp-scope)
   - [Objectives](#objectives)
   - [Key Deliverables](#key-deliverables)
   - [Out-of-Scope for MVP](#out-of-scope-for-mvp)
3. [Milestones](#milestones)
4. [Workstream Backlog](#workstream-backlog)
   - [WS1 Infrastructure & DevEx](#ws1-infrastructure--devex)
   - [WS2 Platform Security & Governance](#ws2-platform-security--governance)
   - [WS3 Backend Services & Workflows](#ws3-backend-services--workflows)
   - [WS4 Mobile & Web Experience](#ws4-mobile--web-experience)
   - [WS5 AI, RAG & Agentic Services](#ws5-ai-rag--agentic-services)
   - [WS6 Data, Analytics & FinOps](#ws6-data-analytics--finops)
   - [WS7 Compliance, Evidence & Reporting](#ws7-compliance-evidence--reporting)
   - [WS8 Observability, SRE & Operations](#ws8-observability-sre--operations)
   - [WS9 Quality, Testing & Release](#ws9-quality-testing--release)
5. [Critical Dependencies & Sequencing](#critical-dependencies--sequencing)
6. [Resourcing & Roles](#resourcing--roles)
7. [Time & Cost Estimates](#time--cost-estimates)
   - [Staffing & Labour Effort](#staffing--labour-effort)
   - [Cloud & Tooling Costs](#cloud--tooling-costs)
   - [Summary & Assumptions](#summary--assumptions)
8. [Production Readiness Expansion](#production-readiness-expansion)
   - [Additional Capabilities](#additional-capabilities)
   - [Incremental Workstreams](#incremental-workstreams)
   - [Revised Timeline & Cost](#revised-timeline--cost)
   - [Operational Readiness Checklist](#operational-readiness-checklist)
9. [Next Actions](#next-actions)

---

## Purpose
- Convert the inspections module specification, user story catalog, and executive architecture plan into an actionable delivery backlog.
- Provide a single reference for engineering leadership to plan the MVP execution (aligned with the 90-day vertical slice).
- Maintain parity with the module spec by keeping all tasks in **Backlog** status until squads begin work.

---

## MVP Scope

### Objectives
- Deliver offline-first inspection capture (mobile and web) with multimodal evidence and CRDT sync.
- Enable agentic guidance (RAG) to produce contextual recommendations and summaries with human-in-the-loop approvals.
- Stand up the observability, compliance, and FinOps foundations needed for multitenant production readiness.
- Support ISO corrosion monitoring locations (CML) planning and reporting within MVP.

### Key Deliverables
- Kubernetes-based platform with core data stores (Postgres with RLS/pgvector, MinIO, ClickHouse, OpenSearch, Temporal, NATS).
- Mobile and web micro-frontends delivering offline inspections, AI co-pilot assistance, and safety notifications.
- Backend services for scheduling, ingestion, evidence management, recommendation workflows, and reporting.
- Compliance guardrails, evidence packs, FinOps dashboards, and observability instrumentation.

### Out-of-Scope for MVP
- Non-inspection module functionality (e.g., NDT execution dashboards) beyond integration stubs.
- Third-party CMMS/ERP production connectors beyond agreed pilot interfaces.
- XR headset delivery (roadmap) beyond basic digital twin pinning support.

---

## Milestones
Milestone | Target Window | Entry Criteria | Exit Criteria | Notes
---|---|---|---|---
M1 Foundations | Weeks 1-4 | Engineering teams staffed, dev environments ready | Platform infra live, auth/tenant provisioning, offline shell, CI/CD baseline | Mirrors 90-day plan Foundations phase.
M2 Product Slice | Weeks 5-8 | M1 exit, squads aligned on stories | Inspection capture UX, ingest pipeline, initial AI guidance, dashboards MVP | Requires completion of WS1/WS3 core tasks.
M3 Validation & Scale | Weeks 9-12 | M2 exit, test environments stable | Analytics, FinOps alerts, compliance evidence automation, pilot tenant go-live | Includes security review, performance soak, chaos drill.

---

## Workstream Backlog
Status Legend: **Backlog** - specification defined, not yet scheduled.

### WS1 Infrastructure & DevEx
ID | Task | Linked Stories | Dependencies | Status | Notes
---|---|---|---|---|---
WS1-01 | Provision multi-region Kubernetes clusters via OpenTofu modules | US-27, US-28 | Infra accounts, network baselines | Backlog | Align cluster topology with residency requirements.
WS1-02 | Deploy core data plane (Postgres + pgvector, MinIO, Redis, ClickHouse, OpenSearch) using Argo CD | US-03, US-12, US-15 | WS1-01 | Backlog | Include automated backups and RPO policy.
WS1-03 | Stand up Temporal, NATS, Kafka, and MSP (MCP) runtime | US-04, US-07, US-14 | WS1-02 | Backlog | Ensure namespace per tenant capability.
WS1-04 | Implement GitHub Actions pipelines (lint, test, security, AI eval, deploy) | Exec Plan sec9 | None | Backlog | Base pipeline exists; refine for MVP modules.
WS1-05 | Configure developer containers & make targets for local stack | Exec Plan sec9 | None | Backlog | Support GPU optional profile for Whisper.cpp.
WS1-06 | Implement tenant onboarding automation (guided + self-service provisioning) | US-34 | WS1-02 | Backlog | Clone template packs, configure roles/integrations, and generate readiness checklist.

### WS2 Platform Security & Governance
ID | Task | Linked Stories | Dependencies | Status | Notes
---|---|---|---|---|---
WS2-01 | Integrate Keycloak with tenant provisioning and offline token cache | US-01, US-27 | WS1-02 | Backlog | Includes device posture attributes.
WS2-02 | Implement OpenFGA/Cedar authorization policies (RBAC + ABAC) | US-04, US-18, US-27 | WS2-01 | Backlog | Align with inspection roles and AI guardrails.
WS2-03 | Set up policy-as-code pipeline (Rego/Cedar regression tests) | US-18, US-27 | WS2-02 | Backlog | Integrate into CI.
WS2-04 | Establish AI guardrail enforcement service for recommendations | US-18, US-21 | WS5-03 | Backlog | Connect to compliance queue workflow.
WS2-05 | Implement modular licensing and billing enforcement service | US-35 | WS2-02, WS6-03 | Backlog | Supports tenant and partner plans, usage metering, ERP integration.

### WS3 Backend Services & Workflows
ID | Task | Linked Stories | Dependencies | Status | Notes
---|---|---|---|---|---
WS3-01 | Develop inspection scheduling & template service (Fastify) | US-07, US-10, US-11 | WS1-02 | Backlog | Supports metadata-driven templates.
WS3-02 | Implement mobile/web sync service with CRDT merge policies | US-01, US-06 | WS3-01 | Backlog | Includes conflict visualization.
WS3-03 | Build media ingest pipeline (OCR, metadata, storage manifests) | US-03, US-05 | WS1-02 | Backlog | Connect to MinIO and temporal workflow.
WS3-04 | Create Temporal workflows for inspection approvals & work order handoff | US-04, US-11, US-23 | WS3-01 | Backlog | Include human-in-the-loop signals.
WS3-05 | Expose OpenAPI/AsyncAPI endpoints (schedule, ingest, reporting) | Exec Plan sec8 | WS3-01..03 | Backlog | Auto-generate client SDK.

### WS4 Mobile & Web Experience
ID | Task | Linked Stories | Dependencies | Status | Notes
---|---|---|---|---|---
WS4-01 | Build React Native offline shell with WatermelonDB & CRDT support | US-01, US-06 | WS3-02 | Backlog | Bridge to device sensors, camera, mic.
WS4-02 | Develop AI-guided checklist UI with dynamic branching | US-02, US-04 | WS5-02 | Backlog | Ensure guardrail prompts and override flow.
WS4-03 | Implement multimedia capture (photo, thermal import, video, LiDAR) | US-03 | WS4-01, WS3-03 | Backlog | On-device compression and encryption.
WS4-04 | Deliver multilingual shift report composer (web and mobile) | US-05 | WS5-04 | Backlog | Supervisor review step.
WS4-05 | Create operations dashboards and toolbox brief views | US-20, US-22, US-24 | WS6-03 | Backlog | Include golden signals and AI alerts.

### WS5 AI, RAG & Agentic Services
ID | Task | Linked Stories | Dependencies | Status | Notes
---|---|---|---|---|---
WS5-01 | Implement knowledge ingestion pipeline (documents, prior inspections) | US-01, US-05 | WS1-02 | Backlog | Populate pgvector and OpenSearch.
WS5-02 | Build adaptive agent orchestration with MCP tools (vector search, work orders) | US-02, US-14, US-24 | WS5-01 | Backlog | Integrate guardrails from WS2-04.
WS5-03 | Deploy on-device/edge AI models (Whisper.cpp, YOLO) with update process | US-03, US-06 | WS4-03 | Backlog | Include model inventory & versioning.
WS5-04 | Create summarization and translation service for reports | US-05 | WS5-01 | Backlog | Use evaluation harness before release.
WS5-05 | Implement simulation & scenario engine (Monte Carlo, what-if) | US-08, US-16 | WS6-02 | Backlog | Provide API for planners.

### WS6 Data, Analytics & FinOps
ID | Task | Linked Stories | Dependencies | Status | Notes
---|---|---|---|---|---
WS6-01 | Configure ISO CML data model & corrosion trend analytics | US-12, US-17 | WS3-01, WS6-03 | Backlog | Align with mechanical integrity service.
WS6-02 | Stand up analytics lakehouse jobs (ClickHouse materialized views) | US-13, US-14, US-20 | WS1-02 | Backlog | Feed dashboards and simulations.
WS6-03 | Deliver FinOps cost instrumentation (OpenCost, GPU/storage tagging) | US-20, US-30 | WS1-02 | Backlog | Expose tenant cost APIs.
WS6-04 | Implement benchmarking anonymization pipeline for multi-tenant KPIs | US-09, US-13 | WS6-02 | Backlog | Consent management required.

### WS7 Compliance, Evidence & Reporting
ID | Task | Linked Stories | Dependencies | Status | Notes
---|---|---|---|---|---
WS7-01 | Build evidence locker workflows with manifests and hashes | US-04, US-19 | WS3-03 | Backlog | Sign manifests via e-sign flow.
WS7-02 | Generate regulator templates (API 510, OSHA, IEC) | US-19 | WS7-01 | Backlog | Map to tenant config packs.
WS7-03 | Implement guardrail audit queue and approval console | US-18, US-21 | WS2-04 | Backlog | Provide SLA dashboard.
WS7-04 | Produce offline printable inspection packs with QR verification | US-05, US-11 | WS4-04 | Backlog | Include asset lineage and approvals.

### WS8 Observability, SRE & Operations
ID | Task | Linked Stories | Dependencies | Status | Notes
---|---|---|---|---|---
WS8-01 | Instrument OpenTelemetry for services, workflows, AI pipelines | Exec Plan sec10 | WS1-02 | Backlog | Include tenant tags, cost dimensions.
WS8-02 | Configure Grafana dashboards (SLO, FinOps, AI performance) | US-20, US-22 | WS8-01, WS6-03 | Backlog | Provide ready-made dashboards per tenant.
WS8-03 | Establish synthetic tests (offline sync, AI latency, WebRTC) | Exec Plan sec10 | WS3-02, WS5-02 | Backlog | Schedule via GitHub Actions + Argo.
WS8-04 | Implement chaos engineering scenarios (pod kill, latency, failover) | Exec Plan sec10 | WS1-03 | Backlog | Required before M3 exit.

### WS9 Quality, Testing & Release
ID | Task | Linked Stories | Dependencies | Status | Notes
---|---|---|---|---|---
WS9-01 | Author end-to-end test suite (mobile + backend + AI) | All US | WS4-02, WS5-02 | Backlog | Include offline/online transitions.
WS9-02 | Create AI evaluation harness with golden datasets | US-03, US-05, US-14 | WS5-02 | Backlog | Align with AI Eval & Safety pack.
WS9-03 | Plan pilot tenant onboarding & training materials | US-01..US-26 | M2 exit | Backlog | Includes change management artifacts.
WS9-04 | Prepare release readiness checklist (security, compliance, FinOps) | Exec Plan sec5, sec10 | All WS | Backlog | Gate for production launch.

---

## Critical Dependencies & Sequencing
1. **Infrastructure First:** WS1-01..03 must finish before backend, AI, and analytics workstreams can deploy services.  
2. **Security Layer:** WS2 tasks (identity, guardrails) must align with WS3/WS5 to avoid rework.  
3. **Sync & Mobile Coupling:** WS3-02 and WS4-01 should be delivered in tandem to validate offline flows early.  
4. **AI + Compliance Integration:** WS5-02 and WS7-03 must complete before recommending actions without human review.  
5. **Observability Ready:** WS8 instrumentation should be implemented while services are built, not as a late-stage effort.  
6. **Testing Gate:** WS9-01/02 provide the acceptance mechanism for each milestone; ensure they track with feature delivery.

---

## Resourcing & Roles
- **Platform Squad:** WS1, WS2 core, WS8-01..03.  
- **Inspections Squad:** WS3, WS4, WS5-02/03, WS7-01/04.  
- **AI & Analytics Squad:** WS5-01/04/05, WS6, WS8-02, WS9-02.  
- **Compliance & FinOps Squad:** WS2-04, WS6-03/04, WS7-02/03, WS9-04.  
- **QA & Release Squad:** WS9, cross-squad support for automation and pilots.

---

## Time & Cost Estimates

### Staffing & Labour Effort
Assumptions:
- Each squad = 1 Engineering Manager, 4 Engineers, 1 QA, 1 Product/Design shared (6 FTE equivalents).
- Average loaded cost per FTE-month: USD 20,000 (salary, benefits, overhead).
- 12-week MVP window (approximately 3 months).

Effort by Workstream Group | Squads Involved | Person-Months | Cost (USD)
---|---|---|---
Platform & Security (WS1, WS2, WS8) | Platform Squad | 18 | $360,000
Inspections Experience (WS3, WS4) | Inspections Squad | 18 | $360,000
AI & Analytics (WS5, WS6) | AI & Analytics Squad | 18 | $360,000
Compliance & FinOps (WS7) | Compliance & FinOps Squad | 9 | $180,000
QA & Release (WS9) | QA & Release Squad (shared) | 9 | $180,000
Product/Program Leadership (shared) | PM, Design, Compliance | 6 | $120,000
**Total** | 4.5 squads (avg) | **78** | **$1,560,000**

### Cloud & Tooling Costs
Assumptions:
- Multi-region Kubernetes (3 clusters) with autoscaling worker pools.
- 4 GPU nodes (A10G-class) during build & test window.
- Object storage, databases, observability stack sized for MVP scale (~5 tenants, 50 users).

Category | Monthly Estimate | 3-Month MVP Window
---|---|---
Kubernetes compute (base + burst) | $45,000 | $135,000
Managed databases (Postgres/ClickHouse/OpenSearch) | $18,000 | $54,000
Object storage & CDN (MinIO/S3 equivalent) | $6,000 | $18,000
GPU workloads (Whisper.cpp, CV training) | $20,000 | $60,000
Observability & FinOps tooling (Prometheus stack, backups) | $5,000 | $15,000
Compliance/Security tooling (Vulnerability scans, policy engines) | $4,500 | $13,500
**Total Cloud & Tooling** | **$98,500 / month** | **$295,500**

### Summary & Assumptions
- **Total MVP investment (people + cloud)** ≈ **$1.86M** over 12 weeks.
- Labour assumes near-full allocation of 4 primary squads plus shared leadership; adjust down if teams are leaner.
- Cloud figures include 25% contingency for load tests and chaos drills; actual spend can drop post-MVP by tuning autoscaling.
- Costs exclude vendor licensing (staying OSS-first) and external audit services; budget separate if FedRAMP/SOC 2 audit is pulled into MVP window.
- Reassess estimates after M1 to update forecasts based on actual burn and autoscaling telemetry.

---

## Production Readiness Expansion
If the inspections product must launch directly into a production-grade, multi-tenant environment (beyond MVP pilot scope), plan for the following additional capabilities and effort.

### Additional Capabilities
- **Active-active multi-region deployment:** Automated failover, global traffic management, regional data residency enforcement, and blue/green release strategy.
- **Scale & performance hardening:** Load testing to target 5× expected tenant/user volume, back-pressure controls, per-tenant throttling, and autoscaling policy tuning.
- **Advanced compliance posture:** Completion of SOC 2 Type II readiness, FedRAMP Moderate gap closure, vendor risk management workflows, and external penetration testing.
- **Support & operations tooling:** 24/7 incident response runbooks, tiered support integrations (PagerDuty, ServiceNow), knowledge base, and tenant onboarding automation.
- **Commercial readiness:** Billing/pricing engine, contract management integrations, modular licensing enforcement, and tenant self-service provisioning (with approval gates).
- **Data lifecycle & governance:** Cross-tenant data archiving, retention policy automation, DSR workflows at scale, lineage dashboards, and secure tenant export tooling.
- **Legacy integration adapters:** Production-grade SAP PM/Maximo connectors, secure API gateways for customer automation, and certification for industry protocols (OPC UA, ISA-95).

### Incremental Workstreams
Workstream | Description | Est. Additional Person-Months | Notes
---|---|---|---
WS10 Multi-Region Reliability | Active-active clusters, traffic steering, DR automation | 12 | Extends WS1/WS8; requires SRE focus.
WS11 Compliance & Audit Ops | SOC 2/FedRAMP artefacts, continuous controls monitoring | 10 | Builds on WS2/WS7 with GRC tooling.
WS12 Commercial & Billing | Licensing enforcement, billing APIs, FinOps chargeback | 8 | Partner with finance/legal.
WS13 Support & Tenant Success | Helpdesk tooling, runbooks, onboarding automation | 6 | Coordinate with operations leads.
WS14 Integration Adapters | SAP PM/Maximo connectors, protocol certification | 8 | May require dedicated integration squad.
WS15 Performance & Scalability Testing | Large-scale load, chaos at scale, capacity planning | 6 | Extends WS8/WS9.
WS16 Data Governance & Residency | Automated retention, archiving, DSR workflows | 6 | Builds on WS6/WS7.
**Subtotal** |  | **56 person-months** | Recommend 2 additional squads for 4-5 months.

### Revised Timeline & Cost
- **Timeline:** Extend delivery to ~24 weeks (6 months) to accommodate production-readiness workstreams without overloading existing squads.
- **Labour Cost:** Additional 56 person-months ≈ **$1.12M** (at $20k per person-month). Total labour ≈ **$2.68M**.
- **Cloud/Tooling Increment:** +$65K/month for expanded environments (additional regions, staging parity, compliance tooling). Over extra 3 months ≈ **$195K**. Total cloud ≈ **$490K**.
- **Grand Total (Production-ready launch):** ≈ **$3.17M** spanning 6 months, excluding external audit fees (~$75–150K) and support staffing post-launch.

### Operational Readiness Checklist
- [ ] Multi-region deployment validated with failover drills and recovery time objectives met.
- [ ] Performance tests demonstrate compliance with tenant SLAs (p95 latency, throughput, storage quotas).
- [ ] Security & compliance controls audited; pen test findings remediated; evidence packs ready.
- [ ] Runbooks, incident response, and on-call rotations established with tooling integration.
- [ ] Billing/licensing workflows verified with finance; tenant self-service and support channels operational.
- [ ] Integration connectors certified with pilot customers; monitoring/alerting in place.
- [ ] Data governance automation deployed (retention, DSR, archival), tested across tenants.

---

## Next Actions
1. Align squad leads on workstream ownership and confirm staffing against the milestone windows.  
2. Break down high-complexity tasks (e.g., WS5-02, WS3-04) into detailed tickets during the upcoming backlog refinement.  
3. Establish weekly sync between product, compliance, and AI leads to manage dependencies (especially guardrails and evaluation).  
4. Stand up a joint working group between tenant-core, finance, and support teams to design tenant onboarding automation and modular licensing workflows (WS1-06, WS2-05).  
5. Review the production readiness expansion with leadership to decide whether to activate additional workstreams and extend timeline/capacity.  
6. Update both this development plan and the inspections module spec whenever tasks move out of Backlog to maintain artifact parity.  
7. Repeat this planning pattern for Photogrammetry and other modules once inspections execution priorities are confirmed.
