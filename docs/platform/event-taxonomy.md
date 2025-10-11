# Event Bus Taxonomy — Milestone 3

| Topic | Producer | Consumers | Purpose | Retention |
| ----- | -------- | --------- | ------- | --------- |
| `intellispec.metadata.ingest` | Temporal metadata ingestion workflow | Metadata registry service, AI enrichment workers | Signal new or updated asset observations and kick off enrichment tasks. | 72h |
| `intellispec.metadata.command` | Metadata registry API | Temporal, audit pipeline | Command pattern for workflow triggers and audit logging. | 168h |
| `intellispec.ai.events` | AI runtime (LangChain agents) | Observability pipeline, human-in-loop dashboard | Track AI confidence scores, escalation requirements, fallback usage. | 168h |
| `intellispec.identity.audit` | Keycloak event listener | Compliance data lake, SIEM | Maintain immutable audit trail of authentication and admin events. | 365d |
| `intellispec.identity.scim.audit` | Keycloak provisioning CLI / SCIM connector | SCIM audit worker, anomaly dashboards | Capture HRIS sync events and anomalies for monitoring. | 90d |
| `intellispec.workflow.dlq` | Kafka Connect connectors / Temporal activities | SRE team | Dead-letter queue for workflow failures requiring intervention. | 168h |

## Schema Registry

- Topics use JSON Schema stored in the metadata registry (`md-event-schema`) for strict validation.
- Contracts versioned with semantic versioning (`metadata.ingest.v1`).

## Security & Governance

- SASL/SCRAM authentication with per-service credentials.
- ACLs enforce least privilege; producers and consumers defined via Terraform.
- Data retention aligns with compliance requirements (SOC2, FedRAMP).

## Archival & Lifecycle

- Nightly Kafka Connect job mirrors topics to object storage (`s3://intellispec-archive/<topic>/YYYY/MM/DD/`) using JSONL format.
- Retention beyond Kafka window is governed by the Data Retention Policy (7 years for audit topics, 2 years for ingest topics).
- Schema registry snapshots exported weekly for offline validation.
- DLQ messages older than 30 days are auto-forwarded to the compliance warehouse for forensic analysis.
