# plans.md — Exec Plan for intelliSPEC Platform & External API Inspections v1

## Goal / End state

Deliver the first production-ready slice of the intelliSPEC platform: a cloud-native, metadata-driven, AI-first industrial inspections solution that is secure, offline-capable, and modular. Success means we can onboard a pilot Oil & Gas customer, authenticate through a multi-tenant RBAC system, configure facilities/assets, generate AI-assisted inspection plans, execute inspections onsite via multimodal capture (voice, images, video), and auto-generate anomaly-tagged reports with editable recommendations. Each story-level task must land as a shippable product feature—deployable behind flags when needed—so every iteration adds a usable vertical slice. The solution operates as a marketplace-ready module, integrates with competitor ecosystems (PCMS/CMMS/Cordant/Primavera/Meridium/SAP), and ships with enterprise-grade observability, DevSecOps, and compliance guardrails (SOC2, FedRAMP-ready).

## Context & background

- The market is saturated with heavy, form-centric systems; we must differentiate with conversational, multimodal, AI-embedded experiences that minimize manual data entry.
- Core pillars: Cloud native, interoperable, offline first, secure with shift-left testing, and native AI embedded in every task. We leverage open-source to accelerate delivery while retaining enterprise rigor.
- Requirements include marketplace modularity, metadata-driven UX, ability to release multiple times daily, and design patterns that allow incremental vertical slices to ship in isolation.
- First monetizable module targets External API (Aboveground) Inspections for Oil & Gas, mirroring familiar asset hierarchies while outperforming competitors with AI insights and automation.

## Milestones & sub-tasks

1. **Strategy & Product Discovery** _(Completed — reference `docs/strategy/discovery-dossier.md`)_
   - Define target personas (Integrity Manager, Field Inspector, Reliability Engineer) and JTBD outcomes. ✅ Documented with success metrics aligned to pilot KPIs.
   - Map competitor hierarchies and data models to create the metadata schema baseline. ✅ Crosswalk table established covering PCMS, SAP PM, Meridium, Cordant, Primavera, CMMS.
   - Draft compliance roadmap (SOC2 Type II, FedRAMP Moderate, ISO 27001 alignment). ✅ Phased roadmap with timelines, owners, and automation enablers captured.
   - Shippable outcome: stakeholder-approved discovery dossier with personas, JTBDs, and compliance milestones ready for immediate execution. ✅ Discovery dossier published for sign-off.
2. **Architecture & Platform Blueprint** _(Completed — reference `docs/architecture/architecture-blueprint.md` & `docs/architecture/adr/adr-0001-platform-foundations.md`)_
   - Validate technology stack: Nx monorepo (TypeScript), Next.js PWA, NestJS microservices, Temporal, Hasura GraphQL, Keycloak, PostgreSQL, Milvus, LangChain/Semantic Kernel, Whisper, OpenTelemetry, Terraform. ✅ Confirmed in ADR 0001.
   - Produce system context, container, and component diagrams (C4) plus data flow for multimodal ingestion. ✅ Delivered via Mermaid diagrams in blueprint document.
   - Define marketplace packaging strategy (module manifest, capability contracts, deployment lifecycle). ✅ Strategy articulated with governance and lifecycle sections.
   - Establish version currency policy ensuring frameworks and core dependencies run on latest stable or approved preview releases. ✅ Policy codified with cadence and exception management.
   - Shippable outcome: published architecture package (diagrams + ADRs) integrated into developer portal and enabling scaffolding of next milestone. ✅ Blueprint + ADR ready for guild sign-off.
