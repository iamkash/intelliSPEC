#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import yaml from "js-yaml";

const rolesPath = join(process.cwd(), "infra", "keycloak", "roles.yaml");

async function main() {
  const raw = await readFile(rolesPath, "utf-8");
  const parsed = yaml.load(raw);
  if (!parsed || typeof parsed !== "object" || !parsed.roles) {
    throw new Error("roles.yaml missing roles definition");
  }

  const violations = [];
  for (const [roleName, config] of Object.entries(parsed.roles)) {
    if (!config.description) {
      violations.push(`${roleName}: missing description`);
    }
    const permissions = Array.isArray(config.permissions) ? config.permissions : [];
    for (const permission of permissions) {
      if (permission === "*" || permission.endsWith(".*")) {
        violations.push(`${roleName}: permission '${permission}' is too broad`);
      }
    }
  }

  if (violations.length > 0) {
    // eslint-disable-next-line no-console
    console.error("RBAC lint violations:\n" + violations.map((v) => ` - ${v}`).join("\n"));
    process.exit(1);
  }

  const secretPatterns = [/AKIA[0-9A-Z]{16}/, /secret_key\s*=\s*['\"]/i];
  const repoFiles = [
    ["tools", "keycloak", "provision-realms.ts"],
    ["infra", "terraform", "variables.tf"]
  ];

  for (const segments of repoFiles) {
    const filePath = join(process.cwd(), ...segments);
    const contents = await readFile(filePath, "utf-8");
    for (const pattern of secretPatterns) {
      if (pattern.test(contents)) {
        throw new Error(`Secret-looking value found in ${segments.join("/")}`);
      }
    }
  }

  // eslint-disable-next-line no-console
  console.log("RBAC lint passed");
}

main().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error.message ?? error);
  process.exit(1);
});
