# intelliSPEC Platform Development Runbook

**Version**: 1.0  
**Last Updated**: October 11, 2025

---

## Overview

This runbook covers the complete intelliSPEC development platform setup, including all infrastructure services and custom microservices.

---

## Architecture

### Infrastructure Services (13)

- **PostgreSQL** (5432) - Primary database
- **Redis** (6379) - Cache & sessions
- **MinIO** (9000-9001) - S3-compatible object storage
- **Kafka** (9092) + Zookeeper (2181) - Event streaming
- **Temporal** (7233) + UI (8233) - Workflow orchestration
- **Keycloak** (8080) - Identity & access management
- **Milvus** (19530) + etcd + MinIO - Vector database for AI/ML
- **Prometheus** (9090) - Metrics collection
- **Grafana** (3001) - Metrics visualization

### Custom Microservices (3)

- **metadata-registry-service** (5001) - Metadata management API
- **metadata-worker** - Temporal workflow worker
- **scim-audit-worker** - SCIM audit pipeline

---

## Quick Start

### 1. Start Infrastructure Only (Default)

```bash
# From repository root
cd <repo-root>
docker compose up -d
```

This starts all 13 infrastructure services. Your custom microservices run locally via `pnpm`.

**Services Available**:

- Temporal UI: http://localhost:8233
- Keycloak: http://localhost:8080
- Grafana: http://localhost:3001
- Prometheus: http://localhost:9090
- MinIO Console: http://localhost:9001

---

### 2. Start Full Platform (Infrastructure + Microservices)

```bash
# From repository root
cd <repo-root>
docker compose --profile full up -d
```

This builds and starts ALL 16 services (infrastructure + custom microservices).

**Additional Services**:

- Metadata Registry API: http://localhost:5001
- Health: http://localhost:5001/healthz
- Metrics: http://localhost:5001/metrics

---

## Development Workflows

### Option A: Hybrid (Recommended for Development)

**Infrastructure in Docker + Services Locally**

```bash
# Start infrastructure
docker compose up -d

# Run metadata-registry locally (hot reload)
pnpm run dev:metadata

# Run metadata-worker locally
pnpm run dev:worker
```

**Advantages**:

- ✅ Hot reload for code changes
- ✅ Easy debugging
- ✅ Fast iteration
- ✅ Direct access to logs

---

### Option B: Full Containerized (Recommended for Testing)

**Everything in Docker**

```bash
# Build images
docker compose --profile full build

# Start all services
docker compose --profile full up -d

# View logs
docker compose --profile full logs -f metadata-registry-service
```

**Advantages**:

- ✅ Production-like environment
- ✅ Integration testing
- ✅ Container validation

---

## Database Setup

### Automatic Initialization

PostgreSQL runs migrations automatically on first start from:

```
infra/db/migrations/*.sql
```

### Manual Migration

If you need to apply migrations manually:

```bash
# Using local service
pnpm --filter @intellispec/metadata-registry-service db:migrate

# Using Docker
docker exec intellispec-postgres psql -U intellispec -d intellispec \
  -f /docker-entrypoint-initdb.d/migration.sql
```

### Metadata Registry Schema

The metadata-registry service requires specific tables. They're created automatically when `METADATA_REPOSITORY_DRIVER=postgres`.

**Verify tables**:

```bash
docker exec intellispec-postgres psql -U intellispec -d intellispec -c "\dt"
```

**Expected tables**:

- `metadata_nodes` - Asset hierarchy
- `metadata_schemas` - JSON schemas
- `metadata_migrations` - Migration tracking

---

## Service Health Checks

### Check All Services

```bash
docker compose ps
```

Expected statuses:

- All infrastructure: `Up (healthy)`
- Custom services (if using `--profile full`): `Up (healthy)`

### Individual Health Checks

```bash
# PostgreSQL
docker exec intellispec-postgres pg_isready -U intellispec

# Redis
docker exec intellispec-redis redis-cli ping

# Kafka
docker exec intellispec-kafka kafka-topics --bootstrap-server localhost:9092 --list

# Temporal
curl -s http://localhost:7233/api/v1/namespaces

# Metadata Registry
curl -s http://localhost:5001/healthz

# Prometheus
curl -s http://localhost:9090/-/healthy

# Milvus
curl -s http://localhost:9091/healthz
```

---

## Common Tasks

### View Logs

```bash
# All services
docker compose logs -f

# Specific service
docker logs intellispec-metadata-registry -f

# Infrastructure only
docker compose logs -f postgres kafka temporal

# Custom services only
docker compose --profile full logs -f metadata-registry-service metadata-worker
```

