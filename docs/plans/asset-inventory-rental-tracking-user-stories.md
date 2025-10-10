# Asset & Inventory Rental Tracking Module User Story Plan

## Table of Contents
1. [Overview](#overview)
2. [Kanban Snapshot](#kanban-snapshot)
3. [Story Catalog](#story-catalog)
   - [Operations & Warehouse](#operations--warehouse)
   - [Planning & Finance](#planning--finance)
   - [Partners & Governance](#partners--governance)
4. [Assumptions](#assumptions)
5. [Next Steps](#next-steps)

---

## Overview
- Source: `docs/modules/asset-inventory-rental-tracking.md`.
- Stories capture multi-tenant asset visibility, rentals, condition monitoring, and FinOps.
- All entries **Backlog**.

## Kanban Snapshot
| Backlog | Discovery | In Design | In Build | Validate |
| --- | --- | --- | --- | --- |
| US-AIT-01..US-AIT-19 | - | - | - | - |

---

## Story Catalog

### Operations & Warehouse

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-AIT-01 | Operations Planner | Reserve assets/rentals for upcoming work with conflict detection | Backlog | Integrates with planning/execution. |
| US-AIT-02 | Warehouse Manager | Track certifications, shelf life, compliance tags with AI alerts | Backlog | Template packs for compliance metadata. |
| US-AIT-03 | Warehouse Manager | Record inventory movements via mobile scanning offline | Backlog | CRDT sync + device posture. |
| US-AIT-04 | Operations Planner | View asset location, utilization, and digital twin context per tenant | Backlog | Geo + twin integration. |

### Planning & Finance

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-AIT-05 | Maintenance Planner | Align resource reservations with inspection/NDT/turnaround schedules | Backlog | Temporal workflows. |
| US-AIT-06 | Cost Controller | Monitor rental costs vs budget with GPT-5 variance insight | Backlog | FinOps instrumentation. |
| US-AIT-07 | Reliability Engineer | Correlate asset utilization with failure and inspection data | Backlog | Analytics integration. |
| US-AIT-08 | Inventory Analyst | Predict inventory reorder needs using GPT-5 + condition data | Backlog | Forecasting service. |
| US-AIT-09 | Finance Partner | Generate chargeback reports per tenant/project | Backlog | ClickHouse/OpenCost. |

### Partners & Governance

| ID | Persona | Outcome | Status | Notes |
| --- | --- | --- | --- | --- |
| US-AIT-10 | Rental Vendor | Receive delegated portal for asset status, invoices, and AI insights | Backlog | Delegated tenancy. |
| US-AIT-11 | Compliance Officer | Ensure rental assets meet regulatory requirements before allocation | Backlog | Guardrail integration. |
| US-AIT-12 | Tenant Admin | Configure AI usage caps, policies for asset analytics | Backlog | Governance console. |
| US-AIT-13 | Platform FinOps | Forecast GPU/storage costs for asset analytics workloads | Backlog | FinOps instrumentation. |
| US-AIT-14 | Supply Chain Lead | Run what-if scenarios for rental vs purchase decisions | Backlog | GPT-5 scenario engine. |
| US-AIT-15 | QA Lead | Automated regression for reservation APIs and mobile flows | Backlog | Testing harness. |
| US-AIT-16 | SRE | Chaos tests for inventory services and data sync | Backlog | SRE workflows. |
| US-AIT-17 | Plant Owner Executive | Monitor asset readiness, utilization, and rental spend across sites and partners with GPT-5 summaries | Backlog | Requires cross-tenant reporting and FinOps dashboards. |
| US-AIT-18 | Contractor Logistics Lead | Access delegated portal to manage rented assets, certifications, and returns for their crews | Backlog | Depends on tenancy delegation and guardrail policies. |
| US-AIT-19 | OEM / Paint Manufacturer Liaison | Receive anonymized usage data impacting their products and push maintenance guidance into asset templates | Backlog | Needs data-sharing agreements, template workflow approvals. |

---

## Assumptions
- Asset templates leverage template pack schema for compliance metadata.
- Integrations required with planning, execution, inspections, finance modules.
- GPT-5 used for forecasting and variance analysis; cost managed via FinOps.

## Next Steps
1. Review with operations, warehouse, finance stakeholders.  
2. Align backlog with development plan (`docs/plans/asset-inventory-rental-tracking-development-plan.md`).  
3. Update statuses alongside project tooling when work begins.  
