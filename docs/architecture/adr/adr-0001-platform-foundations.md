# ADR 0001 — Confirm Platform Foundation Stack

- **Status**: Accepted (2024-07-12)
- **Context**: Milestone 2 requires a validated technical foundation enabling modular platform delivery, offline-first experiences, and enterprise-grade compliance. Multiple open-source and commercial options exist for identity, orchestration, data fabric, and AI runtime. We need a cohesive stack that optimizes time-to-market while satisfying FedRAMP/SOC2 trajectories and supporting marketplace modularity.
- **Decision**:
  1. **Monorepo & Tooling**: Adopt Nx over plain pnpm workspaces to enable distributed task graphs, incremental builds, and module scaffolding. Continue using pnpm as package manager and align with Node.js 20 LTS.
  2. **Identity & Access**: Standardize on Keycloak for multi-tenant realms, integrating with enterprise IdPs via OIDC/SAML. Enforce fine-grained authorization with OPA (policy-as-code) and expose SCIM for user provisioning.
  3. **Workflow & Eventing**: Use Temporal for long-running workflows (inspection orchestration, compliance attestations) and Redpanda/Kafka as event backbone to decouple services.
  4. **APIs & Data Access**: Layer Hasura GraphQL on PostgreSQL for metadata and transactional APIs, supplemented by NestJS/Fastify microservices where imperative logic or protocol translation is required.
  5. **AI & Multimodal**: Implement LangChain-powered agent runtime with Whisper, OpenCV/YOLOv8, Segment Anything, sentence-transformers, and Milvus vector store. Store raw/processed artifacts in MinIO/S3 with metadata captured in PostgreSQL.
  6. **Observability & DevSecOps**: Instrument with OpenTelemetry pushing to Tempo/Loki/Prometheus stack. Enforce security/testing gates via GitHub Actions with Trivy, Grype, Checkov, Semgrep, CodeQL, StackHawk, osv-scanner. Use Renovate for automated dependency upkeep.
- **Consequences**:
  - Accelerates delivery with proven open-source components that meet compliance requirements.
  - Requires investment in Nx migration and training but unlocks per-module builds and analytics.
  - Temporal introduces operational overhead; mitigate via managed offering (Temporal Cloud) or production-ready self-managed cluster with runbooks.
  - Keycloak + OPA provides strong RBAC but demands consistent policy management and auditing pipelines.
  - Multimodal stack relies on GPU-aware infrastructure; ensure dev/prod environments include GPU scheduling (k8s device plugins) and cost monitoring.