### Restart Services

```bash
# Single service
docker compose restart postgres

# All services
docker compose restart

# With full profile
docker compose --profile full restart
```

### Rebuild Services

```bash
# Rebuild custom services
docker compose --profile full build metadata-registry-service metadata-worker scim-audit-worker

# Rebuild and restart
docker compose --profile full up -d --build
```

### Stop Services

```bash
# Stop all (preserves data)
docker compose down

# Stop all including custom services
docker compose --profile full down

# Stop and remove volumes (clean slate)
docker compose down -v
```

---

## Port Reference

| Service           | Port  | URL                         |
| ----------------- | ----- | --------------------------- |
| PostgreSQL        | 5432  | `postgres://localhost:5432` |
| Redis             | 6379  | `redis://localhost:6379`    |
| MinIO API         | 9000  | http://localhost:9000       |
| MinIO Console     | 9001  | http://localhost:9001       |
| Kafka             | 9092  | `kafka://localhost:9092`    |
| Zookeeper         | 2181  | `localhost:2181`            |
| Temporal          | 7233  | `temporal://localhost:7233` |
| Temporal UI       | 8233  | http://localhost:8233       |
| Keycloak          | 8080  | http://localhost:8080       |
| Prometheus        | 9090  | http://localhost:9090       |
| Grafana           | 3001  | http://localhost:3001       |
| Milvus            | 19530 | `milvus://localhost:19530`  |
| Metadata Registry | 5001  | http://localhost:5001       |

---

## Troubleshooting

### Port Conflicts

If you see "port already allocated" errors:

```bash
# Check what's using the port
lsof -i :5432

# Stop conflicting containers
docker ps -a | grep <name> | awk '{print $1}' | xargs docker stop
```

### Service Won't Start

1. Check logs:

   ```bash
   docker logs intellispec-<service>
   ```

2. Check dependencies:

   ```bash
   docker compose ps
   ```

3. Verify health checks:
   ```bash
   docker inspect intellispec-<service> | jq '.[0].State.Health'
   ```

### Database Connection Issues

```bash
# Test connection
docker exec intellispec-postgres psql -U intellispec -d intellispec -c "SELECT 1"

# Check if service can reach DB (from inside container)
docker exec intellispec-metadata-registry \
  node -e "const { Client } = require('pg'); const c = new Client('postgresql://intellispec:dev_password_change_in_prod@postgres:5432/intellispec'); c.connect().then(() => { console.log('Connected'); process.exit(0); }).catch(e => { console.error(e); process.exit(1); })"
```

### Kafka Issues

```bash
# Check if Kafka is reachable
docker exec intellispec-kafka kafka-broker-api-versions --bootstrap-server localhost:9092

# List topics
docker exec intellispec-kafka kafka-topics --bootstrap-server localhost:9092 --list

# Check consumer groups
docker exec intellispec-kafka kafka-consumer-groups --bootstrap-server localhost:9092 --list
```

### Temporal Issues

```bash
# Check Temporal health
curl http://localhost:7233/api/v1/namespaces

# List workflows
docker exec intellispec-temporal tctl workflow list

# Check workers
docker logs intellispec-metadata-worker
```

### Clean Slate

If everything is broken, start fresh:

```bash
# Stop and remove everything
docker compose --profile full down -v

# Remove dangling images
docker image prune -f

# Remove build cache
docker builder prune -f

# Start fresh
docker compose up -d
```

---

## Environment Variables

### Default Credentials

**PostgreSQL**:

- User: `intellispec`
- Password: `dev_password_change_in_prod`
- Database: `intellispec`

**MinIO**:

- User: `intellispec`
- Password: `dev_minio_password`

**Keycloak**:

- Admin: `admin`
- Password: `admin`

**⚠️ Change these in production!**

### Override Environment Variables

Create a `.env` file in the repo root:

```bash
# .env
POSTGRES_PASSWORD=my_secure_password
MINIO_ROOT_PASSWORD=my_minio_password
KEYCLOAK_ADMIN_PASSWORD=my_keycloak_password
```

---

## Testing

### Infrastructure Tests

```bash
# Test dependencies
pnpm run test:deps

# Lint RBAC policies
pnpm run lint:rbac
```

### Service Tests

```bash
# Metadata registry unit tests
pnpm --filter @intellispec/metadata-registry-service test

# Run all tests (requires running stack)
pnpm --filter @intellispec/metadata-registry test
```

---

## CI/CD

### Build Images

