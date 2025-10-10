# Safety Module Development Plan

## Table of Contents
1. [Purpose](#purpose)
2. [Scope & Objectives](#scope--objectives)
3. [Milestones](#milestones)
4. [Workstreams](#workstreams)
   - [WS-SAF-1 Template & Metadata](#ws-saf-1-template--metadata)
   - [WS-SAF-2 Permit & Hazard Workflows](#ws-saf-2-permit--hazard-workflows)
   - [WS-SAF-3 Mobile & Observation Experience](#ws-saf-3-mobile--observation-experience)
   - [WS-SAF-4 Analytics & Coaching](#ws-saf-4-analytics--coaching)
   - [WS-SAF-5 Compliance & Governance](#ws-saf-5-compliance--governance)
   - [WS-SAF-6 Observability & Testing](#ws-saf-6-observability--testing)
5. [Dependencies](#dependencies)
6. [Resourcing](#resourcing)
7. [Next Actions](#next-actions)

---

## Purpose
Plan engineering tasks to deliver safety permits, hazards, and incident management with agentic assistance. All tasks currently **Backlog**.

---

## Scope & Objectives
- Enable multi-tenant permit-to-work orchestration with localization.
- Provide AI-driven hazard coaching, observation analytics, and reporting.
- Integrate with compliance, turnaround, and asset modules for data flow.

---

## Milestones
Milestone | Target | Entry Criteria | Exit Criteria | Notes
---|---|---|---|---
M1 Template & Foundations | Weeks 1-3 | Platform identity/inventory ready | Permit/hazard template packs, competency linkage | Template pack work.
M2 Workflow & Experience | Weeks 4-8 | M1 exit | Permit workflows, mobile hazard capture, GPT-5 coaching | WS-SAF-2/3 focus.
M3 Compliance & Resilience | Weeks 9-12 | M2 exit | Reporting, guardrails, FinOps dashboards, chaos drills | Align with production readiness.

---

## Workstreams
All tasks **Backlog**.

### WS-SAF-1 Template & Metadata
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-SAF-1.1 | Seed permit/hazard template packs per vertical | US-SAF-02 | Template schema | Include PPE, isolation requirements | Backlog
WS-SAF-1.2 | Map competencies and certifications to template packs | US-SAF-11 | Identity service | Auto validation at runtime | Backlog
WS-SAF-1.3 | Build metadata APIs for hazard libraries and observation forms | US-SAF-05 | Template packs | Supports localization | Backlog

### WS-SAF-2 Permit & Hazard Workflows
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-SAF-2.1 | Implement Temporal permit workflow with AI-assisted checks | US-SAF-01 | Template packs | Guardrail enforcement | Backlog
WS-SAF-2.2 | Extend hazard/incident workflow with offline capture and approvals | US-SAF-03, US-SAF-04 | WS-SAF-2.1 | Integrate with compliance queue | Backlog
WS-SAF-2.3 | Provide escalation and remediation workflow for incidents | US-SAF-05, US-SAF-08 | WS-SAF-2.2 | Connect to reporting and alerts | Backlog

### WS-SAF-3 Mobile & Observation Experience
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-SAF-3.1 | Enhance mobile app for permits, hazard capture, observations | US-SAF-03 | Shared mobile platform | Offline CRDT sync | Backlog
WS-SAF-3.2 | Integrate AI hazard coaching (prompting, PPE suggestions) | US-SAF-04 | WS-SAF-3.1, WS-SAF-4.1 | GPT-5 with guardrails | Backlog
WS-SAF-3.3 | Provide observation analytics dashboards and export | US-SAF-05, US-SAF-06 | WS-SAF-4.2 | Filter by tenant/vertical | Backlog

### WS-SAF-4 Analytics & Coaching
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-SAF-4.1 | Develop GPT-5 hazard coaching agent with context windows | US-SAF-04 | Template packs | Provide recommended controls | Backlog
WS-SAF-4.2 | Build leading indicator analytics (observations, incidents) | US-SAF-05, US-SAF-17 | ClickHouse metrics | Feed dashboards | Backlog
WS-SAF-4.3 | Generate safety briefs and insights for operations leaders | US-SAF-06, US-SAF-07, US-SAF-18 | Reporting service | Multi-channel output | Backlog

### WS-SAF-5 Compliance & Governance
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-SAF-5.1 | Integrate safety evidence with compliance module | US-SAF-08, US-SAF-09 | Compliance APIs | Provide citations for guardrails | Backlog
WS-SAF-5.2 | Automate DSR/redaction workflows | US-SAF-10 | Data governance | Use Temporal orchestrations | Backlog
WS-SAF-5.3 | Configure AI usage, alert thresholds, cost caps | US-SAF-12, US-SAF-14 | Governance console | Multi-tenant policies | Backlog
WS-SAF-5.4 | Enable partner portal for contractor safety management | US-SAF-13 | Tenancy delegation | Scoped access & auditing | Backlog

### WS-SAF-6 Observability & Testing
ID | Task | Linked Stories | Dependencies | Notes | Status
---|---|---|---|---|---
WS-SAF-6.1 | Instrument permit/hazard workflows, AI inference metrics | All | OTel stack | Tenant-level analytics | Backlog
WS-SAF-6.2 | Build automated regression suite for permits, incidents, coaching | US-SAF-15 | WS-SAF-2/3 | Golden dataset evaluation | Backlog
WS-SAF-6.3 | Conduct chaos drills (message backlog, device outage, service failure) | US-SAF-16 | Platform SRE | Validate resilience | Backlog

---

## Dependencies
1. Template packs (WS-SAF-1) precede workflow and AI coaching work.  
2. Compliance integration (WS-SAF-5.1) needs evidence pipeline from WS-SAF-2.  
3. Observability/test tasks start once core workflows instrumented.

---

## Resourcing
- Safety squad (5-6 FTE) for WS-SAF-1..4.
- Governance/Compliance squad assists WS-SAF-5.
- QA/SRE allocate ~3 person-months for WS-SAF-6.

---

## Next Actions
1. Align safety leadership on template pack content and regulatory priorities.  
2. Define data contracts with compliance, turnaround execution, and asset inventory modules.  
3. Estimate GPT-5 usage and GPU requirements for hazard coaching.  
4. Update this plan when tasks move beyond Backlog.  
