# Milestone 4 — AI Fabric & Multimodal Services (Completion Details)

This document captures the concrete deliverables for each scope item under Milestone 4.

## 4.1 Ingestion pipelines (speech / vision / documents)
- Python ingestion service (`apps/ai-ingestion-service`) runs Whisper, YOLOv8/Segment Anything, and Unstructured pipelines with MinIO/S3 persistence (`config.py`, `pipelines/*`).
- Temporal worker (`apps/ai-ingestion-worker`) invokes the Python modules via `invokePythonModule`, passing tenant/storage/vector configuration derived from environment variables.
- Feature flags (`AI_FABRIC_USE_*`) enable/disable production models; `.env.example` seeds the defaults.
- Runbook: `docs/platform/ai-ingestion-worker.md` explains deployment, extras install, and Temporal queue wiring.

## 4.2 Vectorization & retrieval orchestration
- Milvus integration shipped via `vector_store.py` (Milvus adapter + memory fallback) with sentence-transformer embeddings behind `AI_FABRIC_USE_SENTENCE_TRANSFORMERS`.
- Retrieval orchestrator (`retrieval.py`) supports text and embedding queries; evaluation harness reuses it for scoring.
- `.env.example` documents Milvus host/port/collection settings to keep production configurations consistent.

## 4.3 Agent runtime + MCP tool registry
- LangChain guardrails + toolformer router (`apps/ai-ingestion-worker/src/guardrails.ts` & `toolformer.ts`) route decisions to ingestion or escalation tools.
- MCP/sandbox tools loaded from JSON via `loadSandboxTools` (`mcp-tools.ts`) and executed after guardrail escalation.
- Sample tool config (`tools/fixtures/tool-config.json`) and integration docs (`docs/platform/ai-toolformer-integration.md`) demonstrate production wiring.

## 4.4 Evaluation harness
- Evaluation harness (`evaluation.py`) and CLI (`benchmark.py`) deliver confidence scoring, human-in-the-loop hooks, and retrieval checks with unit tests (`tests/test_benchmark.py`, `test_cli.py`, `test_retrieval.py`).
- CLI supports JSON/stdin payloads for deterministic benchmarking.

## 4.5 Continuous benchmarking pipeline
- Prometheus/Metabase exporter (`tools/ai-benchmark-metrics.mjs`) respects `AI_BENCHMARK_TEXTFILE_DIR` + `AI_BENCHMARK_HISTORY_PATH` for deployment flexibility.
- Model SLA checker (`tools/model-upgrade-check.mjs`) with seeded production dataset (`tools/fixtures/model-evaluations.json`).
- GitHub Action (`.github/workflows/ai-benchmark.yml`) runs metrics + SLA checks weekly. Observability guides (`AI-BENCHMARK-SETUP.md`, `ai-benchmark-observability.md`) provide rollout instructions.

All sub-items in Milestone 4 are now production-ready and documented.
