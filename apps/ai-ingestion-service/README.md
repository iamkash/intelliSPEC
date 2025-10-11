# AI Ingestion Service

The AI ingestion service executes multimodal pipelines that move raw inspection artifacts into durable
object storage, generate embeddings, and push enriched observations into the metadata registry. The
service is designed to run as a Temporal activity worker and can also be executed directly via the CLI
for local development.

## Features

- Speech, vision, and document pipelines with swappable model backends (Whisper, YOLOv8, Unstructured).
- Object storage abstraction targeting MinIO/S3 (bucket + prefix driven).
- Vector store adapter for Milvus with provenance metadata.
- Observation recorder interface to publish ingestion outcomes to the platform metadata API.
- Deterministic evaluation and benchmarking harness with Temporal-friendly reports.
- Optional Temporal worker + Kafka listener wiring for queue-driven ingestion.

## Getting started

```bash
cd apps/ai-ingestion-service
python -m venv .venv
source .venv/bin/activate
pip install -e .[dev]
pytest
```

## Running locally

Use the CLI to process an artifact payload:

```bash
python -m ai_ingestion_service.cli --stdin <<'JSON'
{
  "config": { "storage": { "kind": "memory", "bucket": "unused", "prefix": "demo" } },
  "request": {
    "request_id": "demo-1",
    "tenant_id": "tenant-a",
    "asset_id": "asset-42",
    "modality": "speech",
    "capture_timestamp": "2024-01-01T00:00:00Z",
    "source_uri": "file:///tmp/demo.wav",
    "payload": "68656c6c6f"
  }
}
JSON
```

Environment variables (or a `.env` file loaded via deployment tooling) provide runtime configuration for
S3/MinIO buckets, Milvus endpoints, and metadata API URLs.

## Feature flags

Model backends are toggled via environment variables so deployments can switch between lightweight stubs and
production-grade models:

- `AI_FABRIC_USE_WHISPER=true` — enable Whisper speech transcription (`pip install .[speech]`).
- `AI_FABRIC_USE_YOLO=true` — enable YOLOv8 vision analyzer (`pip install .[vision]`).
- `AI_FABRIC_USE_UNSTRUCTURED=true` — enable Unstructured document parsing (`pip install .[documents]`).
- `AI_FABRIC_USE_SENTENCE_TRANSFORMERS=true` — enable sentence-transformer embeddings (`pip install .[vector]`).

When the Temporal worker is launched, it automatically forwards any of the above environment variables to the
Python subprocess so real models boot without additional wiring.

## Benchmark harness

Run deterministic evaluation suites directly from Python or through the Temporal activity:

```bash
python -m ai_ingestion_service.benchmark --stdin <<'JSON'
{
  "config": { "storage": { "kind": "memory", "bucket": "unused", "prefix": "bench" } },
  "samples": [
    {
      "request": {
        "request_id": "sample-1",
        "tenant_id": "tenant",
        "asset_id": "asset",
        "modality": "speech",
        "capture_timestamp": "2024-01-01T00:00:00Z",
        "source_uri": "file:///tmp/demo.wav"
      },
      "expected": { "min_confidence": "0.5" }
    }
  ]
}
JSON
```

## Temporal worker wiring

The companion TypeScript worker in `apps/ai-ingestion-worker` launches Temporal activities that call into this
service. Provide the ingestion configuration JSON via `AI_INGESTION_CONFIG_JSON` and start the worker:

```bash
pnpm dev:ai-ingestion
```

Use `pnpm dev:ai-ingestion:listener` to run the Kafka listener that launches workflows for messages on
`AI_INGESTION_KAFKA_TOPIC` (default `intellispec.ai.ingestion`).