```bash
# Build all custom services
docker compose --profile full build

# Tag for registry (note: compose creates 'intellispec-<service>' images)
docker tag intellispec-metadata-registry-service:latest ghcr.io/intellispec/metadata-registry-service:v1.0.0
docker tag intellispec-metadata-worker:latest ghcr.io/intellispec/metadata-worker:v1.0.0
docker tag intellispec-scim-audit-worker:latest ghcr.io/intellispec/scim-audit-worker:v1.0.0

# Push to registry
docker push ghcr.io/intellispec/metadata-registry-service:v1.0.0
docker push ghcr.io/intellispec/metadata-worker:v1.0.0
docker push ghcr.io/intellispec/scim-audit-worker:v1.0.0
```

### GitHub Actions

The platform includes automated workflows:

- `.github/workflows/build-images.yml` - Build and scan container images
- `.github/workflows/rollout-promotion.yml` - Promote images to staging/prod

---

## Performance Tuning

### Resource Limits

Edit `docker-compose.yml` to add resource limits:

```yaml
services:
  postgres:
    deploy:
      resources:
        limits:
          cpus: "2"
          memory: 2G
```

### Database Tuning

For local development, PostgreSQL is configured for fast startup. For production-like testing, update `infra/db/migrations/` with tuned settings.

---

## Security

### Local Development

- All services use default passwords (documented above)
- No TLS/SSL enabled
- All ports exposed to localhost

### Production

- Use secrets management (HashiCorp Vault, AWS Secrets Manager)
- Enable TLS for all external connections
- Use network policies to isolate services
- Follow zero-trust principles

---

---

## Deployment to Staging & Production

### Overview

intelliSPEC uses a **GitOps** deployment model with:

- **GitHub Container Registry** (ghcr.io) for image storage
- **Terraform** for infrastructure provisioning
- **Helm** for application deployment
- **Argo Rollouts** for progressive delivery (canary deployments)
- **Kubernetes** for container orchestration

---

### Deployment Architecture

```
Local Dev → GitHub (main) → CI Build → ghcr.io → Staging → Production
                                ↓
                          Security Scans (Trivy)
                                ↓
                        Argo Rollout (Canary)
```

**Environments**:

- **Dev** - Local Docker Compose
- **Staging** - Kubernetes cluster (us-west-2)
- **Production** - Kubernetes cluster (us-west-2)

---

### Step 1: Build & Push Images (Automated)

Images are **automatically built** when you push to `main` branch:

**Trigger**: Push to `main` or create a release

```bash
git checkout main
git merge develop
git push origin main
```

**What Happens**:

1. GitHub Actions workflow `.github/workflows/build-images.yml` runs
2. Builds 4 images:
   - `ghcr.io/<org>/metadata-registry-service`
   - `ghcr.io/<org>/metadata-worker`
   - `ghcr.io/<org>/scim-audit-worker`
   - `ghcr.io/<org>/web`
3. Tags with:
   - `main` (branch name)
   - `main-<sha>` (commit SHA)
   - `latest` (if main branch)
   - `v1.2.3` (if release)
4. Scans images with Trivy for vulnerabilities
5. Pushes to GitHub Container Registry

**View Build Status**:

```
https://github.com/<org>/<repo>/actions/workflows/build-images.yml
```

---

### Step 2: Provision Infrastructure (One-Time)

Use **Terraform** to set up the Kubernetes cluster and platform services on your chosen cloud provider.

#### Prerequisites

```bash
# Install required tools
brew install terraform kubectl helm

# Install Argo Rollouts CLI
brew install argoproj/tap/kubectl-argo-rollouts

# Install cloud provider CLI (choose one)
brew install awscli         # For AWS
brew install azure-cli      # For Azure
```

---

### Cloud Provider Setup

#### Option A: AWS (Recommended for North America)

**Services Used**:

- **EKS** (Elastic Kubernetes Service) - Managed Kubernetes
- **RDS PostgreSQL** - Managed database
- **S3** - Object storage (replaces MinIO)
- **MSK** (Managed Streaming for Kafka) - Event streaming
- **ElastiCache Redis** - Caching layer
- **EFS** - Persistent volumes
- **Application Load Balancer** - Ingress
- **Route 53** - DNS management
- **Secrets Manager** - Secret storage

**Prerequisites**:

