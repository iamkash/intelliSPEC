# intelliSPEC Helm Charts

This directory contains application charts for deploying the metadata platform services alongside the shared Terraform baseline.

## Charts

| Chart | Purpose | Observability |
| ----- | ------- | ------------- |
| `metadata-registry` | Deploys the NestJS metadata registry API with configurable env/secrets. | Exposes a `ServiceMonitor` (Prometheus) when metrics are enabled. |
| `metadata-worker` | Deploys the Temporal metadata ingestion worker. | Publishes a `PodMonitor` for worker metrics when enabled. |

## Usage

```bash
helm upgrade --install metadata-registry ./infra/charts/metadata-registry \
  --namespace platform --create-namespace \
  --set image.repository=my-registry/metadata-registry-service \
  --set env[0].name=NODE_ENV --set env[0].value=production \
  --set envFrom[0].secretRef.name=metadata-database \
  --set envFrom[0].secretRef.optional=false \
  --set rolloutStrategy.rollingUpdate.maxUnavailable=0 \
  --set rolloutStrategy.rollingUpdate.maxSurge=1

helm upgrade --install metadata-worker ./infra/charts/metadata-worker \
  --namespace platform \
  --set taskQueue=metadata-ingestion \
  --set envFrom[0].secretRef.name=temporal-credentials \
  --set rolloutStrategy.rollingUpdate.maxUnavailable=0 \
  --set rolloutStrategy.rollingUpdate.maxSurge=1
```

Both charts default to enabling Prometheus scraping via ServiceMonitor/PodMonitor resources so that the existing kube-prometheus-stack picks up health metrics automatically.
