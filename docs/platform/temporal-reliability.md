# Temporal Workflow Reliability Guide

This guide defines the operational standards for Temporal-based services (metadata ingestion workflows) in Milestone 3.

## Idempotency & Workflow IDs

- Use `buildMetadataWorkflowId(input)` from `@intellispec/workflows` when starting ingestion workflows to guarantee deterministic IDs.
- Set `workflowIdReusePolicy = "AllowDuplicateFailedOnly"` so retries do not create duplicate executions.
- Activities must be idempotent: `persistAssetObservation` performs upserts, and Kafka publishing includes dedupe keys (`tenantId:nodeId`).
- Pass `retryPolicy` with exponential backoff (initial 1s, max 1m, maxAttempts 5).

## Timeouts & Heartbeats

- Activity timeout: 60 seconds (`metadata-worker` enforces via workflow definition).
- Schedule-to-close timeout for workflows: 15 minutes.
- Activities emitting Kafka events must heartbeat every 10 seconds while awaiting broker acks.

## Deterministic Replay

- Avoid reading environment variables or random data inside workflow code. All randomness occurs in activities.
- When updating workflows, version gates (`workflow.condition`) must wrap logic changes.

## Observability

- Emit logs with `workflowId`, `runId`, and tenant to aid correlation.
- Metrics exported via Prometheus: `temporal_workflow_total`, `temporal_activity_schedule_to_start_latency_bucket`.

## Operations Checklist

1. Validate new workflow versions with Temporal CLI `tctl workflow run --workflow_id <test>` in staging.
2. Run unit tests via `pnpm --filter @intellispec/workflows test` ensuring isolation and payload structure.
3. After failures, use `tctl workflow reset --workflow_id <id>` with `--reset_type LastWorkflowTask` to replay from last healthy task.
4. Document incidents in `docs/operations/workflow-incidents/<YYYYMMDD>.md`.

## Future Enhancements

- Adopt Temporal Search Attributes for tenant-level visibility.
- Integrate rate limiting to protect downstream metadata service during replays.
- Add chaos testing scenarios to simulate activity timeouts and worker restarts.
