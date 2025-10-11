# SCIM Audit Pipeline

## Overview

The SCIM provisioning CLI now emits JSON audit logs for every realm import, client sync, and SCIM configuration event. The `@intellispec/scim-audit` package provides a schema + anomaly detection library used by the `@intellispec/scim-audit-worker` to persist events and raise alerts.

## Flow

1. `tools/keycloak/provision-realms.ts` logs structured SCIM events to STDOUT.
2. CI forwards those logs to Kafka topic `intellispec.identity.scim.audit`.
3. `@intellispec/scim-audit-worker` consumes the topic, stores events in Postgres (tables `scim_audit_events`, `scim_audit_anomalies`), and flags high-latency/error anomalies.
4. Long-term storage can be replicated to the warehouse (Snowflake/BigQuery) via existing CDC jobs.

## Configuration

| Variable | Description |
| -------- | ----------- |
| `DATABASE_URL` | Postgres connection string for audit warehouse staging. |
| `KAFKA_BROKERS` | Brokers for audit topic. |
| `SCIM_AUDIT_TOPIC` | Defaults to `intellispec.identity.scim.audit`. |
| `ANOMALY_WINDOW` | Sliding window size (default 50 events). |

## Alerting

Anomalies are written to `scim_audit_anomalies`. Grafana/Prometheus should scrape the table-to-metrics exporter (future work) and trigger alerts when anomaly count exceeds thresholds.
