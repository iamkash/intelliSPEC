# Metadata Registry Service

NestJS/Fastify microservice exposing APIs for managing metadata hierarchies (facility → measurement) during Milestone 3.

## Commands

```bash
pnpm install
pnpm dev:metadata
```

### Tests

```bash
# Unit tests
pnpm --filter @intellispec/metadata-registry-service test

# Integration tests (requires Docker)
RUN_INTEGRATION_TESTS=true pnpm --filter @intellispec/metadata-registry-service test
```

## Configuration

| Variable | Description | Default |
| -------- | ----------- | ------- |
| `PORT` | Service port | `5001` |
| `HOST` | Bind host | `0.0.0.0` |
| `METADATA_REPOSITORY_DRIVER` | Overrides metadata repository driver (`memory` or `postgres`) | `memory` (dev) / `postgres` (non-dev) |
| `DATABASE_URL` | PostgreSQL connection string (required when driver=`postgres`) | — |
| `KAFKA_BROKERS` | Comma-separated broker list (`host:port`) to enable Kafka publishing | — |
| `KAFKA_CLIENT_ID` | Kafka client id | `metadata-registry` |
| `KAFKA_METADATA_TOPIC` | Topic for metadata change events | `intellispec.metadata.ingest` |
| `PROMETHEUS_METRICS` | When set to `false`, disables default metrics collection | `true` |

Run migrations when enabling PostgreSQL:

```bash
pnpm --filter @intellispec/metadata-registry-service db:migrate
```

Local development defaults to in-memory persistence, while staging/production automatically use PostgreSQL + Kafka when `DATABASE_URL`/`KAFKA_BROKERS` are provided.

## API Surface

| Endpoint | Method | Purpose |
| -------- | ------ | ------- |
| `/metadata/nodes` | `POST` | Create metadata nodes (facility → measurement) |
| `/metadata/nodes/:id` | `PUT` | Update metadata node attributes/mappings |
| `/metadata/nodes/:id` | `DELETE` | Remove metadata node |
| `/metadata/nodes/:id` | `GET` | Retrieve metadata node |
| `/metadata/nodes` | `GET` | List children filtered by `tenantId`, `parentId`, `type` |
| `/metadata/schemas` | `POST` | Register/overwrite metadata schema versions |
| `/metadata/schemas/:type` | `GET` | Fetch latest or specific schema version |
| `/metadata/mappings/competitor` | `POST` | Normalize competitor hierarchies (PCMS, SAP, Meridium, Cordant, Primavera, CMMS) |
| `/healthz` | `GET` | Service health probe for Kubernetes |
| `/metrics` | `GET` | Prometheus metrics (`metadata_registry_*`) |