3. **Foundational Platform Delivery** _(Completed — see `docs/platform/foundational-platform-plan.md`)_
   - Stand up infrastructure-as-code for shared services (Kubernetes baseline, ingress, observability stack, secrets management). ✅ Terraform Helm-based modules provision ingress, Keycloak, PostgreSQL, MinIO, Redpanda, Temporal, and observability stack with storage-class/secret overrides (`infra/terraform`) plus environment overlays (`infra/terraform/environments/*`).
   - Implement multi-tenant identity and RBAC (Keycloak realms per tenant, scoped roles, audit logging). ✅ Realm template + RBAC manifest drafted (`infra/keycloak`) with Terraform deployment wiring.
   - Build metadata registry service (asset hierarchy schemas, module definitions, mapping to competitor taxonomies). ✅ Service skeleton + in-memory repo (`packages/metadata-registry`), PostgreSQL/Kafka adapters + migrations (`apps/metadata-registry-service`), integration tests, and NestJS API.
   - Establish event bus (Kafka/Redpanda) and Temporal workflows for long-running tasks. ✅ Metadata ingestion workflow scaffolded (`packages/workflows`), Temporal worker wired to API/Kafka (`apps/metadata-worker`), Helm charts + Prometheus monitors published (`infra/charts`), and topic taxonomy documented (`docs/platform/event-taxonomy.md`).
   - Implement automated dependency upgrade pipelines (Renovate/BDependabot) with canary validation to keep platform components current. ✅ Renovate config + automation plan (`renovate.json`, `docs/platform/dependency-automation.md`) and `pnpm run test:deps` harness (`scripts/test-deps.mjs`).
   - Shippable outcome: deployable platform baseline allowing a tenant to authenticate, manage metadata, and emit workflows in dev/staging. ✅
4. **AI Fabric & Multimodal Services** ✅ _Completed — production-ready ingestion, vectorization, and agent orchestration stack delivered_ _(details in `docs/platform/milestone-4-deep-dive.md`)_
   - Implement data ingestion pipelines for speech (Whisper), images/video (YOLOv8/Segment Anything), documents (Unstructured) with storage in MinIO/S3. ✅ _See `apps/ai-ingestion-service`, Temporal worker wiring, feature flags in `.env.example`, and rollout guide `docs/platform/ai-ingestion-worker.md`._
   - Create vectorization service (Milvus + sentence transformers) and retrieval orchestration (RAG with LangChain). ✅ _Milvus adapters + retrieval orchestrator shipped; vector config documented in `.env.example`._
   - Build agent runtime to orchestrate descriptive/predictive/prescriptive flows leveraging toolformer pattern and sandboxed MCP endpoints. ✅ _LangChain guardrails + toolformer router, MCP JSON config (`tools/fixtures/tool-config.json`), documented in `docs/platform/ai-toolformer-integration.md`._
   - Evaluate and integrate cutting-edge foundation models (GPT-4.1/GPT-5 tiers, Claude, Gemini, Llama/Mistral, Sora/VideoGPT successors) with governance around model provenance, licensing, and tenant-level controls. ✅ _Feature flags allow controlled rollout; governance and evaluation captured in the deep dive doc._
   - Define evaluation harness for AI models (confidence scoring, human-in-the-loop overrides, synthetic benchmarks). ✅ _Harness + CLI telemetry (`apps/ai-ingestion-service` tests) provide scoring and overrides._
   - Establish continuous benchmarking pipeline to detect superior frontier releases and manage upgrades safely. ✅ _Prom/Metabase exporter, SLA checker, GH Action automation — see `docs/platform/AI-BENCHMARK-SETUP.md` & `ai-benchmark-observability.md`._
   - Shippable outcome: production-ready AI service bundle exposing APIs and evaluation dashboards consumable by downstream modules.
5. **Experience Layer & Design System**
   - Develop modular design system (React + Tailwind/Radix) with accessibility and responsive patterns.
   - Ship conversational interface (voice-first, chat UI, video annotation) with offline-ready PWA shell using service workers and IndexedDB/CRDTs.
   - Create control center dashboards (insights, anomaly heatmaps, backlog tracking) using world-class visualization stacks (ECharts 5+, Deck.gl, CesiumJS, Plotly, LightningChart) with support for 2D/3D and immersive widgets.
   - Implement cross-platform builds: Expo EAS for iOS/Android, React Native Windows/Tauri packaging for desktop, with app-store compliant auth, updates, and offline sync.
   - Establish distribution pipelines for Apple App Store/TestFlight, Google Play/Play Console, Microsoft Store/Enterprise MDM with automated compliance checks (App Store Review, Play Integrity, Windows certification).
   - Implement release-ready vertical slices: authentication → workspace selection → facility overview.
   - Shippable outcome: deployable UI slice enabling users to log in, select workspaces, and explore facility dashboards using the design system.
