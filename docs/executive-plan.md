# IntelliSPEC Agentic-AI Platform Executive Plan

## Table of Contents
1. [Architecture Diagram](#1-architecture-diagram)
2. [Service Catalog with SLOs & Isolation](#2-service-catalog-with-slos--isolation)
3. [Technology Choices Table](#3-technology-choices-table)
4. [Multitenant Data Model (DDL + RLS + Policy Code)](#4-multitenant-data-model-ddl--rls--policy-code)
5. [Security Control Matrix (SOC 2 + FedRAMP)](#5-security-control-matrix-soc-2--fedramp)
6. [End-to-End RAG + Agent Flow](#6-end-to-end-rag--agent-flow)
7. [90-Day Vertical Slice Plan (Inspections MVP)](#7-90-day-vertical-slice-plan-inspections-mvp)
8. [OpenAPI + AsyncAPI Examples](#8-openapi--asyncapi-examples)
9. [DevEx Plan (Repo Layout, CI/CD, Local Containers)](#9-devex-plan-repo-layout-cicd-local-containers)
10. [Operability (Dashboards, Synthetic Checks, Chaos, FinOps)](#10-operability-dashboards-synthetic-checks-chaos-finops)
11. [Risk Register (Top 10)](#11-risk-register-top-10)
12. [Cross-Cutting Packs (A-I)](#12-cross-cutting-packs-ai)
13. [Progress Log](#13-progress-log)
14. [Design Log](#14-design-log)
15. [Production Launch Expansion (Optional)](#15-production-launch-expansion-optional)

---

## 1. Architecture Diagram
```mermaid
%% Overall architecture (see docs/diagrams/overall-architecture.mmd)
graph TD
  subgraph Clients
    Web[Web MFEs (React + Module Federation)]
    Mobile[Mobile App (React Native + WatermelonDB)]
    PartnerPortal[Partner / OEM Portals]
  end

  subgraph Edge
    EdgeSync[Edge Sync Service (Temporal Workers + CRDT)]
    CV[On-device Models (Whisper.cpp, YOLO)]
  end

  subgraph Platform["Gateway & Control Plane"]
    Gateway[API Gateway (Envoy + mTLS)]
    TenantCore[Tenant Core (Provisioning, Licensing, Billing)]
    TemplateSvc[Template Pack Registry]
    Identity[Identity (Keycloak + Device Posture)]
  end

  subgraph Domain["Domain Microservices"]
    Inspections[Inspections]
    NDT[NDT]
    Integrity[Mechanical Integrity]
    TurnPlan[Turnaround Planning]
    TurnExec[Turnaround Execution]
    Safety[Safety & Permits]
    Compliance[Compliance Hub]
    Assets[Asset & Inventory Tracking]
  end

  subgraph AI["Agentic & Analytics"]
    RAG[RAG Orchestrator]
    GPT5[(GPT-5 Frontier Model)]
    Summaries[AI Summaries & Translation]
    Simulation[Simulation & Scenario Engine]
    Analytics[Analytics Platform (ClickHouse, Grafana)]
  end

  subgraph Data["Data Plane"]
    Postgres[(Postgres + pgvector + RLS)]
    MinIO[(MinIO / Object Storage)]
    ClickHouse[(ClickHouse)]
    OpenSearch[(OpenSearch)]
    Mongo[(Metadata Store)]
    Neo4j[(Neo4j Asset Graph)]
    Redis[(Redis Cache)]
  end

  subgraph Operations["Observability, CI/CD & FinOps"]
    OTel[OpenTelemetry Collectors]
    Prom[Prometheus / Loki]
    OpenCost[OpenCost]
    CI[CI/CD (GitHub Actions)]
  end

  Web --> Gateway
  Mobile --> EdgeSync --> Gateway
  PartnerPortal --> Gateway

  Gateway --> TenantCore
  Gateway --> Domain

  TenantCore --> TemplateSvc
  TenantCore --> Identity
  TenantCore --> OpenCost

  TemplateSvc --> Domain
  Identity --> Domain

  Domain --> RAG
  Domain --> Analytics
  Domain --> Data
  Domain --> OpenCost
  Domain --> OTel

  RAG --> GPT5
  RAG --> Data
  Summaries --> Inspections
  Simulation --> Analytics

  EdgeSync --> Data
  CV --> EdgeSync

  Analytics --> Domain
  Analytics --> OpenCost

  OTel --> Prom
  CI --> Gateway
  CI --> Domain

  Postgres -.-> TenantCore
  Mongo -.-> TemplateSvc
  MinIO -.-> Domain
  ClickHouse -.-> Analytics
  OpenSearch -.-> RAG
  Neo4j -.-> Domain
  Redis -.-> EdgeSync
```

- GPT-5 is invoked only through the RAG orchestrator, which enforces policy guardrails and tenant-scoped context windows.
- Template pack registry and modular licensing services support multi-vertical onboarding for plant owners, contractors, and OEM partners.
- All services emit OpenTelemetry traces/metrics/logs collected into Prometheus, Loki, and ClickHouse; FinOps metrics flow into OpenCost and Grafana dashboards.

> Additional diagrams powered by Mermaid are available in `docs/diagrams/`:
> - `overall-architecture.mmd` (same as above, for reuse in other docs)
> - `tenant-onboarding.mmd` (guided provisioning flow)
> - `agentic-inspection-flow.mmd` (detailed RAG/GPT-5 inspection sequence)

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
Capability | Option A | Option B | Recommendation & Cost Impact
---|---|---|---
API layer | Fastify + TypeScript, Zod schemas, tRPC bridge (shared language with frontend) | Go Fiber/Chi, native concurrency, lower memory | Default to Fastify for velocity and consolidated skillset; allocate CPU quotas + worker threads to control cost. Adopt Go for compute-intensive services (`media-ingest`, `interop-hub`) as needed.
Messaging | NATS JetStream (lightweight, edge-friendly) | Apache Kafka (durable, heavy ingest) | Hybrid: NATS for low-latency sync and mobile delta; Kafka for ETL and interoperability streams. Extra ops cost offset by right-fitting workloads.
Workflow | Temporal OSS (multi-language SDK) | Camunda 8 OSS | Temporal chosen for strong developer UX and TypeScript SDK alignment. Run on Kubernetes with Postgres persistence; autoscale workers to manage cost.
Search | OpenSearch | Typesense | OpenSearch selected for scale, analytics integration, and better federation support. Offer Typesense for dedicated single-purpose tenants if simpler operations needed.
Vector | Postgres pgvector | Qdrant (Rust) | pgvector as default for SQL governance and reduced ops surface. Qdrant optional for GPU-accelerated tenants; cost analysis per tier.
Media storage | MinIO Gateway, S3-compatible | Ceph RGW | MinIO chosen for simpler OSS operations; Ceph for dedicated high-throughput tenants. Object lifecycle rules enforce cost controls.
Observability | OpenTelemetry -> Prometheus/Loki/Grafana + ClickHouse | DataDog (commercial) | OSS-first stack avoids license lock-in; cost is infra (manageable via retention policies). DataDog optional for customers requiring FedRAMP High (via BYO).
Agent reasoning model | GPT-5 via MCP connector (managed frontier model) | OSS instruct models (Llama/Mixtral) with distillation | Use GPT-5 as default for complex inspections analysis and synthesis, backed by guardrails and cost monitoring; provide OSS fallback for offline or cost-sensitive tenants.
IaC/GitOps | Terraform (OpenTofu) + Argo CD | Pulumi + Flux | Select OpenTofu + Argo CD aligning with OSS-first, GitOps; Pulumi available for teams preferring code-first approach. Cost: open source, with engineering investment in modules.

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

## 7. 90-Day Vertical Slice Plan (Inspections MVP)
Phase | Days | Goals | Key Deliverables | Exit Criteria
---|---|---|---|---
Foundations | 0-30 | Stand up core infra (K8s, Postgres, MinIO, NATS, Temporal); implement auth + tenant provisioning; lay down React/React Native shell with offline cache | GitOps repo, SSO integration, offline login cache, initial RLS tables, CI pipeline with security scanners | Demo tenant provisioning + offline login; load test baseline; SOC2 readiness checklist initiated
Product Slice | 31-60 | Implement inspection capture (mobile), multimodal ingest, OCR + embeddings, baseline RAG assistant | Media ingest service, Whisper.cpp integration, CRDT sync, pgvector search, Grafana dashboards MVP, OpenCost metrics | Agent returns recommendations citing sources; FinOps dashboard shows per-tenant cost; red-team AI eval run
Validation & Scale | 61-90 | Analytics dashboards, prescriptive recommendations, FinOps alerts, compliance evidence automation, synthetic monitoring | ClickHouse analytics slice, predictive model baseline, human-in-the-loop queue, SOC2/FedRAMP control mapping, chaos test run | Pilot with 2 tenants across regions; DR drill executed; compliance evidence pack generated

Each phase concludes with security review, performance test, and cost analysis to support go/no-go for next phase.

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

### Extended Timeline & Investment
- Estimated schedule: ~24 weeks (6 months) across Foundations, Product Build, and Production Hardening phases.
- Additional delivery workstreams (multi-region reliability, compliance ops, billing, support, integration adapters, large-scale testing, data governance) add ~56 person-months (~$1.12M at $20K/person-month).
- Additional cloud/tooling burn for expanded environments and compliance tooling ~ $195K (bringing total infra estimate to ~$490K).
- Net programme investment for production launch ~ **$3.2M** (labour + infrastructure) plus external audit fees ($75-150K) and post-launch support staffing.

### Operational Checkpoints
- Multi-region failover validated with documented RTO/RPO achievement.
- Load/chaos tests prove compliance with tenant SLAs and autoscaling policies.
- Compliance guardrails audited; penetration test findings closed; evidence packs complete.
- Support organisation onboarded with on-call rotations, runbooks, and customer success tooling.
- Billing/licensing workflows tested with finance/legal; tenant onboarding automation verified.
- Integration adapters certified with pilot tenants; observability dashboards in place for each.
- Data governance automation (retention, DSR, archival) tested across all tenant tiers.

> See `docs/plans/inspections-mvp-development-plan.md` for detailed workstream backlog and cost assumptions underpinning this expansion.

---

## 13. Progress Log
Date (UTC) | Deliverable | Status | Notes
---|---|---|---
2025-10-08 | Architecture Diagram | Completed | ASCII architecture + observability taps documented.
2025-10-08 | Service Catalog | Completed | SLOs and isolation details captured for core services.
2025-10-08 | Technology Choices | Completed | Option analysis with cost impact recorded.
2025-10-08 | Multitenant Data Model | Completed | DDL, RLS, OpenFGA, Cedar examples provided.
2025-10-08 | Security Matrix | Completed | SOC 2 + FedRAMP mapping finalized.
2025-10-08 | RAG + Agent Flow | Completed | Workflow, MCP tools, worker snippet outlined.
2025-10-08 | 90-Day Vertical Slice | Completed | Phase plan with exit criteria set.
2025-10-08 | OpenAPI + AsyncAPI | Completed | Example specs drafted.
2025-10-08 | DevEx Plan | Completed | Repo structure, CI/CD, IaC snippets defined.
2025-10-08 | Operability Plan | Completed | Dashboards, synthetics, chaos, FinOps plan captured.
2025-10-08 | Risk Register | Completed | Top risks + mitigations listed.
2025-10-08 | Cross-Cutting Packs | Completed | Packs A-I detailed with code samples.
2025-10-09 | Production Launch Expansion | Completed | Added optional roadmap, cost, and capability checklist for direct-to-production delivery.

Upcoming Progress Targets:
- 2025-10-15: Validate deliverables with product/security leads, update plan with feedback.
- 2025-10-22: Add baseline cost model and GPU sizing estimates.
- 2025-10-31: Extend RAG plan with evaluation metrics dashboards.

---

## 14. Design Log
Timestamp (UTC) | Decision | Rationale | Impact
---|---|---|---
2025-10-08T22:15 | Selected Fastify + TypeScript for API layer | Shared language with frontend, rapid prototyping, strong type safety | Aligns backend/frontend, reduces context switching; moderate Node scaling cost managed via quotas.
2025-10-08T22:25 | Adopted hybrid NATS + Kafka messaging | Distinct workloads require low-latency sync and durable ingest | Adds ops complexity but ensures edge performance + interoperability reliability.
2025-10-08T22:32 | Chose Temporal for workflows | Temporal offers TypeScript SDK, strong reliability semantics | Simplifies long-running workflows, integrates with existing TypeScript skillset.
2025-10-08T22:40 | Decided on pgvector as default vector store | Simplify governance, reuse Postgres RLS, reduce infra footprint | Minimizes new data planes; allows optional Qdrant for heavy tenants.
2025-10-08T22:48 | Enforced Cedar policies for device posture | Need ABAC with device attributes for security compliance | Strengthens edge security, supports FedRAMP/IEC requirements.
2025-10-08T22:55 | Structured 90-day vertical slice around inspections | Inspections deliver multimodal capture + analytics + FinOps | Provides tangible value fast, exercises core platform components.
2025-10-08T23:05 | Established OpenTelemetry-first observability | OSS-first, supports deep tenant usage & AI metrics | Enables real-time insight, links to cost tracking, supports AI safety.
2025-10-08T23:12 | Defined cross-cutting packs (A-I) | Ensure regulatory, interoperability, safety, accessibility coverage | Aligns stakeholders, provides reusable compliance artifacts.
