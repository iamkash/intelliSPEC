# Tenant Isolation Validation — Milestone 3 Hardening

Ensuring tenant boundaries across identity, messaging, workflows, and data stores is mandatory before onboarding external customers. This document outlines the automated checks and manual drills required for every environment.

## Automated Checks

| Layer | Check | Command | Notes |
| ----- | ----- | ------- | ----- |
| Metadata Registry | Confirms CRUD/list operations never leak nodes across tenant IDs. | `pnpm --filter @intellispec/metadata-registry test --run tenant-isolation` | Runs `src/tenant-isolation.test.ts`. |
| Kafka Events | Ensures event keys follow `${tenantId}:${entityId}` and payload includes `tenantId`. | `pnpm --filter @intellispec/metadata-registry test --run kafka-contracts` | Validates serializer logic without needing Kafka brokers. |
| SCIM Audit | Verifies provisioning events key by `${realm}:${subject}` and never mix realms. | `pnpm --filter @intellispec/scim-audit test --run isolation` | Uses schema contract tests. |
| Temporal Workflows | Confirms task queues and workflow IDs are namespaced per tenant. | `pnpm --filter @intellispec/workflows test --run isolation` | The workflow suite guards IDs emitted by metadata ingestion. |

Automated checks execute in CI via a new job (`tenant-isolation`) that runs on every merge to `main`. Failing any isolation test blocks deployment.

## Manual Drill (Quarterly)

1. **Keycloak** — Provision two tenants (`tenant-a`, `tenant-b`) using the CLI. Confirm realm roles, users, and audit trails remain segregated.
2. **Temporal** — Launch metadata ingestion workflows for both tenants and verify history queries only surface the originating tenant ID.
3. **Kafka** — Consume from `intellispec.metadata.ingest` and confirm partition assignments never mix tenants within message batches.
4. **Metadata API** — Use bearer tokens from each tenant to list assets and ensure cross-tenant requests return HTTP 403.

Document drill results in the Ops journal (`docs/operations/ops-log.md`), including findings and remediation items.

## CI Integration

GitHub Actions workflow `.github/workflows/tenant-isolation.yml` triggers isolation tests nightly and on pull requests touching identity, workflow, or metadata code. Results feed into the Platform Reliability dashboard with the following SLOs:

- ≥99% of isolation test runs must pass over a 30-day period.
- Any failed run auto-opens a Jira incident tagged `tenant-isolation`.

## Future Enhancements

- Spin up ephemeral environments during PR validation to run full-stack tenant smoke tests (Keycloak + Kafka + Temporal).
- Add policy-as-code checks (OPA) enforcing namespace labels in Kubernetes manifests.
- Integrate network policies (Calico) into the drill to demonstrate traffic segmentation at the cluster level.
