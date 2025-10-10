# AGENTS.md

## Project overview

intelliSPEC is a next-generation, AI-native, modular B2B SaaS platform for industrial asset integrity and compliance. It targets Oil & Gas, Energy, Maritime, Manufacturing, and Aerospace operators who need predictive, prescriptive, and descriptive insights across inspections, maintenance, and operations. The platform is metadata-driven, cloud-native, offline-first, and ships with embedded multimodal AI (speech, vision, video, documents) at every workflow step. Our architecture is marketplace-oriented: a core platform supplies shared capabilities (identity, data fabric, agent runtime, orchestration, marketplace), and modules deliver vertical solutions such as External API Inspections for Oil & Gas. We prioritize open-source components (LangChain, Temporal, Milvus, Whisper, Supabase/Hasura, OpenTelemetry, Keycloak, Temporal, k3s/k8s) to accelerate time-to-market while remaining interoperable with legacy systems like PCMS, CMMS, Cordant, Primavera, Meridium, SAP, and others.

## How to build / run / test

- **Prerequisites**: Node.js 20 LTS, pnpm ≥8, Docker Desktop (with Kubernetes enabled or k3d), Tilt or Skaffold, Python 3.11 (for ML services), ffmpeg (media handling), and access to GPU-enabled runners for model fine-tuning where possible.
- **Install**: `pnpm install` (monorepo) followed by `pnpm run bootstrap` to generate protobuf/GraphQL/types from metadata schemas.
- **Local platform**: `pnpm run dev:platform` spins up core services via `docker compose` (API gateway, metadata service, vector DB, event bus, Temporal, Postgres, MinIO). `pnpm run dev:web` starts the Next.js/React PWA and `pnpm run dev:mobile` launches Expo/React Native clients for iOS/Android/Windows packaging. Use `pnpm run dev:agents` to start the AI orchestration workers.
- **Testing**: `pnpm run lint`, `pnpm run test:unit`, `pnpm run test:integration`, `pnpm run test:e2e` (Playwright). Security gates: `pnpm run test:security` (Semgrep, Snyk Code, CodeQL, Trivy), `pnpm run test:deps` (OWASP dependency check, osv-scanner), and `pnpm run test:infra` (Terratest, Checkov). Coverage reports via `pnpm run coverage` with 90% statements/branches minimum tracked in SonarQube.
- **CI/CD**: GitHub Actions pipeline runs lint → unit → integration (with service mocks) → contract tests → container build → security scans → deploy to staging. Feature toggles and migration scripts must be idempotent to enable multiple releases per day.

## Code conventions & style

- **Language & stack**: TypeScript-first (frontend, backend services via NestJS/Fastify), Python for ML workloads, Terraform for infra, OpenAPI/GraphQL for contracts. Favor Nx workspace structure with `apps/` (web, mobile, services) and `packages/` (domain libraries, UI kit, agents, schema).
- **Patterns**: Domain-driven design for core domains (Asset, Inspection, Recommendation). Event-driven microservices with Temporal for orchestration and CQRS for read scalability. Metadata-driven rendering (JSON Schema + React JSON forms) but default to conversational/voice-first interactions mediated by agent flows. Frontend is organised as composable micro-frontends that can be built, tested, and deployed independently behind a shared shell.
- **Naming**: kebab-case for folders, camelCase for variables/functions, PascalCase for components/types, SNAKE_CASE for env vars. Prefix AI helper modules with `Ai` and metadata schemas with `md-`.
- **Code style**: ESLint + Prettier enforced. Keep functions <40 lines, prefer pure functions for calculations, document exports with TSDoc when logic is non-trivial. Use React Server Components for read-heavy pages, Suspense for async data.
- **AI models**: default to cutting-edge open or frontier foundation models (e.g., GPT-4.1/GPT-5 previews, Claude 3 Opus, Gemini Ultra, Llama/Mistral variants, Sora-equivalent vision) with clear evaluation criteria; document provenance, licensing, and fallback models in metadata.
- **UI components & visualization**: build on Tailwind + shadcn/ui primitives (including official layout blocks such as `sidebar-01`) and augment with best-in-class visualization stacks (Deck.gl, Kepler.gl, CesiumJS, Plotly, ECharts 5+, LightningChart, Observable Plot, Visx, XR/3D when relevant). No bespoke component libraries unless approved.
- **Theme system**: deliver a professional, minimalist layout with light/dark themes, a header toggle, and a primary palette selector defaulting to `#002060`, `#0070C0`, `#54BAA0`. Shared theme logic must be reusable across web and mobile. Treat the CSS variables in `apps/web/src/app/globals.css` and the palette runtime in `apps/web/src/components/theme-provider.tsx` as canonical—future agents should extend those tokens rather than redefining colours ad hoc.
- **Shared web/mobile UI**: centralize reusable React logic (components, hooks, state) in shared packages so both Next.js and Expo/React Native shells use the same codebase, with `*.web.tsx` / `*.native.tsx` wrappers only where platform-specific behavior is mandatory.
- **Cross-platform delivery**: mobile/desktop experiences ship via Expo EAS (iOS/Android), React Native Windows, and Tauri/Electron wrappers for offline-capable field tooling. Keep release pipelines ready for App Store, Google Play, Microsoft Store, and enterprise MDM distributions. Enforce independent build/test/deploy pipelines for each micro-frontend and microservice so they can scale and release on their own cadence.

