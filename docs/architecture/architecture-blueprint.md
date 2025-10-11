# intelliSPEC Platform — Architecture Blueprint (Milestone 2)

This blueprint validates the target stack for the intelliSPEC core platform and delivers the C4 diagrams, marketplace packaging strategy, and version currency policy required to unblock foundational delivery work.

## 1. Stack Validation

- **Workspace / Tooling**: Nx-powered monorepo (`pnpm`), TypeScript-first across web (Next.js App Router) and services (NestJS/Fastify), Python 3.11 for AI workloads, Terraform + Terragrunt for infrastructure.
- **Identity & Access**: Keycloak (multi-tenant realms), OPA/OPAL policy enforcement, integration with feature flag service (OpenFeature or LaunchDarkly-compatible API).
- **Data Fabric**: PostgreSQL (transactional), Hasura GraphQL Engine (contract-first API), Temporal (workflow orchestration), Kafka/Redpanda (event bus), Milvus vector DB for multimodal retrieval.
- **AI Runtime**: LangChain (tool orchestration), Whisper (speech), OpenCV/YOLOv8 + Segment Anything (vision), sentence-transformers (embedding), Unstructured (document parsing).
- **Observability**: OpenTelemetry, Tempo, Loki, Prometheus/Grafana with alerting routed via PagerDuty/Squadcast.
- **DevSecOps**: GitHub Actions pipeline with pnpm tasks, Trivy/Grype/Checkov/Semgrep/CodeQL/StackHawk integrated as shift-left gates, Renovate for dependency automation.
- **Edge & Offline**: Next.js PWA shell with service workers + IndexedDB (Dexie), Expo/React Native for mobile + React Native Windows/Tauri for desktop wrappers, CRDT/Conflict-free sync (Automerge or Y.js).

All dependencies align with enterprise support requirements and have FIPS-compliant options or FedRAMP precedents where required.

## 2. C4 Diagrams

### 2.1 System Context (Level 1)

```mermaid
graph TD
    subgraph External Systems
        ERP[ERP / EAM Systems<br/>(SAP PM, Maximo)]
        CMMS[CMMS / Work Management]
        VendorAPI[Vendor Data Lakes / Sensor Feeds]
        IdentityProvider[Enterprise IdP (SAML/OIDC)]
    end

    UserApp[Inspectors & Engineers<br/>Web/Mobile Clients]
    Platform[intelliSPEC Platform]

    UserApp -->|Authentication| IdentityProvider
    UserApp -->|Inspection Workflows| Platform
    Platform -->|Work Orders / Metadata Sync| ERP
    Platform -->|Corrective Actions| CMMS
    Platform -->|Telemetry / Sensor Pull| VendorAPI
```

### 2.2 Container Diagram (Level 2)

```mermaid
graph LR
    subgraph Client Tier
        WebApp[Next.js PWA Shell]
        MobileApp[Expo/React Native]
        DesktopApp[Tauri/React Native Windows]
    end

    subgraph Edge Services
        APIgw[API Gateway<br/>(Fastify/NestJS)]
        Hasura[Hasura GraphQL Engine]
        AgentRT[Agent Runtime<br/>(LangChain + Temporal Workers)]
    end

    subgraph Core Services
        MetadataSvc[Metadata Registry Service<br/>(NestJS + PostgreSQL)]
        IdentitySvc[Keycloak]
        WorkflowSvc[Temporal Server]
        EventBus[Kafka / Redpanda]
        VectorDB[Milvus]
        ObjectStore[MinIO / S3]
        AuditLog[OpenTelemetry + Loki]
    end

    subgraph Data & AI
        ETLPipelines[Ingestion Pipelines<br/>(Python, Whisper, OpenCV, Unstructured)]
        Embedding[Sentence Transformers]
        Retrieval[RAG Orchestrator]
    end

    WebApp -.->|OAuth/OpenID| IdentitySvc
    MobileApp -.->|OAuth/OpenID| IdentitySvc
    DesktopApp -.->|OAuth/OpenID| IdentitySvc

    WebApp -->|GraphQL / REST| APIgw
    MobileApp -->|GraphQL / REST| APIgw
    DesktopApp -->|GraphQL / REST| APIgw
    APIgw --> Hasura
    APIgw --> MetadataSvc
    APIgw --> AgentRT

    AgentRT --> WorkflowSvc
    AgentRT --> VectorDB
    AgentRT --> ObjectStore
    MetadataSvc --> PostgreSQL[(PostgreSQL)]
    WorkflowSvc --> EventBus
    ETLPipelines --> ObjectStore
    ETLPipelines --> VectorDB
    ETLPipelines --> Retrieval --> AgentRT
    EventBus --> AuditLog
    APIgw --> AuditLog
```

