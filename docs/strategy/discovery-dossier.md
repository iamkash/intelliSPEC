# intelliSPEC External API Inspections — Strategy & Product Discovery Dossier

## 1. Personas & Jobs-To-Be-Done

### Integrity Manager (Enterprise Asset Integrity Lead)

- **Goals**: Reduce integrity-related downtime, prove regulatory compliance, maintain audit-ready inspection records, and prioritize remediation budgets.
- **Pain points**: Fragmented inspection data across CMMS/ERP systems, reactive maintenance culture, slow turnaround on anomaly analytics, difficulty coordinating internal and contractor crews.
- **Key JTBD**:
  - *When* corporate risk reviews approach, *I want* consolidated integrity dashboards and audit evidence *so that* executives and regulators trust our mitigation posture.
  - *When* planning annual inspection programs, *I want* risk-ranked asset lists and AI-backed recommendations *so that* I can allocate budgets and resources efficiently.
  - *When* new regulations land, *I want* traceable compliance mappings and automated checklists *so that* we maintain certifications without rework.
- **Success metrics**: ≥15% reduction in inspection cycle time, ≥20% improvement in anomaly closure SLA, zero audit non-conformities.

### Field Inspector (Certified API 510/570/653 Inspector)

- **Goals**: Execute inspections safely, capture high-quality data (voice, imagery, vibration, thickness), work offline, and sync results without data loss.
- **Pain points**: Heavy manual forms, inconsistent access to procedures offline, re-entering data across multiple systems, limited AI assistance for anomaly tagging.
- **Key JTBD**:
  - *When* onsite with poor connectivity, *I want* offline-first guided workflows *so that* I can complete inspections and sync once online.
  - *When* capturing anomalies, *I want* multimodal tagging (voice-to-text, image markup, sensor data) *so that* I can document issues quickly and accurately.
  - *When* closing out an inspection, *I want* automated report drafts with recommended corrective actions *so that* I can deliver findings faster.
- **Success metrics**: ≥30% reduction in manual data entry, <2 minutes average anomaly capture time, first-time sync success rate >98%.

### Reliability Engineer (Asset Performance & Analytics Lead)

- **Goals**: Blend inspection data with process historians/SCADA, detect degradation trends early, and recommend prescriptive maintenance actions.
- **Pain points**: Disconnected data sources, limited RAG/AI capabilities, difficulty validating AI outputs, lack of standardized taxonomies across systems.
- **Key JTBD**:
  - *When* reviewing inspection backlog, *I want* AI-curated insights that merge historical data with new findings *so that* I can prioritize interventions.
  - *When* validating AI recommendations, *I want* transparent model provenance and confidence scoring *so that* I can trust and explain decisions.
  - *When* collaborating with maintenance planners, *I want* machine-readable export formats aligned with CMMS hierarchies *so that* work orders can be generated automatically.
- **Success metrics**: ≥25% reduction in unplanned downtime, ≥10% increase in planned-to-emergency maintenance ratio, >90% confidence threshold on AI recommendations.

## 2. Competitor Hierarchies & Metadata Baseline

| Vendor / Standard | Hierarchy Model | Notes | Mapping Strategy |
| ----------------- | --------------- | ----- | ---------------- |
| PCMS (Inspectioneering) | Business Unit → Facility → Unit → System → Circuit → Component | Uses API 510/570 nomenclature with corrosion circuits; limited AI extensibility. | Map `Facility` and `Unit` directly, introduce `md-circuit` metadata slice, align `Component` with intelliSPEC `assetNode` entity, retain circuit corrosion rates as typed attributes. |
| SAP PM / EAM | Company Code → Plant → Functional Location (multi-level) → Equipment → Serial Number | Complex multi-level functional locations; strong integration requirements. | Represent Functional Locations as hierarchical `md-location` records, map Equipment to `assetInstance`, ingest equipment BOM for predictive analytics metadata. |
| Meridium APM | Site → Asset → Component → Inspection Point | Focus on RBI; strong risk matrices, but rigid forms. | Mirror risk matrices via metadata-driven templates, align inspection points to `md-measurement` schema with AI-generated thresholds. |
| Cordant / GE APM | Enterprise → Site → Area → Unit → Asset | Emphasizes configurable data models, event tracking. | Map Area/Unit to optional hierarchy layers, capture events as Temporal workflows, sync asset IDs with marketplace module manifest. |
| Primavera P6 (Integrated Planning) | Enterprise Project Structure → Project → WBS → Activity → Resource | Used for scheduling turnaround work; not inspection-native. | Link WBS Activities to inspection plans via shared `md-schedule` metadata, maintain resource pools for field crews. |
| CMMS (Maximo) | Site → Location → Asset → Work Order | Standard CMMS taxonomy; heavy on maintenance workflows. | Align Work Orders with intelliSPEC `md-task` schema, support bidirectional sync for corrective actions, maintain location crosswalk. |

