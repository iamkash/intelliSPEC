# Dependency Automation & Verification

Milestone 3 requires proactive dependency hygiene to maintain version currency across platform components.

## Renovate Configuration

- `renovate.json` enables weekly scheduled updates with semantic commits and dashboards.
- Temporal and NestJS ecosystems grouped to reduce PR drift and protect workflow stability.
- Tailwind/shadcn upgrades delayed by 14 days to account for compatibility testing across web/mobile shells.
- Terraform manager enabled to monitor infrastructure modules (Kubernetes, Keycloak, Temporal, Kafka, MinIO).

## Verification Scripts

- `pnpm run test:deps` runs `pnpm audit`, `osv-scanner` (optional), Terraform validation for `infra/terraform`, and Terratest (`go test ./...`) when `TF_VAR_kube_host`/`TF_VAR_kube_token` are provided (e.g., in CI with a service account).
- Integration with CI ensures dependency PRs trigger `pnpm run lint` and targeted unit tests (`pnpm --filter metadata-registry test`).

## Reporting

- Dependency dashboard surfaced in the developer portal to track SLAs (apply security patches within 48h, feature updates monthly).
- Alerts routed to DevEx Slack channel when Renovate backlog exceeds 5 open PRs or when unpatched CVEs > 0 for 72h.
- Escalation policy: backlog alerts page the DevEx DRI after 24h; unresolved after 48h auto-escalates to Platform Engineering manager. Security CVE breaches raise a Sev2 incident.

## CI Integration

- Enable Docker-in-Docker (or a dedicated Docker service) and set `RUN_INTEGRATION_TESTS=true` so the metadata registry suite exercises PostgreSQL/Kafka integration (`@testcontainers`).
- Provide `TF_VAR_kube_host` / `TF_VAR_kube_token` and run `pnpm run test:deps` to execute Terratest validation against preview clusters before apply.
- Cache `pnpm` store and Go module downloads to reduce feedback time across workflows.
- Use the Keycloak provisioning CLI (`tools/keycloak/provision-realms.ts`) within infrastructure pipelines to ensure realms/clients are in sync across environments.
- Provide SCIM bearer tokens via CI secrets (`SCIM_BEARER_TOKEN`) so the provisioning CLI configures user sync and logs every event for audit purposes.
- Trigger the Argo Rollouts canary pipeline via GitHub Actions using analysis templates (success/failure webhooks) to automate promotion/rollback decisions.

## Next Actions

1. Wire Renovate to repository and configure GitHub App permissions.
2. Expand `test:deps` script with osv-scanner allow lists and Terraform provider drift detection.
3. Publish dependency status widget in ops dashboard (Grafana/Backstage).