## Testing / quality gates

- Unit tests for every domain service, utility, and React component with meaningful edge cases (multilingual speech transcripts, offline sync conflicts, role-based access checks).
- Contract tests for every external integration (SAP, CMMS, etc.) wrapped in Pact. Synthetic fixtures must cover competitor hierarchy mapping (facility → unit → system → asset).
- Integration tests for AI pipelines with deterministic fixtures (store canonical audio/video/image assets and transcripts). Ensure AI fallbacks exist (e.g., manual form fallback when speech model confidence < threshold).
- Performance/load tests via k6/Gatling for critical flows (inspection plan generation, anomaly detection).
- Security: SAST (Semgrep, CodeQL), DAST (OWASP ZAP, StackHawk), IaC scanning (tfsec, Checkov), container scanning (Trivy, Grype), dependency scanning (npm audit with curated allow list, osv-scanner). SOC2/FedRAMP controls need passing evidence with automated attestation trails.
- Tooling currency is mandatory: review and upgrade testing and scanning suites each quarter (or sooner) when cutting-edge releases provide measurable security or quality gains.

## Pull request / commit guidelines

- **Commit messages**: Conventional commits (`feat:`, `fix:`, `perf:`, `refactor:`, `sec:`, `build:`). Include ticket/reference ID when available.
- **PR titles**: `[scope] <type>: concise outcome` (e.g., `[platform] feat: add metadata schema compiler`). Summaries must list affected modules, risk level, and testing evidence.
- **Review expectations**: Provide design sketch or architecture note if change >200 LOC or introduces new domain concept. Attach Loom/Figma for UI changes. Every PR must include before/after screenshots or recordings for UX-impacting changes and AI evaluation metrics when pipelines change.
- **Definition of done**: Tests pass, documentation updated (README, ADR, metadata schemas), feature flagged if partial, rollout plan documented.

## Exec plan / special conventions

- `PLANS.md` holds the active execution plan for the current mission. Always refresh the goal, milestones, and status before starting work and update progress checkboxes as tasks complete.
- Log surprises, decisions, and risks in their respective sections during work sessions. Treat the exec plan as living documentation—update it instead of creating ad-hoc notes.
- Maintain the Work Breakdown Structure (WBS) tables in `PLANS.md`: assign owners, update statuses, and track metrics as slices advance.
- Every story-level task must deliver a production-ready, shippable feature slice (usable end-to-end), even if protected by a feature flag for staged rollout.
- A task is “done” only when all acceptance criteria, automated gates, security checks, and UX validations are signed off and the change is production-ready behind a toggle if necessary.

## Agent rules / constraints

- Work within the repo root unless explicitly authorized. Do not delete assets outside `apps/`, `packages/`, or `infra/` without approval.
- Prefer open-source libraries/frameworks that meet enterprise support requirements. Document any proprietary dependency with rationale.
- Continuously benchmark state-of-the-art AI models and upgrade pipelines when evaluations demonstrate material improvements while meeting compliance constraints.
- Treat each microservice and micro-frontend as an independently deployable unit: version APIs, maintain contract tests, and ensure rollbacks do not impact other modules.
- Keep all frameworks, testing/scanning toolchains, and visualization libraries on latest stable or sanctioned preview releases; schedule rolling upgrades in backlog to avoid version drift.
- Ensure mobile (iOS/Android) and desktop (Windows) packaging pipelines stay current with platform SDK requirements (Xcode, Android SDK, Windows SDK) and store compliance guidelines.
- Before implementing logic, ensure test scaffolding exists (happy path + edge). Never merge without running the relevant test suites locally or in CI.
- Maintain zero-trust posture: no hard-coded secrets, always use environment variables or secret managers. Sanitize logs and redact sensitive data.

## Known pitfalls & gotchas

- Offline-first sync is complex—use conflict resolution strategies (CRDTs or vector clocks) and test with unreliable networks.
- Multimodal AI pipelines can be non-deterministic; capture model versions and calibration data in metadata to ensure reproducibility.
- Legacy integration endpoints may throttle or return inconsistent hierarchies—cache metadata and validate against competitor schemas before ingestion.
- High-frequency releases require feature flag discipline; avoid long-lived toggles and implement kill switches for each module.

## Environment & secrets

- Local development uses `.env.local` files per app; never commit secrets. Production secrets live in HashiCorp Vault or AWS Secrets Manager with least-privilege policies.
- Cloud environments: dev/staging on shared cluster, production on isolated tenant-aware clusters with regional failover. Align configuration via Terraform + Terragrunt, and keep drift checks in CI.
- Store model weights or large assets in object storage (MinIO/S3). Track model provenance in the metadata registry to support audits (SOC2, FedRAMP).