```bash
# 1. Configure AWS credentials
aws configure
# AWS Access Key ID: <your-key>
# AWS Secret Access Key: <your-secret>
# Default region: us-west-2

# Verify credentials
aws sts get-caller-identity

# 2. Create EKS cluster (one-time setup)
# Option A: Using eksctl (recommended)
eksctl create cluster \
  --name intellispec-staging \
  --region us-west-2 \
  --version 1.29 \
  --nodegroup-name standard-workers \
  --node-type t3.xlarge \
  --nodes 3 \
  --nodes-min 3 \
  --nodes-max 10 \
  --managed

# Option B: Using AWS Console
# Go to EKS → Create cluster → Follow wizard

# 3. Connect to your cluster
aws eks update-kubeconfig \
  --region us-west-2 \
  --name intellispec-staging

# Verify connection
kubectl get nodes

# 4. Create S3 bucket for Terraform state
aws s3api create-bucket \
  --bucket intellispec-terraform-state-staging \
  --region us-west-2 \
  --create-bucket-configuration LocationConstraint=us-west-2

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket intellispec-terraform-state-staging \
  --versioning-configuration Status=Enabled

# 5. Create DynamoDB table for state locking
aws dynamodb create-table \
  --table-name intellispec-terraform-locks \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-west-2
```

**Configure Terraform Backend for AWS**:

The backend is already configured in `infra/terraform/environments/staging/backend.tf`:

```hcl
terraform {
  backend "s3" {
    bucket         = "intellispec-terraform-state-staging"
    key            = "platform/terraform.tfstate"
    region         = "us-west-2"
    dynamodb_table = "intellispec-terraform-locks"
    encrypt        = true
  }
}
```

**Deploy Platform Services to AWS EKS**:

```bash
cd infra/terraform/environments/staging

# Get EKS cluster info
export KUBE_HOST=$(kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}')
export KUBE_TOKEN=$(kubectl create token terraform-sa -n kube-system --duration=24h)
export KUBE_CA_CERT=$(kubectl config view --raw -o jsonpath='{.clusters[0].cluster.certificate-authority-data}')

# Initialize Terraform
terraform init

# Plan deployment
terraform plan \
  -var="kube_host=${KUBE_HOST}" \
  -var="kube_token=${KUBE_TOKEN}" \
  -var="kube_ca_cert=${KUBE_CA_CERT}" \
  -var="metadata_registry_image_tag=main-abc1234" \
  -var="metadata_worker_image_tag=main-abc1234" \
  -out=tfplan

# Apply platform services
terraform apply tfplan
```

**What Gets Deployed**:

- ✅ Kubernetes namespaces (platform, data, messaging, identity, temporal, storage, observability)
- ✅ PostgreSQL (Bitnami Helm chart in-cluster)
- ✅ MinIO (object storage in-cluster)
- ✅ Kafka/Redpanda (messaging in-cluster)
- ✅ Temporal (workflow engine)
- ✅ Keycloak (identity provider)
- ✅ Milvus (vector database)
- ✅ Prometheus + Grafana (monitoring)
- ✅ Metadata Registry service
- ✅ Metadata Worker

**Storage Classes**:
For AWS EKS, use `gp3` (default) or `io2` for high-performance workloads:

```bash
terraform apply \
  -var="storage_class_default=gp3" \
  -var="postgres_storage_class=io2"
```

---

#### Option B: Azure (Recommended for EMEA)

**What Terraform Provisions**:

Our Terraform modules deploy **application workloads** onto an **existing AKS cluster**. You must provision the base infrastructure (AKS, VNet, etc.) separately.

**Terraform Deploys**:

- ✅ Kubernetes namespaces (platform, data, messaging, identity, temporal, storage, observability)
- ✅ Helm charts for platform services (Keycloak, Postgres, Kafka, Temporal, MinIO, Milvus)
- ✅ Metadata Registry service (via Helm)
- ✅ Metadata Worker (via Helm)
- ✅ Observability stack (Prometheus, Grafana)

**You Must Pre-Provision** (via Azure Portal, az cli, or separate Terraform):

- AKS cluster (Azure Kubernetes Service)
- Virtual Network & Subnets
- Azure AD integration
- (Optional) Azure Database for PostgreSQL - if not using in-cluster Postgres
- (Optional) Azure Event Hubs - if not using in-cluster Kafka
- (Optional) Azure Cache for Redis - if not using in-cluster Redis
- (Optional) Azure Blob Storage - if not using MinIO

**Prerequisites**:

