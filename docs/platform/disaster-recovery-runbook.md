# Disaster Recovery Runbook — intelliSPEC Platform

Milestone 3 requires repeatable backup and restore procedures for the core platform stack. This runbook documents the playbooks, tooling, and quarterly drill cadence across services.

## Recovery Objectives

| Component | RPO | RTO | Notes |
| --------- | --- | --- | ----- |
| PostgreSQL (metadata, audit) | 15 minutes | 60 minutes | PITR via WAL-G snapshots stored in S3/MinIO. |
| MinIO (multimodal assets) | 1 hour | 90 minutes | Versioned buckets with lifecycle policies. |
| Keycloak | 30 minutes | 60 minutes | Nightly realm export + Vault-stored credentials. |
| Temporal | 15 minutes | 45 minutes | Cluster backup (DB + visibility store) and namespace data export. |
| Kafka/Redpanda | 15 minutes | 45 minutes | Topic mirroring to backup cluster; schema registry backup. |

## Tooling & Automation

- **Backups**: Managed via Terraform outputs feeding into `scripts/backup/` cron jobs (WAL-G for Postgres/Temporal, `mc mirror` for MinIO, `kcadm.sh` exports for Keycloak).
- **Storage**: All backups replicated to the disaster-recovery bucket `s3://intellispec-backup/<env>/<service>/`.
- **Secrets**: Vault transit keys sign backup manifests; restore processes validate signatures before apply.
- **Tracking**: GitHub Action `backup-verification.yml` runs checksum validation nightly and posts results to `#platform-ops`.

## Restore Playbooks

### PostgreSQL

1. Provision fresh instance (Terraform module `infra/terraform/modules/postgres`, set `restore_from_backup=true`).
2. Download latest WAL-G snapshot, apply WAL segments up to desired timestamp.
3. Run migrations (`pnpm --filter @intellispec/metadata-registry-service db:migrate`).
4. Smoke-test metadata API (`scripts/post-restore/verify-metadata.sh`) to confirm tenant isolation and schema presence.

### MinIO

1. Deploy MinIO Helm release with restore bucket mounted.
2. Use `mc mirror --overwrite` to copy objects into target environment.
3. Run `scripts/post-restore/verify-minio.sh` to validate asset checksums.

### Keycloak

1. Restore Postgres backing store using WAL-G.
2. Import last realm export: `kcadm.sh create realms -f backup/<timestamp>/realm.json`.
3. Execute SCIM replay: `pnpm ts-node tools/keycloak/provision-realms.ts --replay-range <start>/<end> --idempotency-key dr-${TIMESTAMP}`.

### Temporal

1. Restore default and visibility databases from backups.
2. Recreate namespaces via `tctl namespace register`.
3. Resume workers and confirm workflow history replay succeeds (`scripts/post-restore/verify-temporal.sh`).

### Kafka / Schema Registry

1. Bootstrap mirror cluster, sync topics using `kafka-mirror-maker2`.
2. Restore ACLs from Terraform state (`terraform apply -var use_backup_acls=true`).
3. Replay DLQ topics to ensure no data loss.

## Quarterly DR Drill

1. Schedule maintenance window in staging.
2. Execute full-stack restore following the steps above.
3. Capture metrics: time to restore, data loss, post-restore test results.
4. File ORR report in `docs/operations/dr-drills/<YYYYMM>.md` with lessons learned.

## Roles & Responsibilities

| Role | Responsibility |
| ---- | -------------- |
| Platform SRE | Lead DR drill, maintain backup automation. |
| IAM Lead | Validate Keycloak restore, SCIM replay, and tenant isolation. |
| Data Engineer | Validate MinIO checksum, update archival policies. |
| Workflow Engineer | Confirm Temporal workflow replay and Kafka topic integrity. |

## Open Actions

- Automate restore validation scripts in `scripts/post-restore/`.
- Integrate DR drill status into the reliability dashboard.
- Mirror backups to a secondary cloud region for geo-redundancy (roadmap Q3).
