# Metadata Worker

Temporal worker responsible for executing metadata ingestion workflows and forwarding events to Kafka.

## Usage

```bash
pnpm --filter @intellispec/workflows build
pnpm --filter @intellispec/metadata-worker start
```

### Required environment

| Variable | Description | Default |
| -------- | ----------- | ------- |
| `TEMPORAL_ADDRESS` | Temporal frontend address | `localhost:7233` |
| `TEMPORAL_NAMESPACE` | Temporal namespace | `default` |
| `TEMPORAL_TASK_QUEUE` | Task queue worker listens to | `metadata-ingestion` |
| `METADATA_SERVICE_URL` | Metadata registry HTTP endpoint | `http://localhost:5001` |
| `KAFKA_BROKERS` | Optional comma-separated broker list to emit events | — |

Set `KAFKA_SASL_*` and `KAFKA_SSL=true` for secure clusters.