```bash
# Login to Azure
az login

# Set subscription
az account set --subscription "Your Subscription Name"

# Verify subscription
az account show

# 2. Create resource group
az group create \
  --name intellispec-staging-rg \
  --location westus2

# 3. Create storage account for Terraform state
az storage account create \
  --name intellispecterraformsa \
  --resource-group intellispec-staging-rg \
  --location westus2 \
  --sku Standard_LRS \
  --encryption-services blob

# Get storage account key
ACCOUNT_KEY=$(az storage account keys list \
  --resource-group intellispec-staging-rg \
  --account-name intellispecterraformsa \
  --query '[0].value' -o tsv)

# Create blob container for state
az storage container create \
  --name terraform-state \
  --account-name intellispecterraformsa \
  --account-key $ACCOUNT_KEY

# 4. Create AKS cluster (one-time setup)
az aks create \
  --resource-group intellispec-staging-rg \
  --name intellispec-staging-aks \
  --location westus2 \
  --kubernetes-version 1.29 \
  --node-count 3 \
  --node-vm-size Standard_D4s_v3 \
  --enable-cluster-autoscaler \
  --min-count 3 \
  --max-count 10 \
  --generate-ssh-keys

# 5. Connect to cluster
az aks get-credentials \
  --resource-group intellispec-staging-rg \
  --name intellispec-staging-aks

# Verify connection
kubectl get nodes
```

**Configure Terraform Backend for Azure**:

Update `infra/terraform/environments/staging/backend.tf` to use Azure:

```hcl
terraform {
  backend "azurerm" {
    resource_group_name  = "intellispec-staging-rg"
    storage_account_name = "intellispecterraformsa"
    container_name       = "terraform-state"
    key                  = "platform.tfstate"
    use_azuread_auth     = true
  }
}
```

**Deploy Platform Services to Azure AKS**:

```bash
cd infra/terraform/environments/staging

# Get AKS cluster info
export KUBE_HOST=$(kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}')
export KUBE_TOKEN=$(kubectl create token terraform-sa -n kube-system --duration=24h)
export KUBE_CA_CERT=$(kubectl config view --raw -o jsonpath='{.clusters[0].cluster.certificate-authority-data}')

# Initialize Terraform
terraform init

# Plan deployment
terraform plan \
  -var="kube_host=${KUBE_HOST}" \
  -var="kube_token=${KUBE_TOKEN}" \
  -var="kube_ca_cert=${KUBE_CA_CERT}" \
  -var="metadata_registry_image_tag=main-abc1234" \
  -var="metadata_worker_image_tag=main-abc1234" \
  -out=tfplan

# Apply platform services
terraform apply tfplan
```

**What Gets Deployed**:

- ✅ Kubernetes namespaces
- ✅ PostgreSQL (Bitnami Helm chart in-cluster)
- ✅ MinIO (object storage in-cluster)
- ✅ Kafka/Redpanda (messaging in-cluster)
- ✅ Temporal, Keycloak, Milvus
- ✅ Prometheus + Grafana
- ✅ Metadata Registry & Worker

**Storage Classes**:
For Azure AKS, use `managed-csi` (default) or `managed-premium` for high-performance:

```bash
terraform apply \
  -var="storage_class_default=managed-csi" \
  -var="postgres_storage_class=managed-premium"
```

---

#### Option C: Multi-Cloud / Hybrid

**Strategy**: Deploy to multiple Kubernetes clusters (AWS EKS + Azure AKS) using the same Terraform modules.

**Prerequisites**:

1. Create EKS cluster in AWS (see Option A)
2. Create AKS cluster in Azure (see Option B)
3. Separate Terraform state backends for each environment

**Deployment**:

```bash
# Deploy to AWS staging
cd infra/terraform/environments/staging
# Use S3 backend (backend.tf)
terraform workspace select aws-staging
terraform init
terraform apply -var="kube_host=<eks-endpoint>"

# Deploy to Azure staging
cd infra/terraform/environments/staging
# Change backend.tf to azurerm temporarily or use separate directory
terraform workspace select azure-staging
terraform init
terraform apply -var="kube_host=<aks-endpoint>"
```

**Cross-Cloud Considerations**:

1. **Container Registry**: Use GitHub Container Registry (ghcr.io) as single source for both clouds
2. **Secrets**: Use External Secrets Operator (module: `modules/externalsecrets`) with AWS Secrets Manager or Azure Key Vault
3. **Networking**: Set up VPN peering or Cloud VPN for cross-cloud communication
4. **Monitoring**: Centralized Grafana Cloud or self-hosted Grafana with federated Prometheus
5. **CI/CD**: Same GitHub Actions workflow, different Terraform environments

**Note**: Our Terraform deploys **in-cluster services** (Postgres, Kafka, MinIO via Helm). For production at scale, consider using managed services (RDS, MSK, S3, Azure DB, Event Hubs) by replacing the in-cluster Helm charts with external endpoints in the service configurations.

---

#### Configure Access

