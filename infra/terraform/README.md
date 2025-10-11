# intelliSPEC Terraform Baseline

This Terraform stack provisions the shared platform services required for Milestone 3:

- Kubernetes (k3s/k8s) control plane with ingress, certificate management, and node pools sized for GPU-enabled workloads.
- Core data services: PostgreSQL (metadata), MinIO (object storage), Milvus (vector store), Kafka/Redpanda (event bus), Temporal.
- Identity plane: Keycloak with multi-tenant realm bootstrap and audit logging.
- Observability: Prometheus, Grafana, Tempo, Loki, Alertmanager with PagerDuty/Squadcast integrations.

Each module now provisions concrete Kubernetes namespaces and Helm releases so shared services can be deployed onto any CNCF-compliant cluster with minimal manual wiring.

## Usage

```bash
cd infra/terraform
terraform init
terraform plan -var="env=dev" \
  -var="kube_host=$(kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}')" \
  -var="kube_token=$(kubectl get secret $(kubectl get sa terraform -o jsonpath='{.secrets[0].name}') -o jsonpath='{.data.token}' | base64 --decode)"
```

Set component-specific storage classes or secret references via the following optional variables:

```bash
-var="storage_class_default=gp3" \
-var="postgres_storage_class=io2" \
-var="postgres_secret_name=platform/postgres-creds" \
-var="keycloak_admin_secret_name=platform/keycloak-admin" \
-var="observability_storage_class=gp3"
```

## Module Overview

| Module | Purpose |
| ------ | ------- |
| `network` | Creates shared system namespace for cross-cutting Kubernetes resources. |
| `kubernetes` | Deploys cert-manager and the chosen ingress controller (Traefik/nginx). |
| `keycloak` | Installs Keycloak (Bitnami chart) with bootstrap admin secret. |
| `postgres` | Provisions PostgreSQL via Bitnami chart with persistent volumes. |
| `minio` | Deploys MinIO distributed cluster with predefined buckets. |
| `kafka` | Installs Redpanda with console, retention policy, and bootstrap endpoints. |
| `temporal` | Deploys Temporal server configured to use PostgreSQL + Kafka. |
| `observability` | Installs Tempo, Loki, and kube-prometheus-stack for telemetry. |

## Backends & State

State backend is not hardcoded; configure `backend.tf` in environment-specific overlays (e.g., S3 + DynamoDB, GCS + Firestore). Use Terragrunt overlays for environment promotion.

## Next Steps

- Parameterize secrets via ExternalSecrets/Vault integrations and bind storage classes per environment. ✅ Variables exposed for component overrides.
- Extend Terratest suite to validate Helm release rendering and namespace creation.
- Add environment overlays (Terragrunt or separate workspaces) with remote state backends.
- Integrate Terraform validation into the CI dependency gate (`pnpm run test:deps`).

### Environment overlays

Sample overlays are provided under `infra/terraform/environments`:

```bash
cd infra/terraform/environments/dev
terraform init
terraform plan \
  -var="kube_host=..." \
  -var="kube_token=..." \
  -var="metadata_registry_image_tag=dev-20240712"
```

The staging overlay sets higher replica counts and employs ExternalSecrets-backed credentials for metadata services. The production overlay consumes immutable image tags and enforces zero-downtime rollouts. Provide `TF_VAR_vault_token` (or configure AWS credentials) via your CI secrets provider before running `terraform apply`.
