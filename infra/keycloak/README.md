# Keycloak Realm Bootstrap

This directory contains realm templates and policy definitions for the intelliSPEC multi-tenant identity plane.

## Components

- `realm-intellispec.json` — Base realm configuration with client scopes, roles, and authentication flows aligned to Milestone 3 requirements.
- `roles.yaml` — RBAC manifest enumerating platform roles (`PlatformAdmin`, `TenantAdmin`, `Inspector`, `ReliabilityEngineer`, `Viewer`) with associated permissions.
- `policies/` — OPA/Rego policies enforcing fine-grained authorization (temporal workflow access, metadata mutation, AI tool usage).

## Provisioning

1. Deploy Keycloak via Terraform module (`infra/terraform/modules/keycloak`).
2. Import realm using Keycloak operator or `kcadm.sh`:

   ```bash
   ./kcadm.sh config credentials --server "$KEYCLOAK_URL" --realm master --user "$ADMIN_USER" --password "$ADMIN_PASSWORD"
   ./kcadm.sh create realms -f realm-intellispec.json
   ```

3. Apply OPA policies through OPAL or sidecar integration:

   ```bash
   opa run --server --addr :8181 policies/
   ```

4. Run the SCIM provisioning CLI (`pnpm ts-node tools/keycloak/provision-realms.ts`) for automated user onboarding — see `docs/platform/scim-provisioning-plan.md` for the full workflow.

## Audit Logging

- Realm events (login, admin operations) forward to Kafka topic `intellispec.identity.audit`.
- Session policies enforce MFA for privileged roles and require WebAuthn for PlatformAdmin operations.