```bash
# Set up Kubernetes credentials
export KUBE_HOST="https://k8s-staging.intellispec.io"
export KUBE_TOKEN="<service-account-token>"
export KUBE_CA_CERT="<base64-encoded-cert>"

# Or use kubeconfig
export KUBECONFIG=~/.kube/config-staging
```

#### Deploy Staging Infrastructure

```bash
cd infra/terraform/environments/staging

# Initialize Terraform
terraform init

# Review what will be created
terraform plan

# Apply infrastructure
terraform apply

# Expected resources:
# ✅ Kubernetes cluster setup
# ✅ Namespaces (platform, data, messaging, identity, temporal, storage)
# ✅ PostgreSQL (via CloudSQL or managed DB)
# ✅ MinIO (object storage)
# ✅ Kafka (messaging)
# ✅ Temporal (workflows)
# ✅ Keycloak (identity)
# ✅ Prometheus + Grafana (observability)
# ✅ Metadata Registry service
# ✅ Metadata Worker
```

#### Deploy Production Infrastructure

```bash
cd infra/terraform/environments/prod

# Review production variables
cat variables.tf
cat secrets.tf

# Plan with production settings
terraform plan \
  -var="metadata_registry_image_tag=v1.0.0" \
  -var="metadata_worker_image_tag=v1.0.0"

# Apply (requires approval)
terraform apply
```

**Infrastructure Modules**:

- `modules/kubernetes` - K8s cluster setup
- `modules/postgres` - PostgreSQL database
- `modules/kafka` - Event streaming
- `modules/temporal` - Workflow engine
- `modules/keycloak` - Identity provider
- `modules/observability` - Prometheus/Grafana
- `modules/metadata_service` - Metadata Registry Helm deployment
- `modules/metadata_worker` - Metadata Worker Helm deployment

---

### Step 3: Deploy Services to Staging

#### Option A: Via Argo Rollouts (Recommended)

**Argo Rollouts** provides progressive delivery with canary deployments.

```bash
# Set Kubernetes context
kubectl config use-context staging

# Deploy using GitHub Actions
# Go to: https://github.com/<org>/<repo>/actions/workflows/rollout-promotion.yml
# Click "Run workflow"
# Environment: staging
# Image Tag: main-abc1234 (from build output)
```

**Or via CLI**:

```bash
# Install Argo Rollouts on cluster (one-time)
kubectl create namespace argo-rollouts
kubectl apply -n argo-rollouts -f https://github.com/argoproj/argo-rollouts/releases/latest/download/install.yaml

# Apply rollout manifests
kubectl apply -f infra/argo/metadata-registry-rollout.yaml
kubectl apply -f infra/argo/metadata-worker-rollout.yaml

# Set image version
export IMAGE_TAG="main-abc1234"
kubectl argo rollouts set image metadata-registry-rollout \
  metadata-registry=ghcr.io/<org>/metadata-registry-service:${IMAGE_TAG}

kubectl argo rollouts set image metadata-worker-rollout \
  metadata-worker=ghcr.io/<org>/metadata-worker:${IMAGE_TAG}

# Watch rollout progress (canary → 20% → 50% → 100%)
kubectl argo rollouts get metadata-registry-rollout -w

# Promote to next step
kubectl argo rollouts promote metadata-registry-rollout

# Or promote fully (skip canary)
kubectl argo rollouts promote metadata-registry-rollout --full
```

**Canary Strategy**:

1. Deploy 10% traffic to new version
2. Run automated tests
3. If healthy, promote to 20%
4. If healthy, promote to 50%
5. If healthy, promote to 100%
6. Auto-rollback on failures

#### Option B: Via Terraform

```bash
cd infra/terraform/environments/staging

# Update image tags in variables
terraform apply \
  -var="metadata_registry_image_tag=main-abc1234" \
  -var="metadata_worker_image_tag=main-abc1234"
```

#### Option C: Via Helm (Direct)

```bash
# Metadata Registry
helm upgrade --install metadata-registry \
  infra/charts/metadata-registry \
  --namespace platform \
  --set image.tag=main-abc1234 \
  --set env=staging

# Metadata Worker
helm upgrade --install metadata-worker \
  infra/charts/metadata-worker \
  --namespace platform \
  --set image.tag=main-abc1234 \
  --set env=staging
```

---

### Step 4: Verify Staging Deployment

