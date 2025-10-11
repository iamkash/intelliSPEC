# Argo Rollouts Deployment Strategy

To graduate Milestone 3 to production readiness we enforce progressive delivery with automated analysis using Argo Rollouts.

## Workflow

1. Build pipeline publishes container images and updates Helm values with immutable digests.
2. GitHub Action `argo-rollout-gate.yml` lints rollout and analysis manifests on every PR.
3. Argo CD syncs manifests to the cluster; Rollouts controller executes canary steps.
4. Analysis templates (`metadata-registry-latency`, `metadata-worker-throughput`) query Prometheus for latency, error rate, and Temporal workflow failures.
5. If metrics breach thresholds, Argo automatically aborts and rolls back to the stable replica set.

## Promotion Checklist

- Ensure Prometheus and service monitors are healthy before rollout.
- Provide change summary including expected traffic impact.
- Monitor Grafana dashboard `Platform / Canary Overview` during rollout.
- Post rollout status in `#release-updates` including metric screenshots and error budget impact.

## Rollback Procedure

- Run `kubectl argo rollouts undo rollout/metadata-registry-rollout --to-revision=<stable>`.
- Capture Prometheus snapshot and incident timeline for postmortem.
- Trigger `pnpm --filter @intellispec/metadata-registry test` to verify no regressions before reattempting rollout.

## Future Work

- Incorporate load testing (k6) as an analysis template metric.
- Automate change freeze based on error budget burn.
- Extend progressive delivery to additional services (AI workers, API gateway).
