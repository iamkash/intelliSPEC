# IntelliSPEC Agentic-AI Platform Executive Plan

## Table of Contents
1. [Architecture Diagram](#1-architecture-diagram)
2. [Service Catalog with SLOs & Isolation](#2-service-catalog-with-slos--isolation)
3. [Technology Choices Table](#3-technology-choices-table)
4. [Multitenant Data Model (DDL + RLS + Policy Code)](#4-multitenant-data-model-ddl--rls--policy-code)
5. [Security Control Matrix (SOC 2 + FedRAMP)](#5-security-control-matrix-soc-2--fedramp)
6. [End-to-End RAG + Agent Flow](#6-end-to-end-rag--agent-flow)
7. [Inspections MVP Focus Areas](#7-inspections-mvp-focus-areas)
8. [OpenAPI + AsyncAPI Examples](#8-openapi--asyncapi-examples)
9. [DevEx Plan (Repo Layout, CI/CD, Local Containers)](#9-devex-plan-repo-layout-cicd-local-containers)
10. [Operability (Dashboards, Synthetic Checks, Chaos, FinOps)](#10-operability-dashboards-synthetic-checks-chaos-finops)
11. [Risk Register (Top 10)](#11-risk-register-top-10)
12. [Cross-Cutting Packs (A-I)](#12-cross-cutting-packs-ai)
13. [Progress Summary](#13-progress-summary)
14. [Design Decisions](#14-design-decisions)
15. [Production Launch Expansion (Optional)](#15-production-launch-expansion-optional)

---

## 1. Architecture Diagram

**Layers & Components**

| Layer | Components |
|---|---|
| Clients | Web MFEs (React + Module Federation), Mobile App (React Native + WatermelonDB), Partner / OEM Portals |
| Edge | Edge Sync Service (Temporal Workers + CRDT), On-device Models (Whisper.cpp, YOLO) |
| Gateway & Control Plane | API Gateway (Envoy + mTLS), Tenant Core (Provisioning, Licensing, Billing), Template Pack Registry, Identity (Keycloak + Device Posture) |
| Domain Microservices | Inspections, NDT, Mechanical Integrity, Turnaround Planning, Turnaround Execution, Safety & Permits, Compliance Hub, Asset & Inventory Tracking |
| Agentic & Analytics | RAG Orchestrator, GPT-5 Frontier Model, AI Summaries & Translation, Simulation & Scenario Engine, Analytics Platform (ClickHouse, Grafana) |
| Data Plane | Postgres + pgvector + RLS, MinIO / Object Storage, ClickHouse, OpenSearch, Metadata Store (Mongo), Neo4j Asset Graph, Redis Cache |
| Operations | OpenTelemetry Collectors, Prometheus / Loki, OpenCost, CI/CD (GitHub Actions) |

**Primary Flows**

| From | To | Notes |
|---|---|---|
| Clients | API Gateway | Web and partner portals connect directly; mobile clients sync via Edge Sync when offline. |
| Edge Sync | API Gateway | Temporal workers reconcile CRDT state and enforce device posture before handing off. |
| API Gateway | Tenant Core | Handles provisioning, licensing, billing, and forwards cost data into OpenCost. |
| API Gateway | Domain Microservices | Routes tenant-scoped traffic with rate limiting and policy enforcement. |
| Tenant Core | Template Pack Registry / Identity | Supplies onboarding templates and identity context for downstream services. |
| Domain Microservices | RAG Orchestrator & Analytics | Domain data fuels agent reasoning and analytics workloads. |
| Domain Microservices | Data Plane | Persist business state, media, and vector embeddings per tenant. |
| RAG Orchestrator | GPT-5 & Data Plane | Retrieves context, executes guardrailed prompts, and stores outputs with lineage. |
| Edge Sync | Data Plane | Writes media and sync deltas directly to tenant buckets and tables. |
| Operations Stack | All Services | Collects telemetry, cost metrics, and CI/CD events for observability and compliance. |

- GPT-5 is invoked only through the RAG orchestrator, which enforces policy guardrails and tenant-scoped context windows.
- Template pack registry and modular licensing services support multi-vertical onboarding for plant owners, contractors, and OEM partners.
- All services emit OpenTelemetry traces/metrics/logs collected into Prometheus, Loki, and ClickHouse; FinOps metrics flow into OpenCost and Grafana dashboards.

> Additional visual diagrams are available in `docs/diagrams/`:
> - `overall-architecture.mmd`
> - `tenant-onboarding.mmd`
> - `agentic-inspection-flow.mmd`

---

## 2. Service Catalog with SLOs & Isolation
Service | Responsibilities | SLO (Availability unless noted) | Isolation Model
---|---|---|---
`gateway-api` | Envoy TLS termination, routing, quota enforcement, WAF rules | 99.99%, p95 <120 ms | Regional ingress clusters, tenant headers validated, rate limit per tenant/plan
`tenant-core` | Tenant onboarding, provisioning, modular licensing & billing, feature flags | 99.9% | Postgres schema per tenant with template-pack cloning, automated onboarding workflows, optional dedicated deployment via Terraform module
`identity` | Keycloak realms, offline token cache, device attest | 99.95% | HA Keycloak per region, realm metadata per tenant, Vault-backed secrets
`asset-graph` | Neo4j asset modeling, digital twin references | 99.5%, p95 read <400 ms | Tenant root node isolation, stored procedures check tenant
`inspection-agent` | Agentic workflow orchestration, tool invocation | 99% execution success, <5 min completion | Temporal namespaces per tenant, isolated task queues
`media-ingest` | Video/image ingest, manifests, signed digests | 99.9%, ingest ack <2 s | MinIO bucket per tenant, retention policies per plan
`rag-orchestrator` | Ingestion, enrichment, retrieval, guardrails | 99.5% | pgvector schema per tenant, optional dedicated Qdrant cluster per premium tenant
`analytics-platform` | Feature store, dashboards, predictive models | 99% | ClickHouse partitions per tenant, resource quotas at namespace level
`finops-cost` | Cost aggregation, budget alerts, anomaly detection | 99.5% | ClickHouse tenant partitions, alert topics per tenant
`safety-compliance` | Evidence collection, policy automation, e-sign | 99.5% | WORM storage per tenant, signed manifests
`interop-hub` | OPC UA/ISA adapters, ETL | 99% | Kafka topics per tenant/protocol, policy-enforced connectors
`ops-observability` | SLO evaluation, synthetic runs, chaos controls | 99.99% pipeline continuity | Dedicated monitoring cluster, multi-tenant filtering

---

## 3. Technology Choices Table
Capability | Highly Valued Choice | Rationale
---|---|---
API layer | Fastify + TypeScript (primary) with targeted Go services | Shared language with frontend accelerates delivery; worker threads handle throughput while Go remains available for compute-heavy components like `media-ingest` and `interop-hub`.
Messaging | Hybrid NATS JetStream + Apache Kafka | NATS covers low-latency edge sync and offline deltas; Kafka anchors durable ingest and interoperability streams, ensuring the right tool for each workload.
Workflow | Temporal OSS | Strong TypeScript SDK support and reliable execution semantics simplify long-running workflows on Kubernetes-backed Postgres persistence.
Search | OpenSearch | Scales with federated analytics needs, integrates smoothly with observability stack, and supports multi-tenant isolation patterns.
Vector | Postgres pgvector with optional Qdrant extension | Keeps governance centralized in SQL with RLS; Qdrant remains an opt-in accelerator for high-dimensional tenants without complicating the baseline.
Media storage | MinIO Gateway (S3-compatible) | Lightweight OSS footprint with lifecycle policies for governance; scales to dedicated deployments when throughput demands grow.
Observability | OpenTelemetry → Prometheus/Loki/Grafana + ClickHouse | OSS-first telemetry ensures deep visibility, cost tagging, and flexible retention without commercial lock-in.
Agent reasoning model | GPT-5 via MCP connector (guardrailed) | Frontier capability provides high-quality reasoning while MCP enforcement protects tenant context; distilled OSS models remain available as fallbacks.
IaC/GitOps | OpenTofu (Terraform) + Argo CD | Aligns with GitOps practices, reusable modules, and policy enforcement across environments while staying open source.

---

## 4. Multitenant Data Model (DDL + RLS + Policy Code)
Postgres schema excerpt (`core`, `asset`, `inspect` schemas):

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE core.tenants (
    tenant_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    plan TEXT NOT NULL,
    region TEXT NOT NULL,
    dedicated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE core.users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES core.tenants(tenant_id),
    email CITEXT NOT NULL,
    display_name TEXT,
    locale TEXT DEFAULT 'en-US',
    attributes JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(tenant_id, email)
);

CREATE TABLE core.roles (
    role_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES core.tenants(tenant_id),
    name TEXT NOT NULL,
    description TEXT,
    metadata JSONB,
    UNIQUE(tenant_id, name)
);

CREATE TABLE core.user_roles (
    tenant_id UUID NOT NULL,
    user_id UUID NOT NULL REFERENCES core.users(user_id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES core.roles(role_id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY(tenant_id, user_id, role_id)
);

CREATE TABLE asset.assets (
    asset_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES core.tenants(tenant_id),
    asset_tag TEXT NOT NULL,
    model_id UUID,
    status TEXT NOT NULL,
    properties JSONB,
    geo geometry(Point, 4326),
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(tenant_id, asset_tag)
);

CREATE TABLE inspect.inspections (
    inspection_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES core.tenants(tenant_id),
    asset_id UUID NOT NULL REFERENCES asset.assets(asset_id),
    scheduled_for TIMESTAMPTZ,
    state TEXT NOT NULL DEFAULT 'scheduled',
    checklist JSONB,
    agent_plan JSONB,
    created_by UUID NOT NULL REFERENCES core.users(user_id),
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE inspect.template_packs (
    template_pack_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES core.tenants(tenant_id),
    vertical TEXT NOT NULL,
    version TEXT NOT NULL,
    metadata JSONB NOT NULL,
    is_global BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(tenant_id, vertical, version)
);

CREATE TABLE inspect.templates (
    template_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_pack_id UUID NOT NULL REFERENCES inspect.template_packs(template_pack_id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    locale TEXT NOT NULL DEFAULT 'en-US',
    spec JSONB NOT NULL,
    regulation_refs TEXT[],
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE inspect.template_assignments (
    assignment_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES core.tenants(tenant_id),
    template_id UUID NOT NULL REFERENCES inspect.templates(template_id),
    asset_category TEXT,
    asset_id UUID REFERENCES asset.assets(asset_id),
    schedule JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE inspect.inspection_media (
    media_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES core.tenants(tenant_id),
    inspection_id UUID NOT NULL REFERENCES inspect.inspections(inspection_id),
    type TEXT CHECK (type IN ('image','video','audio','point_cloud')),
    uri TEXT NOT NULL,
    signed_digest TEXT NOT NULL,
    capture_metadata JSONB,
    embeddings vector(1536),
    created_at TIMESTAMPTZ DEFAULT now()
);
```

RLS enforcement:

```sql
ALTER TABLE core.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspect.inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspect.inspection_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_users ON core.users
    USING (tenant_id = current_setting('app.tenant_id')::uuid);

CREATE POLICY tenant_isolation_assets ON asset.assets
    USING (tenant_id = current_setting('app.tenant_id')::uuid);

CREATE POLICY tenant_isolation_inspections ON inspect.inspections
    USING (tenant_id = current_setting('app.tenant_id')::uuid);

ALTER TABLE inspect.template_packs ENABLE ROW LEVEL SECURITY;
CREATE POLICY template_pack_tenant_scope ON inspect.template_packs
    USING (tenant_id IS NULL OR tenant_id = current_setting('app.tenant_id')::uuid);

ALTER TABLE inspect.templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY template_tenant_scope ON inspect.templates
    USING (
        EXISTS (
            SELECT 1 FROM inspect.template_packs p
            WHERE p.template_pack_id = template_pack_id
              AND (p.tenant_id IS NULL OR p.tenant_id = current_setting('app.tenant_id')::uuid)
        )
    );

ALTER TABLE inspect.template_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY template_assignment_tenant_scope ON inspect.template_assignments
    USING (tenant_id = current_setting('app.tenant_id')::uuid);

CREATE POLICY tenant_isolation_media ON inspect.inspection_media
    USING (tenant_id = current_setting('app.tenant_id')::uuid);

CREATE FUNCTION core.set_tenant(p_tenant UUID) RETURNS void AS $$
BEGIN
  PERFORM set_config('app.tenant_id', p_tenant::text, true);
END; $$ LANGUAGE plpgsql;
```

- Template provisioning: global `inspect.template_packs` act as curated vertical/regulatory libraries (tenant_id NULL). Tenants subscribe to packs during provisioning, cloning localized `inspect.templates` that they can version while still inheriting updates.
- Tenant overrides: RLS allows tenants to create private template versions; workflow tooling captures diffs to base packs, enabling safe updates and audits.
- MongoDB (optional) stores additional workflow metadata (`tenant_id`, `module`, `form_schema`); TTL indexes enforce retention by plan.
- ClickHouse uses `tenant_id` partitions with materialized views for cost dashboards.
- Neo4j graph isolates tenants via root node labeling; APOC triggers validate tenant scope.

OpenFGA model (`authorization/model.fga.json`):

```json
{
  "type_definitions": [
    { "type": "tenant", "relations": { "member": { "this": {} } } },
    { "type": "role", "relations": { "assigned": { "this": {} } } },
    {
      "type": "asset",
      "relations": {
        "viewer": {
          "union": [
            { "this": {} },
            {
              "tuple_to_userset": {
                "tupleset": { "object": "asset", "relation": "tenant" },
                "computedUserset": { "relation": "member" }
              }
            }
          ]
        }
      }
    },
    { "type": "user", "relations": { "member": { "this": {} } } }
  ]
}
```

Cedar ABAC policy enforcing device posture:

```cedar
entity Device in DeviceType {
  attributes { jailbroken: Bool, postureScore: Int }
}

policy allow_view_asset if
  context.tenant_id == resource.tenant_id &&
  principal.roles.contains("inspector") &&
  !context.device.jailbroken &&
  context.device.postureScore >= 80;
```

---

## 5. Security Control Matrix (SOC 2 + FedRAMP)
Control | SOC 2 Mapping | FedRAMP Moderate (NIST 800-53) | Implementation Highlights
---|---|---|---
Identity & Access | CC6.1 | AC-2, AC-6 | Keycloak realms per tenant, SCIM provisioning, OpenFGA checks; offline cache w/ device attest
Least Privilege | CC6.2 | AC-2(7), AC-6(1) | Cedar policies evaluate device posture + user attributes; Temporal workflows enforce approvals
Audit Logging | CC7.2 | AU-2, AU-6 | Loki immutable log streams, signed manifests, audit replay service in ClickHouse
Config Management | CC8.1 | CM-2, CM-6 | OpenTofu modules, Argo CD drift detection, SLSA attestations with Cosign
Change Management | CC8.2 | CM-3 | GitHub PR templates, automated security scans, mandatory reviews with e-sign steps
Data Protection | CC6.6 | SC-13, SC-28 | MinIO SSE, Vault envelope keys, field-level encryption for PII, column masking policies
Incident Response | CC7.4 | IR-4 | PagerDuty runbooks, Temporal incident workflows, chaos game days, tabletop simulations
Availability | CC5.2 | CP-2, CP-10 | Multi-region active-active, RPO <=15 min, RTO <=1 h, cross-region backups verified monthly
Risk Management | CC1.2 | RA-3 | Risk register lifecycle, quarterly updates, FinOps anomaly detection alerts
Vendor Management | CC1.3 | SA-9 | Continuous SCA (Grype, Trivy), SBOMs via Syft, license compliance gates, vendor due diligence records

---

## 6. End-to-End RAG + Agent Flow
1. **Offline capture:** Mobile app records video/images, speech notes processed locally via Whisper.cpp; YOLO/RT-DETR tags anomalies. CRDT log stores actions.
2. **Sync trigger:** On connectivity, delta sync via NATS JetStream; payload encrypted and signed using tenant keys.
3. **Temporal ingestion workflow:** Normalizes payload, performs OCR, generates embeddings (Instructor-xl), stores in pgvector, attaches metadata.
4. **Enrichment:** Annotates with asset context, compliance tags, and pushes to OpenSearch (text) + ClickHouse (analytics).
5. **Retrieval:** Agent orchestrator runs hybrid search, pulls tool adapters via MCP (vector search, work order, inventory, digital twin). GPT-5 acts as the primary reasoning model, consuming tenant-scoped context windows while respecting guardrail policies; distilled OSS models provide cost-sensitive fallbacks.
6. **Guardrails:** Rego policy ensures allowable tools; responses carry citations and risk scoring. High-risk actions require human approval queue.
7. **Decision + action:** Approved outputs create/update work orders, send notifications, update analytics dashboards.
8. **Observability:** Each stage emits OTel spans, cost tags, model metrics; alerts for latency/drift.

ASCII pipeline:
```
[Edge Capture] -> [NATS Sync] -> [Temporal Ingest WF]
                                   |
                                   v
                     [Enrichment + Validation Activities]
                                   |
                                   +-> [pgvector / OpenSearch]
                                   +-> [ClickHouse metrics]
                                   +-> [Evidence Locker (MinIO)]
                                   |
                                   v
                        [RAG Orchestrator Agents]
                                   |
               +---------Human Approval (Temporal)----------+
               |                                             v
        [Work Mgmt Tools] <--- Policy Guardrails ---> [Tenant Apps]
```

Temporal workflow (`workflows/inspection_ingest.ts`):

```ts
import { proxyActivities, defineSignal, setHandler } from '@temporalio/workflow';
import type { IngestActivities } from './activities';

const { normalizePayload, enrichArtifacts, indexDocuments, notifyHuman } =
  proxyActivities<IngestActivities>({ startToCloseTimeout: '5 minutes' });

const approvalSignal = defineSignal<'approved' | 'rejected'>('approval');

export async function inspectionIngestWorkflow(payload: Buffer) {
  const normalized = await normalizePayload(payload);
  const enriched = await enrichArtifacts(normalized);
  await indexDocuments(enriched);
  const decision = await Promise.race([
    new Promise<'approved' | 'rejected'>(resolve => setHandler(approvalSignal, resolve)),
    notifyHuman(enriched)
  ]);
  if (decision === 'approved') {
    await temporalClient.workflow.execute('createWorkOrder', {
      taskQueue: `tenant-${enriched.tenantId}`,
      args: [enriched.workOrderPayload]
    });
  }
}
```

MCP server skeletons:

`tools/vector-search/index.ts`:

```ts
import { createServer } from '@modelcontext/server';
import { pool } from '../shared/postgres';

createServer({
  name: 'vector-search',
  description: 'Tenant-scoped semantic retrieval',
  async execute({ query, tenantId }) {
    const { rows } = await pool.query(
      'SELECT source_id, content, metadata FROM embeddings.search($1,$2)',
      [tenantId, query]
    );
    return rows.map(row => ({
      id: row.source_id,
      text: row.content,
      metadata: row.metadata
    }));
  }
});
```

`tools/work-order/index.ts`:

```ts
import { createServer } from '@modelcontext/server';
import { authorize } from '../shared/authorization';
import { temporalClient } from '../shared/temporal';

createServer({
  name: 'work-order',
  description: 'Create and update work orders with guardrails',
  async execute({ tenantId, data }) {
    await authorize('work_order:create', tenantId, data.assetId);
    return temporalClient.workflow.execute('createWorkOrder', {
      taskQueue: `tenant-${tenantId}`,
      args: [data]
    });
  }
});
```

Ingestion worker sample (`workers/ocr_embed.py`):

```python
import pytesseract
from PIL import Image
from sentence_transformers import SentenceTransformer
import psycopg

model = SentenceTransformer("intfloat/e5-large")
conn = psycopg.connect(conninfo="dbname=app host=pg user=ingest")

def process_media(tenant_id, media_path, metadata):
    text = pytesseract.image_to_string(Image.open(media_path))
    embedding = model.encode(text).tolist()
    with conn.cursor() as cur:
        cur.execute(
            "SELECT inspect.upsert_media_embedding(%s,%s,%s,%s)",
            (tenant_id, metadata["media_id"], text, embedding)
        )
    return {"text": text, "embedding": embedding}
```

---

## 7. Inspections MVP Focus Areas
- **Foundations** — Stand up core infrastructure (K8s, Postgres, MinIO, NATS, Temporal), implement auth and tenant provisioning, and lay down React/React Native shells with offline cache. Key outcomes include a GitOps repo, SSO integration, offline login cache, initial RLS tables, and a CI pipeline with security scanners.
- **Product Slice** — Deliver inspection capture on mobile, multimodal ingest, OCR plus embeddings, and a baseline RAG assistant. Outputs cover the media ingest service, Whisper.cpp integration, CRDT sync, pgvector search, Grafana dashboards MVP, and OpenTelemetry-driven metrics surfaced in OpenCost.
- **Validation & Scale** — Add analytics dashboards, prescriptive recommendations, FinOps alerts, compliance evidence automation, and synthetic monitoring. Deliverables extend to a ClickHouse analytics slice, predictive model baseline, human-in-the-loop queue, SOC2/FedRAMP control mappings, and chaos test execution.

Each focus area concludes with security review, performance test, and governance checks to support go/no-go for subsequent work.

---

## 8. OpenAPI + AsyncAPI Examples
OpenAPI (`api/inspections.yaml`):

```yaml
openapi: 3.1.0
info:
  title: IntelliSPEC Inspections API
  version: 1.0.0
paths:
  /tenants/{tenantId}/inspections:
    post:
      summary: Schedule or capture an inspection
      security:
        - oauth2: [inspections.write]
      parameters:
        - in: path
          name: tenantId
          required: true
          schema: { type: string, format: uuid }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/NewInspection'
      responses:
        '202':
          description: Accepted
          headers:
            X-Temporal-Workflow:
              schema: { type: string }
components:
  schemas:
    NewInspection:
      type: object
      required: [assetId, checklistTemplate]
      properties:
        assetId: { type: string, format: uuid }
        checklistTemplate: { type: string }
        attachments:
          type: array
          items:
            type: object
            properties:
              type: { enum: [image, video, audio, point_cloud] }
              uri: { type: string, format: uri }
```

AsyncAPI (`asyncapi/inspection-media.yaml`):

```yaml
asyncapi: '2.6.0'
info:
  title: Inspection Media Events
  version: 1.0.0
channels:
  inspection.media.ingested.v1:
    subscribe:
      summary: Media ready for processing
      message:
        name: InspectionMediaIngested
        payload:
          type: object
          properties:
            tenantId: { type: string, format: uuid }
            mediaId: { type: string, format: uuid }
            inspectionId: { type: string, format: uuid }
            checksum: { type: string }
            metadata: { type: object, additionalProperties: true }
servers:
  prod-nats:
    protocol: nats
    url: nats://stream.intellispec.internal:4222
    security:
      - mTLS: []
```

---

## 9. DevEx Plan (Repo Layout, CI/CD, Local Containers)
Repository layout:

```
/
+-- apps/
|   +-- web/ (React, Module Federation)
|   +-- mobile/ (React Native, offline sync)
+-- services/
|   +-- gateway-api/
|   +-- tenant-core/
|   +-- rag-orchestrator/
|   +-- media-ingest/
|   +-- analytics-platform/
+-- workflows/ (Temporal definitions)
+-- tools/ (MCP servers, CLI)
+-- infra/
|   +-- envs/prod/main.tf
|   +-- modules/kubernetes-cluster/
|   +-- argo-apps/
+-- datasets/ (AI evaluation goldens)
+-- .github/workflows/
+-- docs/ (architecture, compliance)
+-- scripts/ (dev containers, migrations)
```

Local development:
- Dev containers launched via `docker compose up dev` bringing Postgres, MinIO, NATS, Temporal, ClickHouse, OpenSearch, Keycloak.
- `pnpm` workspaces unify TypeScript packages; `poetry` used for Python workers.
- `make dev` seeds tenants, runs migrations, opens Storybook for metadata-driven components.
- Optional GPU profile spins up Whisper.cpp workers via `docker compose --profile gpu`.

CI/CD (GitHub Actions `ci-main.yaml`):

```yaml
name: ci-main
on:
  push:
    branches: [main]
  pull_request:
jobs:
  lint-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint && pnpm test
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: syft packages dir:. -o json > sbom.json
      - run: grype sbom:sbom.json --fail-on high
      - run: trivy fs --exit-code 1 --severity HIGH,CRITICAL .
  ai-eval:
    needs: lint-test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pnpm run ai:eval --golden ./datasets/inspection-gold.json
  deploy:
    needs: [lint-test, security, ai-eval]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - uses: azure/setup-kubectl@v3
      - run: argocd app sync intellispec-platform --grpc-web
```

Terraform (OpenTofu) `infra/modules/kubernetes-cluster/main.tf`:

```hcl
locals {
  tenant_labels = { "app/tenant" = var.tenant_slug }
}

resource "kubernetes_namespace" "tenant" {
  metadata {
    name = "tenant-${var.tenant_slug}"
    labels = merge(local.tenant_labels, {
      "cost-center" = var.cost_center
    })
  }
}

resource "helm_release" "temporal" {
  name       = "temporal"
  namespace  = kubernetes_namespace.tenant.metadata[0].name
  repository = "https://charts.temporal.io"
  chart      = "temporal"
  version    = "0.38.0"
  values = [
    yamlencode({
      server = {
        config = {
          persistence = { defaultStore = "postgres" }
        }
      }
    })
  ]
}
```

Argo CD application (`infra/argo-apps/rag-orchestrator.yaml`):

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: rag-orchestrator
spec:
  destination:
    namespace: platform-core
    server: https://kubernetes.default.svc
  source:
    repoURL: https://github.com/intellispec/platform-config.git
    path: services/rag-orchestrator/helm
    targetRevision: main
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
```

---

## 10. Operability (Dashboards, Synthetic Checks, Chaos, FinOps)
- **SLO dashboards:** Grafana boards per service with availability, p95 latency, error budget burn-down; tenant overlays using ClickHouse views.
- **Synthetic checks:** k6 and Playwright scripts for offline-to-online sync, WebRTC session setup, AI inference latency; executed hourly via GitHub Actions + Argo Workflows.
- **Chaos testing:** LitmusChaos (pod kill, network loss, disk pressure) in staging; results logged to ClickHouse and surfaced via Grafana.
- **Disaster recovery:** Quarterly failover exercises using Velero; automated data integrity validation; DR runbooks in docs.
- **OpenCost dashboards:** Cost per namespace/tenant, GPU utilization, budget alerts routed to Slack/Teams; integrates with FinOps policy pack.
- **Redaction pipeline:** PII scanning (open-source `piiscan`) sanitizes logs before Loki ingestion; evidence stored for compliance.

---

## 11. Risk Register (Top 10)
Risk | Impact | Likelihood | Mitigation
---|---|---|---
High GPU spend for on-device models | High | Medium | Quantized models (Whisper.cpp q5), autoscale GPU node pools, OpenCost monitoring, burstable quotas
Offline conflict storms (CRDT) | Medium | Medium | Hybrid CRDT + intent logs, conflict simulation suite in offline test matrix, user guidance
Regulatory drift across regions | High | Medium | Config-driven policy packs, automated FedRAMP/SOC2 checks, regional DPO assignment
Model drift causing unsafe recommendations | High | Medium | AI eval pack with golden datasets, drift monitoring, human approval queue with audit trail
Temporal cluster overload | Medium | Low | Shard namespaces, autoscale workers, SLO alerts on queue latency
Third-party OSS vulnerabilities | High | Medium | Continuous SCA (Grype/Trivy), Dependabot gating, SBOM attestation, security advisory watch
Data residency violations | High | Low | Region-aware routing, object locking, residency tests in CI, encryption keys per region
Edge device compromise | High | Medium | Device attestation, jailbreak detection, remote wipe capability, Cedar policies requiring posture score
Interop adapters instability | Medium | Medium | Contract tests, conformance harness, fallback queue, version pinning strategy
Platform complexity taxing teams | Medium | Medium | Modular architecture, platform enablement squad, documented playbooks, tech radar reviews

---

## 12. Cross-Cutting Packs (A-I)
**A. Interop Conformance**  
- Automated OPC UA/ISA-95 contract tests via `interop-hub`.  
- Simulated asset harness; compliance reports stored in ClickHouse.  
- ISO 14224 taxonomy mapping using metadata service.

**B. AI Eval & Safety**  
- Golden dataset per module; nightly regression using `pnpm run ai:eval`.  
- Bias, toxicity, hallucination red teaming specifically targeting GPT-5 prompts/responses; signed model artifacts (Cosign); model cards in `docs/ai/`.  
- Automated guardrail probes to ensure GPT-5 stays within tenant-limited MCP context and cites canonical evidence.

**C. Cost & Quota**  
- Quotas for API calls, storage, vector dims, GPU hours enforced at gateway + Kubernetes LimitRanges.  
- Budget alerts from OpenCost/ClickHouse anomalies; tenant dashboards.  
- Monthly FinOps review exporting to CSV for finance.

**D. Offline Test Matrix**  
- Device OS coverage (iOS, Android, Windows rugged).  
- Scenarios: flight mode, low battery, clock skew, partial sync, conflicting edits.  
- CRDT merge strategy:

```ts
export function mergeCRDT(localLog, incomingLog) {
  const merged = new Map();
  [...localLog, ...incomingLog]
    .sort((a, b) => a.timestamp - b.timestamp || a.nodeId.localeCompare(b.nodeId))
    .forEach(entry => merged.set(entry.key, entry.value));
  return Array.from(merged.values());
}
```

**E. Device Posture**  
- Attestation via Android SafetyNet, Apple DeviceCheck, Windows attestation; fallback MDM integration.  
- Offline posture cache with 24h TTL; Cedar denies if stale.  
- Jailbreak/root detection libraries enforced at build time.

**F. Accessibility**  
- WCAG 2.2 AA checklist, Storybook accessibility snapshots, axe-core CI checks.  
- Metadata-driven layout supports RTL; speech-driven navigation using Whisper transcripts.

**G. e-Signature Flows**  
- CFR 21 Part 11 compliance: Keycloak step-up auth, cryptographic signing, Temporal approval workflow.  
- Dual approval for critical operations; immutable manifest stored in MinIO with digest.

**H. API Lifecycle**  
- Versioned routes (`/v{n}`); 12-month deprecation policy communicated via headers/events.  
- Plugin SDK (WASM) for tenant custom logic sandboxed with quotas.  
- Contract tests per version validated in CI.

**I. Dataset Retention**  
- Tiered retention: Hot (30 days), Warm (365 days), Cold (7 years configurable).  
- Automated DSR endpoints orchestrated via Temporal; evidence stored in compliance pack.  
- Data lineage via OpenLineage events persisted to Neo4j.

---

## 15. Production Launch Expansion (Optional)
If the programme elects to deliver inspections as a fully production-ready SaaS (skipping pilot-only MVP), extend the roadmap as follows:

### Additional Capabilities
- Active-active multi-region deployment with automated failover, blue/green releases, and regional data residency enforcement.
- Performance and scale hardening to support at least 5x projected tenant load, with per-tenant throttling and quota management.
- Commercial readiness features: modular licensing enforcement, billing/chargeback integrations, tenant self-service provisioning, and contract workflows.
- SOC 2 Type II and FedRAMP Moderate readiness evidence, continuous control monitoring, external penetration testing, and vendor risk management.
- 24/7 operations readiness: incident command runbooks, tiered support tooling (PagerDuty/ServiceNow), customer onboarding automation, and knowledge base.
- Production-grade integration adapters (SAP PM, Maximo, OPC UA, ISA-95) with monitoring and certification.
- Automated data governance at scale (retention, archival, DSR workflows, tenant export tooling).

### Operational Checkpoints
- Multi-region failover validated with documented RTO/RPO achievement.
- Load/chaos tests prove compliance with tenant SLAs and autoscaling policies.
- Compliance guardrails audited; penetration test findings closed; evidence packs complete.
- Support organisation onboarded with on-call rotations, runbooks, and customer success tooling.
- Billing/licensing workflows tested with finance/legal; tenant onboarding automation verified.
- Integration adapters certified with pilot tenants; observability dashboards in place for each.
- Data governance automation (retention, DSR, archival) tested across all tenant tiers.

> See `docs/plans/inspections-mvp-development-plan.md` for detailed workstream backlog underpinning this expansion.

---

## 13. Progress Summary
Deliverable | Status | Notes
---|---|---
Architecture Diagram | Completed | ASCII architecture + observability taps documented.
Service Catalog | Completed | SLOs and isolation details captured for core services.
Technology Choices | Completed | Option analysis with trade-offs recorded.
Multitenant Data Model | Completed | DDL, RLS, OpenFGA, Cedar examples provided.
Security Matrix | Completed | SOC 2 + FedRAMP mapping finalized.
RAG + Agent Flow | Completed | Workflow, MCP tools, worker snippet outlined.
Inspections MVP Plan | Completed | Focus areas and exit criteria documented.
OpenAPI + AsyncAPI | Completed | Example specs drafted.
DevEx Plan | Completed | Repo structure, CI/CD, IaC snippets defined.
Operability Plan | Completed | Dashboards, synthetics, chaos, FinOps plan captured.
Risk Register | Completed | Top risks + mitigations listed.
Cross-Cutting Packs | Completed | Packs A-I detailed with code samples.
Production Launch Expansion | Completed | Added optional roadmap and capability checklist for direct-to-production delivery.

---

## 14. Design Decisions
Decision | Rationale | Impact
---|---|---
Selected Fastify + TypeScript for API layer | Shared language with frontend, rapid prototyping, strong type safety | Aligns backend/frontend, reduces context switching; moderate Node scaling cost managed via quotas.
Adopted hybrid NATS + Kafka messaging | Distinct workloads require low-latency sync and durable ingest | Adds ops complexity but ensures edge performance + interoperability reliability.
Chose Temporal for workflows | Temporal offers TypeScript SDK, strong reliability semantics | Simplifies long-running workflows, integrates with existing TypeScript skillset.
Decided on pgvector as default vector store | Simplify governance, reuse Postgres RLS, reduce infra footprint | Minimizes new data planes; allows optional Qdrant for heavy tenants.
Enforced Cedar policies for device posture | Need ABAC with device attributes for security compliance | Strengthens edge security, supports FedRAMP/IEC requirements.
Structured inspections focus areas around phased delivery | Inspections deliver multimodal capture + analytics + FinOps | Provides tangible value fast, exercises core platform components.
Established OpenTelemetry-first observability | OSS-first, supports deep tenant usage & AI metrics | Enables real-time insight, links to governance tracking, supports AI safety.
Defined cross-cutting packs (A-I) | Ensure regulatory, interoperability, safety, accessibility coverage | Aligns stakeholders, provides reusable compliance artifacts.
