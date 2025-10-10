# IntelliSPEC Technology & Tool Stack

## Purpose
Consolidates the agreed platform technology and tooling decisions so delivery teams can stay aligned on the preferred stack, understand why each choice was made, and recognise sanctioned alternates when specialisation is required. Sources: `docs/executive-plan.md`, module plans, and NDT development roadmap.

## Stack Summary
Layer | Primary Technologies | Rationale & Notes
---|---|---
Client experience | React MFEs with Module Federation, React Native + WatermelonDB, Tailwind CSS, Radix UI, shadcn/ui, Storybook, LaunchDarkly/OpenFeature | Shared TypeScript UI system with accessible component primitives, offline-first mobile, modular MFEs for tenant-specific branding, and feature-flagged rollouts.
Edge & field capture | Temporal workers, CRDT sync, Whisper.cpp, YOLO/RT-DETR, WebRTC | Handles offline acquisition, local inference, collaborative expert sessions, conflict-safe sync.
API & services | Envoy gateway, Fastify + TypeScript APIs, tRPC bridge, Keycloak identity | Type-safe APIs with shared language, consistent authz/authn, mTLS enforcement at edge.
Messaging & orchestration | NATS JetStream, Apache Kafka, Temporal, gRPC/WebSockets | Low-latency sync plus durable ingest, long-running workflows, agent tool invocation.
Data & storage | Postgres + pgvector, MinIO, ClickHouse, OpenSearch, Mongo, Neo4j, Redis | Covers transactional, vector, object, analytics, search, metadata, graph, and cache needs with tenant isolation.
AI & analytics | RAG orchestrator, GPT-5 via MCP, Instructor-XL embeddings, OpenLineage, ClickHouse analytics | Agentic reasoning with guardrails, traceability of artefacts, cost-aware analytics and lineage.
DevOps & platform | Kubernetes, OpenTofu (Terraform), Argo CD, Helm, GitHub Actions, Docker Compose, Fastlane | GitOps delivery, repeatable environments, developer parity, automated CI/CD including mobile release automation.
Observability & resilience | OpenTelemetry, Prometheus, Loki, Grafana, OpenCost, k6, Playwright, LitmusChaos, Velero, Falco | Unified telemetry, cost insight, synthetic coverage, chaos + DR validation with runtime threat detection.
Security & governance | Keycloak, OpenFGA, Cedar ABAC, Vault, Cosign/SLSA, policy packs, Snyk, Trivy, Syft | Fine-grained access, device posture checks, signed artefacts, compliance automation, and supply-chain scanning with SBOMs.
Developer productivity | pnpm workspaces, Poetry, Storybook, make targets, ESLint, Prettier, SonarQube, AI eval harness, Argo Workflows | Monorepo productivity, code-quality automation, Python worker support, automated AI regression tests.
Programming languages | TypeScript, Python, Go, SQL/HCL | Primary languages spanning client/service parity, AI workers, high-throughput services, and infrastructure as code.
Testing & QA tooling | Vitest/Jest, Testing Library, Playwright, k6, Temporal test server, AI eval harness, Detox | Cohesive unit, integration, synthetic, mobile, and model-safety validation across modules.
Data quality & ML lifecycle | dbt tests, Great Expectations, MLflow | Automated data validation and experiment tracking for reproducible analytics and ML services.

## Detailed Stack

### Client Applications
- Web apps delivered as React micro frontends using Module Federation for tenant-by-tenant extensibility while sharing a TypeScript design system.
- Mobile app built with React Native and WatermelonDB to support offline-first workflows, secure device posture checks, and calibration checks at the edge.
- Design system combines Tailwind CSS utility tokens with Radix UI primitives and shadcn/ui component scaffolds to ensure accessible, themeable UI across tenants; design tokens sync through Style Dictionary.
- Storybook documents metadata-driven components; Playwright exercises UX flows including agent-assisted reviews.
- LaunchDarkly (or OpenFeature SDKs) manage progressive rollouts, safety switches, and tenant-specific configuration without forking MFEs.
- Data visualisation toolkit standardises on D3.js/ECharts for 2D analytics dashboards, Plotly for exploratory analysis, and React Three Fiber + Deck.gl for 3D/geo visualisations (digital twin overlays, inspection heatmaps).