### 2.3 Component Diagram — Metadata Registry (Level 3)

```mermaid
graph TD
    subgraph Metadata Registry Service (NestJS)
        Controller[Asset Metadata Controller]
        SchemaController[Schema Management Controller]
        SyncController[External Sync Controller]
        Service[Metadata Application Service]
        Mapper[Competitor Mapping Adapter]
        Repo[Metadata Repository]
        SchemaStore[JSON Schema Store]
        EventEmitter[Event Publisher]
    end

    Controller --> Service
    SchemaController --> SchemaStore
    SyncController --> Mapper
    Service --> Repo
    Service --> SchemaStore
    Service --> EventEmitter
    Mapper --> Repo
    Repo --> PostgreSQL[(PostgreSQL)]
    EventEmitter --> Kafka[(Kafka / Redpanda Topic)]
    SchemaStore --> ObjectStore[(MinIO/S3 Schema Bucket)]
```

## 3. Multimodal Ingestion Data Flow

```mermaid
sequenceDiagram
    participant Mobile as Field Device
    participant Edge as API Gateway
    participant Temporal as Temporal Workflow
    participant ETL as Multimodal ETL (Python)
    participant ObjectStore as MinIO/S3
    participant Vector as Milvus
    participant Metadata as Metadata Registry

    Mobile->>Edge: Upload audio/video/images + metadata (offline queue sync)
    Edge->>Temporal: Start ingestion workflow (workflowId=inspectionAssetId)
    Temporal->>ETL: Invoke speech/vision/document pipelines
    ETL->>ObjectStore: Persist raw + transformed assets
    ETL->>Vector: Upsert embeddings (modal descriptors)
    ETL->>Metadata: Update asset observation records (confidence, provenance)
    Temporal->>Edge: Signal completion + anomaly highlights
    Edge->>Mobile: Notify client / generate report draft
```

## 4. Marketplace Packaging Strategy

- **Module Manifest**: Each module ships with a versioned `module.json` describing capabilities (metadata extensions, workflows, UI micro-frontends, AI tools) and dependency constraints. Modules register with the Marketplace Service via GraphQL mutation that validates semantic versioning and tenant entitlement rules.
- **Distribution Model**: Modules are containerized micro-frontends/services published to an internal registry (OCI artifacts). The marketplace service orchestrates installation via Helm charts/Kubernetes operators, enabling per-tenant enablement with feature flags.
- **Capability Contracts**: Modules expose typed contracts (JSON Schema + GraphQL fragments) for contributing UI blocks, metadata fields, and workflow hooks. Capability IDs allow core platform to orchestrate cross-module experiences without tight coupling.
- **Lifecycle**: Installation -> Configuration -> Activation -> Monitoring. Each phase emits Temporal workflows to ensure idempotent setup, health checks, and rollback paths. Modules declare kill switches and compatibility matrices (platform version, dependency versions, tenant tier).
- **Governance**: Security scans (Trivy, Grype) and policy-as-code (OPA) run pre-publication. Marketplace metadata tracks provenance, licensing, and model usage (for AI-heavy modules) to support compliance audits.

## 5. Version Currency Policy

- **Baseline Updates**: Maintain platform dependencies on latest stable releases (or vendor-approved previews) with monthly Renovate windows. Critical security patches applied within 48 hours.
- **Stack Cadence**:
  - **Frontend**: Next.js, React, Tailwind, shadcn/ui — quarterly review; major upgrades gated by compatibility matrix tests across web/mobile shells.
  - **Backend**: Node.js LTS, NestJS/Fastify, Temporal, Hasura — bi-annual major review; automation ensures Blue/Green rollout with rollback.
  - **AI Models**: Evaluate frontier model releases monthly; adopt new models when synthetic benchmarks show ≥5% improvement and compliance constraints satisfied. Maintain fallback models and capture provenance in metadata registry.
  - **Infrastructure**: Kubernetes/k3s, Terraform providers, Keycloak, Kafka — adhere to vendor LTS guidance; initiate upgrade epics when support windows <6 months.
- **Verification**: CI pipeline includes `pnpm run test:deps` to detect vulnerable or out-of-support packages. Version dashboards (Backstage or custom) visualize component currency, with alerts when SLAs are breached.
- **Exception Handling**: Document exceptions via ADRs with mitigation plans, timeboxed to <1 quarter. Compliance lead reviews for FedRAMP/SOC2 impact.

## 6. Next Actions

1. Socialize diagrams and policies with architecture guild for sign-off.
2. Generate infrastructure runbooks aligning Terraform modules with container diagram.
3. Begin scaffolding Metadata Registry service adhering to component design above.
4. Prepare marketplace service schema and module manifest example for developer onboarding.

