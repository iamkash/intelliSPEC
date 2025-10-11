# Data Archival & Retention Policy

Milestone 3 mandates lifecycle controls for audit and operational data to satisfy compliance requirements while managing storage costs.

## Retention Summary

| Dataset | Source | Primary Store | Retention | Archival Target |
| ------- | ------ | ------------- | --------- | --------------- |
| Metadata change events | Kafka `intellispec.metadata.ingest` | Kafka (7 days) | 7 years | S3 `intellispec-archive/metadata/` |
| SCIM audit events | Kafka `intellispec.identity.scim.audit` | PostgreSQL (`scim_audit_events`) | 7 years | Warehouse (Snowflake) |
| Temporal history | Temporal DB | PostgreSQL | 30 days | S3 `intellispec-archive/temporal/` |
| DLQ events | Kafka `intellispec.workflow.dlq` | Kafka | 30 days | Compliance warehouse |
| MinIO assets | MinIO buckets | MinIO | 365 days active, 3 years cold storage | Glacier Deep Archive |

## Archival Pipeline

- Kafka topics mirrored nightly using Kafka Connect (S3 sink with JSONL encoding).
- PostgreSQL tables replicated via Debezium → CDC pipeline into Snowflake.
- Lifecycle rules in S3 transition cold data to Glacier after 180 days.
- Metadata registry publishes dataset catalog entries to the data fabric for discoverability.

## Access Controls

- Archived data encrypted with KMS-managed keys; access requires break-glass approval.
- Warehouse roles scoped per tenant to preserve data isolation.

## Verification

- Weekly checksum verification job (`.github/workflows/archive-verify.yml`) compares Kafka exports against live topic offsets.
- Quarterly audit ensures archived SCIM records align with retention policy.

## Future Work

- Automate purge approval workflow with ServiceNow integration.
- Add automated legal hold support for selected tenants.