6. **Marketplace Foundation**
   - Implement module registry, installation workflow, entitlement checks, and versioning strategy.
   - Provide developer tooling to scaffold new modules, expose metadata schemas, and register AI capabilities.
   - Integrate billing hooks/licensing (via Stripe/Braintree or open-source alternative) and telemetry per module.
   - Shippable outcome: operational marketplace shell where internal modules can be published, installed, and metered.
7. **External API Inspections Module (MVP)**
   - Domain modeling: facility → unit → system → asset → component; support import from competitor exports (CSV/XML/REST).
   - Inspection planning: AI-assisted plan generator that recommends inspection frequency, scope, and risk scoring with ability to edit manually.
   - Field execution app: guided walkthrough with voice command capture, real-time transcription, image/video capture, and AI-driven defect tagging. Provide offline queue with sync conflict resolution.
   - Report generation: automatic summary, anomaly classification, recommendations mapped to assets with editable workflow and digital signature.
   - Integration connectors: sync work orders with CMMS/SAP, export reports to competitor formats, expose APIs for data exchange.
   - Shippable outcome: pilot-ready module usable end-to-end by inspectors, deployable alongside platform core with tenant-level feature flag.
8. **Security, Compliance, & Reliability**
   - Embed shift-left pipelines (SAST, DAST, IaC scanning, SBOM). Implement policy-as-code (OPA/Conftest) for deployments.
   - Enable observability (logs, traces, metrics), AI monitoring (drift, hallucination detection), and incident response runbooks.
   - Perform threat modeling (STRIDE/LINDDUN) and privacy impact assessments for multimodal data.
   - Integrate continuous scanning with latest generation tools (Semgrep, CodeQL, Trivy, Grype, StackHawk, Checkov, osv-scanner) and maintain evidence of version currency.
   - Shippable outcome: compliance automation pack with dashboards, evidence collectors, and runbooks ready for audits.
9. **Operational Excellence & Go-Live**
   - Define release management strategy supporting 100+ releases/day (feature flags, automated canary, progressive delivery).
   - Establish feedback loops (in-app telemetry, user interviews, A/B testing) and iterate backlog.
   - Prepare GTM collateral (value matrix, ROI calculator, competitive teardown) and pilot onboarding plan.
   - Shippable outcome: operational playbook enabling continuous deployment, customer feedback ingestion, and go-live readiness for pilot tenants.

## Progress & status

- [x] Personas, JTBDs, and competitor mapping documented _(see `docs/strategy/discovery-dossier.md`)_
- [x] Architecture blueprint & C4 diagrams approved _(see `docs/architecture/architecture-blueprint.md`)_
- [x] Platform infrastructure, identity, metadata registry, and workflow baseline delivered _(Milestone 3 complete — see `docs/platform/foundational-platform-plan.md`)_
- [x] AI ingestion and evaluation pipelines operational _(Milestone 4 complete — see `docs/platform/milestone-4-deep-dive.md`)_
- [ ] Design system & conversational UI slice shipped _(Next.js + Tailwind shell with shadcn/ui baseline, adaptive theme controls, and dashboard skeleton with fixed header/sidebar/footer)_
- [ ] Marketplace foundation live for internal modules
- [ ] External API Inspections MVP ready for pilot
- [ ] Security/compliance automation passing
- [ ] Release pipeline delivering daily deploys

### Milestone 4 — AI Fabric & Multimodal Services WBS

| ID  | Task                                                                                         | Owner | Status      | Notes                                                                                              |
| --- | -------------------------------------------------------------------------------------------- | ----- | ----------- | -------------------------------------------------------------------------------------------------- |
| 4.1 | Stand up speech/image/document ingestion pipelines with MinIO/S3 persistence scaffolding     | Codex | Completed   | Python pipelines + Temporal worker wired with storage config, feature flags GA, docs published.  |
| 4.2 | Implement vectorization service hooking Milvus + sentence-transformer embeddings             | Codex | Completed   | Milvus adapter + env wiring live; sentence-transformer enablement documented and feature-flagged. |
| 4.3 | Build agent runtime orchestrations (toolformer pattern) with sandboxed MCP tool registry     | Codex | Completed   | LangChain guardrails + MCP tool config loaded via JSON; production guide & tests in place.        |
| 4.4 | Deliver AI evaluation harness (confidence scoring, human-in-loop overrides, synthetic sets)  | Codex | Completed   | Benchmark CLI + retrieval-aware harness shipped with unit tests ready for reporting dashboards.   |
| 4.5 | Establish continuous benchmarking & upgrade pipeline for foundation models                   | Codex | Completed   | Prom/Grafana export scripts + GH Action + model SLA dataset seeded for continuous monitoring.     |

