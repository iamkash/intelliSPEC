# SCIM Provisioning Plan — Milestone 3

The intelliSPEC identity plane consumes HRIS rosters via SCIM connectors so tenants stay in sync with their enterprise directory. This plan documents how we provision, monitor, and remediate SCIM integrations across environments.

## Architecture & Flow

1. **Connector bootstrap** — `tools/keycloak/provision-realms.ts` authenticates against Keycloak and imports the realm template (`infra/keycloak/realm-intellispec.json`).
2. **Client & mapper sync** — Each realm applies the environment-specific client configuration (`tools/keycloak/clients/*`). Role mappings are hydrated from `infra/keycloak/roles.yaml`.
3. **SCIM bridge** — The provisioning CLI installs a SCIM storage provider with endpoint/token values supplied via `tools/keycloak/scim.<env>.json`.
4. **Audit trail** — Provisioning emits structured JSON events to STDOUT. CI/CD routes them to Kafka topic `intellispec.identity.scim.audit`, where `apps/scim-audit-worker` persists and inspects events for anomalies.
5. **User lifecycle** — Downstream OPAL or sidecar enforcement loads the Rego policies in `infra/keycloak/policies` to ensure least-privilege authorization per role.

## Environment Matrix

| Environment | Config file | Provider | Sync cadence | Secrets |
| ----------- | ----------- | -------- | ------------ | ------- |
| `dev` | `tools/keycloak/scim.dev.json` | Workday sandbox | 30 min | `SCIM_BEARER_TOKEN` (GitHub Actions, Vault) |
| `staging` | `tools/keycloak/scim.staging.json` | Okta tenant | 15 min | `SCIM_BEARER_TOKEN_STAGING` |
| `prod` | `tools/keycloak/scim.prod.json` | Workday production | 5 min | Vault dynamic secret injected during workflow |

All secrets are retrieved at runtime; they must never be committed. Tokens rotate every 90 days automatically via Vault and are invalidated if audit anomalies trigger.

## Automation Workflow

```bash
# Example CI usage (GitHub Actions / Terraform apply)
pnpm ts-node tools/keycloak/provision-realms.ts tools/keycloak/realms.${ENV}.json \
  | tee >(jq --compact-output '.' | kafkacat -b "$KAFKA_BROKERS" -t intellispec.identity.scim.audit)
```

1. Pipeline authenticates with Keycloak admin credentials (sourced from `infra/terraform/modules/keycloak` outputs).
2. CLI applies the realm template, ensures clients are up to date, and configures the SCIM storage provider.
3. Audit events stream to Kafka; `scim-audit-worker` persists them into `scim_audit_events` and raises anomalies via `scim_audit_anomalies`.
4. Terragrunt/Terraform use the same CLI in post-apply hooks to guarantee realm drift detection.

## Monitoring & Alerting

- **Dashboards**: Grafana board `Identity / SCIM Health` charts provisioned vs. failed events, latency percentiles, backlog, and sync status.
- **Alerts**:
  - High latency (`p95 > 5s` for 15 min) → DevEx Slack `#identity-alerts`
  - Consecutive failures (`status=error` in 3 events) → PagerDuty `Identity On-Call`
  - Freshness breach (`sync_freshness_minutes > 10`) → On-call notification with runbook link
- **Anomaly pipeline**: `detectAnomalies` (packages/scim-audit) inspects rolling windows to highlight drift or provider issues.

## Service Levels & SLOs

- **Success rate**: `99.9%` of SCIM operations succeed over a 30-day rolling window.
- **Latency**: p95 end-to-end provisioning latency `< 5s`; breach for 15 minutes pages the on-call engineer.
- **Freshness**: All HRIS changes reflected in Keycloak within `10 minutes`; dashboards track delta between provider watermark and last successful sync.
- **Backlog**: Kafka lag for `intellispec.identity.scim.audit` remains `< 100` messages; exceeding triggers alerting and pausing new provisioning.

## Audit Event Schema

- Canonical JSON schema lives in `packages/scim-audit/src/schema.ts`; all producers must validate via `scimAuditEventSchema.parse`.
- Kafka key format: `${realm}:${subject}` to ensure tenant-level ordering and support partition replay.
- Minimum required fields: `timestamp`, `realm`, `provider`, `operation`, `subject`, `status`, `latencyMs`, `metadata`.
- CLI emits the same schema to STDOUT and (optionally) Kafka; CI rejects non-conforming payloads using contract tests.

## Deprovisioning Lifecycle

1. **Disable** — SCIM `PATCH` sets `active=false`; login tokens revoked within 5 minutes.
2. **Soft delete** — After 7 days, account is marked for archival while retaining audit history.
3. **Purge** — After 30 days (tenant-configurable), the account is removed from Keycloak; audit events remain immutable.
4. **Break-glass** — Manual emergency disable must be reconciled via CLI within 24 hours to close the loop.

Each lifecycle step emits audit events with operations `deactivate`, `soft-delete`, or `purge`; Rego policies ensure inactive accounts lose access immediately.

## Operational Runbook

1. **Failure triage**: Check Kafka topic backlog, inspect `scim_audit_events` for error payloads, confirm provider status, and capture the incident ID.
2. **Token rotation**: Trigger Vault rotation workflow, re-run CLI with `--idempotency-key <incident-id>`, verify successful audit events.
3. **Backoff management**: CLI automatically retries with exponential backoff (2s → 60s, jitter) up to 5 times; persistent rate limits escalate to on-call.
4. **Replay**: Use `--replay-range <ISO8601 start>/<ISO8601 end>` to reapply missed operations; events are keyed by tenant to guarantee ordering.
5. **Rollback**: Apply provider bulk disable, re-run CLI in `--dry-run` mode to validate state, then resume regular sync with a fresh idempotency key.
6. **Drift audit**: Execute CLI dry run (or set `SCIM_DRY_RUN=true`) to compare desired vs. actual state; differences fail the pipeline for human review.

## Future Enhancements

- `--force-sync` CLI flag to trigger immediate incremental sync for off-cycle updates.
- Backstage plugin surfacing realm/SCIM health with self-service tenant onboarding checklist.
- Automated contract tests validating SCIM schemas against upstream provider metadata.