### Edge & Field Tooling
- Edge Sync Service leverages Temporal workers plus CRDT logs to buffer actions while offline and reconcile intent safely when connectivity returns.
- On-device inference uses quantised Whisper.cpp for speech and YOLO/RT-DETR for image anomaly detection; autoscaled GPU node pools provide fallback cloud inference.
- WebRTC enables remote expert co-pilots and inspection oversight with tenant-scoped access controls.

### Services & API Layer
- Envoy gateway provides TLS termination, WAF rules, quota enforcement, and tenant header validation before routing requests to domain services.
- Backend services default to Fastify + TypeScript with Zod validation and a tRPC bridge to share contracts with the frontend; Go is reserved for compute-intensive paths such as `media-ingest` or interoperability adapters.
- Keycloak manages realm-per-tenant identity with SCIM provisioning and offline token caches backed by Vault; OpenFGA supplies relationship-based checks, and Cedar policies enforce device posture.

### Messaging, Workflows & Integrations
- NATS JetStream supports low-latency delta sync for mobile/edge workloads, while Apache Kafka handles durable ETL, interoperability streams, and analytics fan-out.
- Temporal orchestrates long-running workflows (ingest, approvals, incident response) with namespaces per tenant and autoscaled workers.
- gRPC, WebSockets, and REST interfaces are exposed through the gateway, with contract-first definitions maintained in the OpenAPI specimens under `docs/executive-plan.md`.

### Data, Storage & Lineage
- Store | Primary Workloads | Notes
---|---|---
Postgres + pgvector | Core transactional data, workflow state, vector search | Tenant isolation via RLS, schema-per-domain strategy, pgvector keeps embeddings close to governed data.
MinIO (S3-compatible) | Media, calibration artefacts, WORM evidence stores | Lifecycle tiers enforce retention and cold archive; integrates with Vault-managed envelope keys.
ClickHouse | Aggregated analytics, FinOps metrics, AI telemetry | Columnar performance for high-volume queries; backs Grafana dashboards and anomaly alerting.
OpenSearch | Full-text and metadata search | Powers federated search across templates, findings, and compliance documents.
MongoDB | Flexible metadata, template packs, configuration blobs | Supports dynamic schema needs while remaining tenant-scoped.
Neo4j | Asset graph, relationship navigation, lineage pivots | Connects assets, inspections, and lineage events for impact analysis.
Redis | Session cache, edge sync cursors, rate limiting | Provides low-latency access and token bucket enforcement.
- Postgres (with pgvector) is the primary transactional and vector store, enabling row-level security (RLS) and tenant isolation with shared governance.
- MinIO offers S3-compatible object storage plus WORM tiers for compliance; lifecycle policies transition cold NDT artefacts automatically.
- ClickHouse powers analytics dashboards and FinOps metrics; OpenSearch indexes textual content for federated search; Redis caches edge sync metadata.
- Mongo stores flexible metadata, while Neo4j maintains the asset graph and links to OpenLineage events for traceability.
- dbt tests and Great Expectations suites enforce data quality thresholds on curated marts and model training sets, with failures opening Jira incidents and blocking downstream ML deployments.

### AI, Agents & Analytics
- RAG orchestrator mediates GPT-5 access via the MCP connector, enforcing guardrails and tenant-scoped context windows.
- Instructor-XL embeddings populate pgvector; additional modality models (defect detection packs) run in GPU-backed services with human-in-the-loop review queues.
- AI evaluation harness (`pnpm run ai:eval`) executes nightly against golden datasets; ClickHouse dashboards track drift, and Cosign signs model artefacts.
- MLflow centralises experiment tracking, model registry governance, and promotion workflows tied into Argo CD deployment approvals.

### DevOps, Infrastructure & Delivery
- Infrastructure managed with OpenTofu (Terraform) modules for Kubernetes clusters, namespaces, and tenant isolation limits; Helm charts define service deployments.
- Argo CD maintains GitOps delivery, including the RAG orchestrator application definitions under `infra/argo-apps/`.
- GitHub Actions pipelines run lint, unit tests, security scans, AI evaluations, and trigger Argo CD sync via `argocd app sync`.
- Local development uses Docker Compose profiles to bring up Postgres, MinIO, NATS, Temporal, ClickHouse, OpenSearch, and Keycloak; optional GPU profiles start Whisper.cpp workers.
- Fastlane automates mobile build signing, beta deployment, and release note generation aligned to feature flag cohorts.
- Velero underpins disaster recovery backups and quarterly failover exercises.

