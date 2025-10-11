# AI Ingestion Worker & Temporal Integration Guide

This guide details how to run the AI ingestion worker, wire Temporal activities to the Python
pipelines, and manage feature flags for production deployments.

## Architecture recap

```
┌──────────────────────────────┐
│  Temporal Workflow (metadata)│
└──────────────┬───────────────┘
               │ taskQueue: ai-ingestion
               ▼
┌──────────────────────────────┐
│  @intellispec/ai-ingestion-  │
│  worker (TypeScript)         │
│  - LangChain guardrails      │
│  - Toolformer router         │
│  - MCP sandbox tools         │
└──────────────┬───────────────┘
               │ invokePythonModule()
               ▼
┌──────────────────────────────┐
│  ai-ingestion-service (Python)│
│  - Speech/Vision/Document     │
│    pipelines                  │
│  - MinIO/S3 storage           │
│  - Milvus vector store        │
│  - Metadata recorder          │
└──────────────────────────────┘
```

## Prerequisites

1. **Install Node dependencies**
   ```bash
   pnpm install
   ```
2. **Install Python service with extras** (speech, vision, documents, embeddings)
   ```bash
   python3 -m pip install -e "apps/ai-ingestion-service[speech,vision,documents,vector]"
   ```
3. Ensure Temporal, Kafka (optional), MinIO/S3, and Milvus endpoints are reachable from the worker.

## Key environment variables

Add the following to `.env` (see `.env.example` for defaults):

```ini
# Feature toggles
AI_FABRIC_USE_WHISPER=true
AI_FABRIC_USE_YOLO=true
AI_FABRIC_USE_UNSTRUCTURED=true
AI_FABRIC_USE_SENTENCE_TRANSFORMERS=true

# Storage
AI_STORAGE_BUCKET=intellispec-artifacts
AI_STORAGE_PREFIX=raw
AI_STORAGE_ENDPOINT=http://minio:9000
AI_STORAGE_ACCESS_KEY=...
AI_STORAGE_SECRET_KEY=...

# Vector store
MILVUS_HOST=milvus
MILVUS_PORT=19530
MILVUS_COLLECTION=intellispec_observations

# MCP tool configuration
AI_INGESTION_TOOL_CONFIG=/etc/intellispec/mcp-tools.json
```

## Running locally

```bash
# Terminal 1: Temporal + dependencies (docker-compose)
docker compose up temporal minio milvus node-exporter prometheus grafana -d

# Terminal 2: AI ingestion worker
pnpm --filter @intellispec/ai-ingestion-worker build
pnpm --filter @intellispec/ai-ingestion-worker start

# Terminal 3 (optional): Kafka listener
pnpm --filter @intellispec/ai-ingestion-worker start:listener
```

The worker reads the `.env` file, establishes guardrails, and listens to the `ai-ingestion` task queue.

## Toolformer / MCP configuration

Define sandbox tools in JSON and supply the path via `AI_INGESTION_TOOL_CONFIG`. Example:

```json
[
  {
    "name": "create_ticket",
    "description": "Escalate guardrail violations to ServiceNow",
    "endpoint": "https://servicenow.example.com/hooks/intellispec",
    "method": "POST",
    "headers": { "Authorization": "Bearer ${SERVICENOW_TOKEN}" },
    "includeGuardrails": true
  }
]
```

The worker automatically registers these tools, ensuring escalations run after guardrail failures.

## Temporal workflow integration

The metadata ingestion workflow (`packages/workflows/src/ai-ingestion.workflow.ts`) triggers the
`ingestArtifact` activity. Provide the ingestion configuration JSON (`AI_INGESTION_CONFIG_JSON`) to the worker so the Python service receives storage/vector endpoints.

Example JSON payload:

```json
{
  "storage": {
    "kind": "s3",
    "bucket": "intellispec-artifacts",
    "prefix": "raw",
    "endpoint_url": "http://minio:9000",
    "access_key": "${MINIO_ACCESS}",
    "secret_key": "${MINIO_SECRET}"
  },
  "vector_store": {
    "kind": "milvus",
    "collection_name": "intellispec_observations",
    "host": "milvus",
    "port": 19530,
    "secure": false
  }
}
```

## Production rollout checklist

1. **Secrets**: load MinIO/S3 keys, Milvus credentials, and MCP tool tokens via your secret manager.
2. **Feature flags**: enable model extras only when the dependencies are installed (Whisper, YOLO, Unstructured, sentence-transformers).
3. **Monitoring**: keep Grafana alerts from `ai-benchmark-observability` enabled to track accuracy drift.
4. **Incidents**: ensure `AI_INGESTION_TOOL_CONFIG` points to a controlled path (e.g., `/etc/intellispec/mcp-tools.json`) with strict permissions.
5. **Scaling**: adjust `maxConcurrentWorkflowTaskExecutions` and add more worker pods for throughput.

With these steps complete, Milestone 4 ingestion, vectorization, and agent orchestration slices are production-ready.
