# Argo Rollouts Manifests

The manifests in this directory define canary strategies for the metadata services. They assume Istio traffic management with virtual services pointing to the Argo-managed services.

Apply via Argo CD or `kubectl`:

```bash
kubectl apply -f infra/argo/metadata-registry-rollout.yaml
kubectl apply -f infra/argo/metadata-worker-rollout.yaml
kubectl apply -f infra/argo/analysis-templates/metadata-registry-latency.yaml
kubectl apply -f infra/argo/analysis-templates/metadata-worker-throughput.yaml
```

Update the image tags to immutable digests prior to each rollout. Canary steps gradually increase traffic while allowing automated or manual promotions.

## Automated Analysis

- The `metadata-registry-latency` analysis template enforces p95 latency < 300 ms and error rate < 1% during canaries.
- The `metadata-worker-throughput` template tracks Temporal workflow failure rate < 2% and activity latency p95 < 1s.
- Rollouts reference the template via `analysis: templates` to gate promotion/rollback decisions.
- GitHub Actions workflow `argo-rollout-gate.yml` validates manifests and ensures the template exists before deployments proceed.