```bash
# Check pod status
kubectl get pods -n platform

# Expected output:
# NAME                                  READY   STATUS    RESTARTS   AGE
# metadata-registry-5d7c8f9b4-abcde     1/1     Running   0          5m
# metadata-registry-5d7c8f9b4-fghij     1/1     Running   0          5m
# metadata-registry-5d7c8f9b4-klmno     1/1     Running   0          5m
# metadata-worker-6f8d9a0c5-pqrst       1/1     Running   0          5m
# metadata-worker-6f8d9a0c5-uvwxy       1/1     Running   0          5m

# Check service health
kubectl get svc -n platform

# Check rollout status
kubectl argo rollouts status metadata-registry-rollout -n platform

# View logs
kubectl logs -n platform deployment/metadata-registry --tail=100

# Check metrics
kubectl port-forward -n platform svc/metadata-registry 5001:5001
curl http://localhost:5001/healthz
curl http://localhost:5001/metrics

# Test API
export STAGING_URL="https://metadata.staging.intellispec.io"
curl -H "Authorization: Bearer $TOKEN" $STAGING_URL/healthz
```

---

### Step 5: Deploy to Production

**⚠️ Production requires approval and follows strict processes**

#### Pre-Production Checklist

- [ ] All staging tests passing
- [ ] Security scans passed (Trivy)
- [ ] Load testing completed
- [ ] Rollback plan documented
- [ ] Change ticket created
- [ ] Team notified in Slack
- [ ] Database migrations reviewed
- [ ] Feature flags configured

#### Production Deployment

```bash
# Set production context
kubectl config use-context production

# Deploy using GitHub Actions (requires approval)
# Go to: https://github.com/<org>/<repo>/actions/workflows/rollout-promotion.yml
# Click "Run workflow"
# Environment: prod
# Image Tag: v1.0.0 (use semantic version tag)
# Wait for approval from SRE team

# Monitor deployment
kubectl argo rollouts get metadata-registry-rollout -n platform -w

# Check health
kubectl get pods -n platform
kubectl logs -n platform deployment/metadata-registry --tail=100

# Verify production endpoints
curl https://metadata.prod.intellispec.io/healthz
```

#### Rollback (if needed)

```bash
# Immediate rollback to previous version
kubectl argo rollouts undo metadata-registry-rollout -n platform

# Or rollback to specific revision
kubectl argo rollouts undo metadata-registry-rollout -n platform --to-revision=3

# Verify rollback
kubectl argo rollouts status metadata-registry-rollout -n platform
```

---

### Database Migrations

**Automatic** migrations run on service startup when `METADATA_REPOSITORY_DRIVER=postgres`.

#### Staging Migration

```bash
# Migrations run automatically on pod startup
# Check migration logs
kubectl logs -n platform deployment/metadata-registry | grep migration

# Manual migration (if needed)
kubectl exec -it -n platform deployment/metadata-registry -- \
  pnpm db:migrate
```

#### Production Migration

```bash
# Review migration SQL
cat apps/metadata-registry-service/migrations/001_init.sql

# Dry-run migration
kubectl exec -it -n platform deployment/metadata-registry -- \
  pnpm db:migrate --dry-run

# Apply migration (runs automatically on deploy)
# Or manually:
kubectl exec -it -n platform deployment/metadata-registry -- \
  pnpm db:migrate
```

---

### Monitoring Deployments

#### View Argo Rollout Dashboard

```bash
# Port forward to Argo Rollouts dashboard
kubectl port-forward -n argo-rollouts svc/argo-rollouts-dashboard 3100:3100

# Open browser
open http://localhost:3100
```

#### Check Metrics

```bash
# Prometheus queries
kubectl port-forward -n observability svc/prometheus 9090:9090

# Grafana dashboards
kubectl port-forward -n observability svc/grafana 3000:3000

# Open browser
open http://localhost:3000
```

#### View Logs

```bash
# All metadata-registry pods
kubectl logs -n platform -l app=metadata-registry --tail=100 -f

# Specific pod
kubectl logs -n platform metadata-registry-abc123 -f

# Previous container (if crashed)
kubectl logs -n platform metadata-registry-abc123 --previous
```

---

### Secrets Management

Secrets are managed via **Kubernetes Secrets** or **HashiCorp Vault**.

#### Create Secrets (One-Time)

```bash
# PostgreSQL credentials
kubectl create secret generic metadata-database \
  -n platform \
  --from-literal=DATABASE_URL="postgresql://user:pass@host:5432/db"

# Temporal credentials
kubectl create secret generic temporal-credentials \
  -n platform \
  --from-literal=TEMPORAL_ADDRESS="temporal.prod:7233" \
  --from-literal=TEMPORAL_NAMESPACE="production"

# Kafka credentials
kubectl create secret generic kafka-credentials \
  -n platform \
  --from-literal=KAFKA_BROKERS="kafka.prod:9092"
```