### Programming Languages
- **TypeScript** is the default for web/mobile clients, Fastify services, Temporal workflows, and shared libraries, simplifying full-stack development and schema sharing via Zod/tRPC.
- **Python** powers AI/ML workers, computer-vision pipelines, and data preparation scripts orchestrated through Temporal and Poetry-managed environments.
- **Go** is reserved for latency-sensitive or streaming-heavy services (e.g., `media-ingest`, interoperability adapters) where concurrency and resource efficiency are critical.
- **SQL (Postgres, ClickHouse)** underpins schema management, governance (RLS, policies), and analytics transformations; **HCL/OpenTofu** defines infrastructure modules for repeatable environments.

### Testing Strategy & Tooling
- **Vitest (or Jest where legacy)** provides fast unit and integration tests for TypeScript services and libraries, with **Testing Library** covering React components.
- **Playwright** automates cross-browser end-to-end flows, including offline/online sync, WebRTC co-pilot sessions, and compliance sign-offs.
- **k6** runs performance and synthetic checks (hourly) validating ingest latency, API quotas, and mobile sync throughput.
- **Temporal test server & workflow mocks** exercise long-running orchestration paths, enabling deterministic replay for approvals and incident workflows.
- **AI evaluation harness (`pnpm run ai:eval`)** executes golden dataset regressions and guardrail probes; results feed ClickHouse dashboards for drift monitoring.
- **Detox** exercises React Native flows on device farms, with Fastlane lanes distributing instrumented builds; **pytest** covers Python/CV pipelines with fixture-based media datasets, ensuring parity across GPU profiles.
- **ESLint/Prettier** enforce code style in CI, while **SonarQube** quality gates surface hotspots across TypeScript, Python, and Go services before merge.

### Observability, FinOps & Quality
- OpenTelemetry instrumentation feeds Prometheus (metrics), Loki (logs), and Grafana dashboards with service overlays and tenant filters; ClickHouse stores enriched analytics views.
- OpenCost delivers namespace-level cost transparency, budget alerts, and GPU utilisation dashboards.
- Synthetic tests run via k6 and Playwright (hourly) executed by GitHub Actions and Argo Workflows; LitmusChaos injects failure scenarios to validate resilience.
- Temporal-based incident workflows, PagerDuty runbooks, and compliance evidence automation align with SOC 2 and FedRAMP mappings.
- Falco (or Aqua Starboard) streams container runtime alerts into Grafana and SIEM channels, enabling rapid triage of anomalous behaviour.

### Security, Compliance & Governance
- Vault manages secrets, envelope encryption, and MinIO server-side encryption keys; column masking and field-level encryption guard PII in Postgres.
- Policy packs integrate Cedar ABAC, OpenFGA relationship models, and guardrail checks ensuring GPT-5 responses include citations and remain tenant-bounded.
- Cosign and SLSA attestations secure build artefacts; Syft-generated SBOMs accompany releases and feed Trivy/Snyk policies; OpenLineage events persist to Neo4j for data provenance; automated DSR endpoints orchestrate privacy responses via Temporal.
- Trivy and Snyk pipelines cover container images, infrastructure modules, and OSS dependencies with Jira-driven remediation SLAs and policy-as-code enforcement.

### Developer Productivity & QA Tooling
- Monorepo managed with `pnpm` workspaces for TypeScript packages and `poetry` for Python-based workers; `make` targets seed tenants and orchestrate migrations.
- Storybook, Playwright, and module fixture packs accelerate UI iteration; `docker compose up dev` standardises local environments.
- AI eval harnesses, synthetic data packs, and offline test matrices (CRDT conflict sims, device coverage) ensure safety and reliability before production.
- ESLint/Prettier guardrails run locally via `pnpm lint` and in CI via GitHub Actions, while SonarQube dashboards provide architectural drift, security hotspot, and coverage insights across services.

## Usage Guidance
- Treat this stack as the default for new services and modules; deviations require design review with platform architecture and security.
- Optional alternatives noted in `docs/executive-plan.md` (e.g., Go services, Typesense, Qdrant) should be justified with workload-specific requirements and cost analysis.
- Keep this document updated alongside architectural decisions and progress logs to maintain a single source of truth for technology alignment.
