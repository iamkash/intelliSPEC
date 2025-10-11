# Milestone 3 — Foundational Platform Delivery Plan

## Objective

Stand up a deployable platform baseline that supports multi-tenant authentication (Keycloak + RBAC), metadata management, and orchestration workflows (Temporal + Kafka/Redpanda) with automated dependency maintenance.

## Work Breakdown Structure

| # | Workstream | Owner | Deliverables | Status |
| - | ---------- | ----- | ------------ | ------ |
| 3.1 | Infrastructure-as-Code Baseline | Platform Eng | Terraform modules for Kubernetes stack, networking, observability, secrets, and storage (MinIO/PostgreSQL). | ✅ Helm modules + env overlays (dev/staging/prod) with ExternalSecrets |
| 3.2 | Identity & RBAC | IAM Lead | Keycloak realm templates, RBAC policy definitions (OPA), SCIM provisioning plan. | ✅ Rego policies for metadata/workflows/AI + SCIM provisioning playbook published |
| 3.3 | Metadata Registry Service | Backend Lead | NestJS service scaffold, database schema migrations, competitor mapping adapters. | ✅ CRUD APIs, schema endpoints, Prometheus probes, competitor adapters shipped |
| 3.4 | Event Bus & Temporal Workflows | Workflow Eng | Kafka topic taxonomy, Temporal namespace config, sample workflow for metadata ingestion. | ✅ Worker wiring + ingestion workflow emitting Kafka events |
| 3.5 | Dependency Automation | DevEx Lead | Renovate configuration, dependency SLAs, verification scripts (`pnpm run test:deps`). | ✅ Renovate config enforced + dependency verification script operational |

## Delivered Artifacts (Milestone 3)

- `docs/platform/scim-provisioning-plan.md` details SCIM bootstrap, monitoring, and operational runbooks.
- `infra/keycloak/policies/*.rego` codify metadata, workflow, and AI authorization rules.
- `apps/metadata-registry-service` exposes health/metrics endpoints, schema APIs, and competitor mapping routes.
- `packages/metadata-registry` includes canonical competitor adapters and schema registration helpers.
- `scripts/test-deps.mjs` orchestrates dependency verification for Renovate PR gates.
- `docs/platform/tenant-isolation-tests.md` and `.github/workflows/tenant-isolation.yml` enforce per-tenant validation across services.
- `docs/platform/disaster-recovery-runbook.md` documents cross-service backup/restore objectives and drills.
- `docs/platform/observability-slos.md` captures platform-wide SLIs/SLOs with associated alerting policy.
- `docs/platform/data-archival-policy.md` codifies retention and warehouse mirroring for Kafka, Temporal, and MinIO data.
- `docs/platform/argo-rollouts.md` & analysis templates enforce canary gating backed by Prometheus metrics.
- `docs/platform/temporal-reliability.md` documents workflow idempotency, timeouts, and replay operations.

## Milestone Acceptance Criteria

1. Terraform stack deploys shared services (PostgreSQL, MinIO, Temporal, Kafka/Redpanda, Keycloak) with observability instrumentation.
2. Keycloak realm templates enable multi-tenant configuration with scoped roles (Admin, Inspector, Reliability Engineer) and audit logging.
3. Metadata Registry service exposes CRUD APIs for `md-facility` → `md-measurement` hierarchies, with external ID mapping for competitor systems.
4. Temporal workflow processes multimodal ingestion events, publishing notifications on Kafka topics.
5. Automated dependency updates (Renovate) and security scans are configured and monitored.

## Timeline & Dependencies

- Sprint 1: Infrastructure baseline + identity scaffolding.
- Sprint 2: Metadata registry service MVP + Temporal/Kafka integration.
- Sprint 3: Harden automation (Renovate, CI gates) and run end-to-end validation in dev environment.

## Risks & Mitigations

- **Complex Terraform modules** → Break down into reusable modules per service; use Terratest for validation.
- **Keycloak multi-tenancy complexity** → Provide automation scripts for realm provisioning; document best practices.
- **Temporal + Kafka operations** → Start with managed offerings where possible (Temporal Cloud/Redpanda Cloud) or provide scripts/Helm charts for self-managed clusters.

## Next Steps

1. Build SCIM audit pipeline (data warehouse ingest + anomaly alerts) to monitor sync health.
2. Integrate Argo Rollouts with CI promotion gates (analysis templates, rollback hooks).
3. Integrate Renovate GitHub App and enforce `pnpm run test:deps` in CI pipelines.