#### Using External Secrets Operator

```yaml
# infra/terraform/modules/externalsecrets/
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: metadata-database
  namespace: platform
spec:
  secretStoreRef:
    name: vault-backend
    kind: ClusterSecretStore
  target:
    name: metadata-database
  data:
    - secretKey: DATABASE_URL
      remoteRef:
        key: secret/data/prod/metadata-registry
        property: database_url
```

---

### CI/CD Pipeline Summary

#### Workflow Triggers

| Event                   | Workflow                | Result                                    |
| ----------------------- | ----------------------- | ----------------------------------------- |
| Push to `main`          | `build-images.yml`      | Build & push images with `main-<sha>` tag |
| Create Release `v1.0.0` | `build-images.yml`      | Build & push images with `v1.0.0` tag     |
| Manual Workflow         | `rollout-promotion.yml` | Deploy to staging/prod with Argo Rollouts |

#### Image Tags

- **Development**: `main-abc1234` (commit SHA)
- **Staging**: `main-abc1234` or `v1.0.0-rc1`
- **Production**: `v1.0.0` (semantic version)

#### Promotion Path

```
1. Developer pushes to main branch
2. GitHub Actions builds images → ghcr.io
3. Security scans (Trivy) run
4. Manual trigger: Deploy to staging
5. Argo Rollout: Canary deployment (10% → 100%)
6. Manual verification in staging
7. Manual trigger: Deploy to production
8. Argo Rollout: Canary deployment with approval
9. Production monitoring
```

---

### Terraform State Management

```bash
# Staging state
cd infra/terraform/environments/staging
terraform state list
terraform state show module.metadata_registry_app

# Production state
cd infra/terraform/environments/prod
terraform state list

# Remote state (S3 backend)
# Configured in backend.tf
```

---

### Disaster Recovery

#### Backup

```bash
# Database backup (automated)
# Managed by CloudSQL or RDS automated backups

# Manual backup
kubectl exec -n data postgresql-0 -- pg_dump -U intellispec intellispec > backup.sql

# Backup Kubernetes resources
kubectl get all -n platform -o yaml > platform-backup.yaml
```

#### Restore

```bash
# Restore database
kubectl exec -i -n data postgresql-0 -- psql -U intellispec intellispec < backup.sql

# Restore Kubernetes resources
kubectl apply -f platform-backup.yaml
```

---

### Troubleshooting Deployments

#### Image Pull Errors

```bash
# Check image pull secrets
kubectl get secrets -n platform | grep regcred

# Create image pull secret
kubectl create secret docker-registry regcred \
  -n platform \
  --docker-server=ghcr.io \
  --docker-username=<github-username> \
  --docker-password=<github-token>
```

#### Pod Crashes

```bash
# Describe pod
kubectl describe pod -n platform metadata-registry-abc123

# Check events
kubectl get events -n platform --sort-by='.lastTimestamp'

# Check resource limits
kubectl top pods -n platform
```

#### Rollout Stuck

```bash
# Check rollout status
kubectl argo rollouts status metadata-registry-rollout -n platform

# Abort rollout
kubectl argo rollouts abort metadata-registry-rollout -n platform

# Restart rollout
kubectl argo rollouts restart metadata-registry-rollout -n platform
```

---

### Best Practices

1. **Always use semantic versioning** for production (`v1.2.3`)
2. **Test in staging first** - never deploy directly to production
3. **Monitor during rollout** - watch metrics and logs
4. **Use feature flags** for risky changes
5. **Document rollback steps** before deploying
6. **Keep Terraform state in remote backend** (S3/GCS)
7. **Rotate secrets regularly** (every 90 days)
8. **Run security scans** before every deployment
9. **Test database migrations** in staging first
10. **Notify team** before production deployments

---

## Next Steps

1. ✅ **Platform Running** ← YOU ARE HERE
2. Run `pnpm install` to install dependencies
3. Start developing: `pnpm run dev:metadata`
4. Access Temporal UI: http://localhost:8233
5. View Grafana dashboards: http://localhost:3001
6. Check Keycloak realms: http://localhost:8080
7. **Deploy to staging**: Follow deployment guide above
8. **Monitor deployments**: Use Argo Rollouts dashboard

---

## Support

- **Documentation**: `docs/` directory
- **Architecture**: `docs/architecture/`
- **ADRs**: `docs/architecture/adr/`
- **PLANS**: `PLANS.md`
- **Terraform README**: `infra/terraform/README.md`
- **Helm Charts**: `infra/charts/README.md`

---

**Status**: Platform ready for development and production deployment ✅