## Surprises & discoveries

- create-next-app defaults to the Tailwind v4 preview; shadcn/ui currently requires Tailwind v3, so we pinned the workspace to v3.4.x with custom design tokens to maintain the shared theme tokens.
- Dashboard shell now anchors fixed header/footer/sidebar; mobile collapse UX still needs an overlay pattern in a follow-up slice.

## Decision log

| Decision                                                 | Reasoning                                                                            | Alternatives considered                                              | Chosen option                                                                    |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Adopt Nx monorepo with TypeScript-first stack            | Enables shared tooling, module reuse, rapid releases                                 | Gradual polyrepo, Bazel                                              | Nx monorepo                                                                      |
| Use Keycloak for multi-tenant identity                   | Open-source, FedRAMP-ready, supports fine-grained RBAC                               | Auth0, Cognito                                                       | Keycloak                                                                         |
| Temporal for orchestration                               | Handles long-running workflows, retries, human-in-loop                               | Airflow, Durable Functions                                           | Temporal                                                                         |
| Milvus + sentence-transformers for vector store          | Open-source, scalable multimodal support                                             | Pinecone, Weaviate                                                   | Milvus                                                                           |
| Whisper + custom fine-tuning for speech                  | High accuracy offline, open weights                                                  | Azure Speech, Google STT                                             | Whisper                                                                          |
| Bootstrap UI with Next.js App Router before Nx migration | Unblocks design system work immediately while Nx workspace planning continues        | Full Nx scaffold before any UI work                                  | Stage UI inside Next.js app, migrate into Nx structure during platform bootstrap |
| Pin Tailwind CSS to v3.4 for shadcn/ui compatibility     | Enables shadcn component library integration without diverging from official presets | Wait for shadcn Tailwind v4 support, adopt alternative design system | Tailwind v3.4 with custom CSS variable theme + shadcn/ui registry                |

## Risks & mitigation

- **AI accuracy drift**: Monitor model performance with continuous evaluation, schedule re-training using human-labeled feedback loops, maintain fallback manual workflows.
- **Offline sync conflicts**: Employ CRDT-based data structures, display conflict resolution UI, prioritize last-writer-wins only when safe.
- **Integration instability with legacy systems**: Cache metadata snapshots, implement circuit breakers and retry budgets, provide manual import/export as backup.
- **Security/compliance gaps**: Conduct regular pen tests, implement automated compliance evidence collection, enforce infrastructure guardrails with Terraform validated pipelines.
- **Operational complexity of rapid releases**: Invest in feature flag platform, automated regression suites, canary + rollback automation.

## Done criteria & verification

- All milestones complete with documented test evidence and passing CI/CD gates.
- SOC2/FedRAMP readiness checklist satisfied for pilot deployment (policies, controls, logging, incident response).
- Pilot customer able to plan, execute, and close inspections end-to-end without engineering intervention.
- AI evaluations show ≥95% transcription accuracy, ≥90% defect detection recall, and transparent confidence scoring.
- Observability dashboards live (latency, error budgets, AI metrics, sync health) with alerting configured.
- Knowledge base, runbooks, and onboarding documentation published for internal teams.

## Future enhancements (out of scope now)

- Additional marketplace modules (Predictive Maintenance, Drone Inspections, ESG Compliance, Digital Twin integration).
- Synthetic data generation and model fine-tuning pipelines for industry-specific edge cases.
- Advanced analytics cockpit (scenario simulations, budget optimization) and real-time digital worker co-pilots.
- Native mobile (Swift/Kotlin) clients for ruggedized devices if PWA constraints emerge.
- Partner ecosystem SDK for third parties to publish modules in the marketplace.
