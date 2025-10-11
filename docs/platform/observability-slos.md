# Observability & SLO Framework — Milestone 3 Hardening

This document defines cross-service Service Level Indicators (SLIs) and Service Level Objectives (SLOs) for the foundational platform components. Metrics feed into Grafana dashboards with alerting routed through PagerDuty and Slack.

## Metadata Registry API

- **Availability SLO**: 99.5% monthly success rate for 2xx/3xx responses.
- **Latency SLO**: p95 `POST /metadata/nodes` and `GET /metadata/nodes` < 300 ms.
- **Error Budget Policy**:
  - ≥50% budget burned in 24h → trigger canary freeze.
  - ≥75% budget burned in 24h → block deploys until on-call signs off.
- **Instrumentation**: Prometheus metrics exposed at `/metrics` (`http_request_duration_seconds_bucket`, `metadata_registry_active_requests`).
- **Alert Routing**:
  - Latency breach for 15 minutes → `#platform-alerts`.
  - Availability breach for 30 minutes → PagerDuty `Metadata API` escalation.

## Metadata Change Events (Kafka)

- **Delivery SLO**: p99 end-to-end latency < 10 seconds (API write → Kafka consumer ack).
- **Backlog SLO**: Topic lag < 1,000 messages for `intellispec.metadata.ingest`.
- **Monitoring**: Kafka Exporter + custom `metadata_event_lag` metric forwarded to Grafana.
- **Error Handling**: Messages failing validation route to `intellispec.workflow.dlq`; auto-page SRE when DLQ exceeds 100 messages.

## Temporal Workflows

- **Success Rate**: 99% of workflow runs complete without retries in a 7-day window.
- **Task Queue Depth**: < 500 outstanding activities per task queue.
- **Timeout Policy**: Activity timeout 60 seconds; workflow total timeout 15 minutes.
- **Alerting**: `temporal_workflow_failed_total` > 5 per hour pages `Workflow On-Call`.

## SCIM Provisioning

- Defined in `docs/platform/scim-provisioning-plan.md`. Aggregated into the Observability dashboard for unified reporting.

## Dashboards

- **Identity & Access**: SCIM SLOs, Keycloak login success rate, Realm drift alerts.
- **Metadata Services**: API latency, error budget burn-down, Kafka lag.
- **Workflow Operations**: Queue depth, activity retries, DLQ consumption rate.
- **Dependency Health**: Renovate backlog, security scan counts, overdue patch SLAs.

## Reporting & Reviews

1. SLO reports published weekly to the Reliability Notion workspace.
2. Monthly Error Budget Review (EBR) includes metadata, workflow, and identity services.
3. Breaches trigger a post-incident review within three business days.

## Future Enhancements

- Integrate OpenTelemetry tracing (TraceID propagation through metadata ingestion).
- Automate SLO burn calculations via Prometheus Alertmanager rules.
- Add customer-facing status page with summarized SLOs for pilot tenants.
