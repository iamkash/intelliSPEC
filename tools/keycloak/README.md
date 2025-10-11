# Keycloak Provisioning CLI

Run `tools/keycloak/provision-realms.ts` to import realms and clients across environments:

```bash
pnpm ts-node tools/keycloak/provision-realms.ts tools/keycloak/realms.dev.json
```

Sensitive credentials come from environment variables (e.g., `KEYCLOAK_ADMIN_PASSWORD`). Each environment JSON references realm JSON and client manifests stored in this repo.

## Flags

- `--dry-run` (or `SCIM_DRY_RUN=true`) — validate without mutating Keycloak, still emitting audit events with `dryRun=true`.
- `--idempotency-key <id>` — persist run metadata under `~/.cache/intellispec/scim-provisioning/<id>.json` to avoid rerunning the same slice.
- `--replay-range <start>/<end>` — reapply events for an incident window (ISO8601 timestamps); requires an idempotency key.

Audit events conform to `packages/scim-audit/src/schema.ts` and can be piped directly to Kafka (see `docs/platform/scim-provisioning-plan.md` for end-to-end automation).