**Metadata Baseline Principles**

- Maintain canonical `md-facility`, `md-unit`, `md-system`, `md-asset`, `md-circuit`, and `md-measurement` schemas with versioned JSON Schema definitions.
- Support lineage tracking: every ingested hierarchy node stores `sourceSystem`, `externalId`, and `syncPolicy` fields for reconciliation.
- Embed AI readiness: attach modality descriptors (e.g., `supportsVideo`, `sensorFeeds`) to assets to optimize multimodal workflows.
- Ensure marketplace modularity: schemas expose capability flags so additional modules can extend or override attributes without breaking compatibility.

## 3. Compliance Roadmap (SOC2 Type II, FedRAMP Moderate, ISO 27001)

| Phase | Timeline | Key Activities | Deliverables | Owners |
| ----- | -------- | -------------- | ------------ | ------ |
| **Foundational Controls** | Q1–Q2 FY24 | Establish security policies, IAM baseline (Keycloak + RBAC), infrastructure hardening (Terraform guardrails), logging/monitoring (OpenTelemetry, Loki/Grafana), vendor risk management kickoff. | Policy library (Acceptable Use, Change Mgmt, Incident Response), RBAC matrix, Terraform security baselines, audit-ready logging dashboards. | CISO, Platform Lead |
| **Operationalization & Evidence** | Q3 FY24 | Automate evidence collection (Drata/Jira integration), implement vulnerability management (Trivy, Snyk, osv-scanner), run tabletop incident drills, document CI/CD controls. | Automated evidence runbooks, vulnerability remediation playbooks, incident drill reports, CI/CD attestation packages. | Compliance Lead, DevSecOps |
| **SOC2 Type II Audit Prep** | Q4 FY24 | Engage auditor, finalize control narratives, run readiness assessment, remediate gaps, establish customer trust portal. | Auditor engagement letter, readiness gap analysis, remediation tracker, customer-facing trust center (status pages, SLA). | Compliance Lead, Legal |
| **FedRAMP Moderate Path** | Q1 FY25 | Map controls to FedRAMP Moderate baseline, define boundary diagram, align with agency sponsor, initiate SSP drafting, implement continuous monitoring integrations. | System Security Plan (SSP) draft, boundary & data flow diagrams, POA&M tracker, continuous monitoring dashboard. | FedRAMP Program Manager |
| **ISO 27001 Certification** | Q2 FY25 | Define ISMS scope, complete risk assessments, align policies with ISO clauses, perform internal audit, schedule certification audit. | ISMS Statement of Applicability, risk register, internal audit report, certification audit booking. | ISMS Lead |

**Compliance Enablers**

- Leverage Temporal workflows for automated control attestation (e.g., quarterly access reviews, backup verification).
- Embed security testing gates (`pnpm run test:security`, `pnpm run test:deps`, `pnpm run test:infra`) into CI/CD with evidence archived in object storage.
- Implement zero-trust defaults: secret rotation via Vault, network microsegmentation, and least-privilege IAM for all services.
- Maintain data residency options and encryption benchmarks (KMS-backed envelope encryption, FIPS 140-2 validated modules).

## 4. Stakeholder Sign-off Plan

- **Artifacts for review**: This dossier, accompanying persona one-pagers, metadata schema drafts (`md-facility` through `md-measurement`), and compliance roadmap Gantt (to be produced in project management tool).
- **Approval cadence**: Weekly discovery stand-up with Product, Engineering, Compliance; formal sign-off milestone at end of sprint via Confluence/Notion record.
- **Decision criteria**: Persona JTBD coverage validated by at least two pilot customer interviews; metadata baseline mapped to >80% of competitor terminology; compliance roadmap aligns with executive OKRs and budget envelopes.
- **Next steps**: Kick off architecture blueprint workshops (Milestone 2), initiate pilot customer discovery interviews, and schedule compliance tooling evaluation (Drata vs. Secureframe).

