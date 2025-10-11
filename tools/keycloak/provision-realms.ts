#!/usr/bin/env ts-node
import { spawn } from "node:child_process";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { constants as fsConstants } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { scimAuditEventSchema, ScimAuditEvent } from "@intellispec/scim-audit";

type SupportedProvider = "workday" | "bamboohr" | "okta";

interface RealmConfig {
  name: string;
  realmFile: string;
  clients?: string[];
}

interface ProvisionOptions {
  serverUrl: string;
  username: string;
  password: string;
  realms: RealmConfig[];
  scim?: {
    provider: SupportedProvider;
    configFile: string;
  };
}

interface ReplayRange {
  start: string;
  end: string;
}

interface CliOptions {
  configPath: string;
  dryRun: boolean;
  idempotencyKey?: string;
  replayRange?: ReplayRange;
}

interface IdempotencyState {
  key?: string;
  file?: string;
  operations: ScimAuditEvent[];
  finalize(status: "success" | "failure", errorMessage?: string): Promise<void>;
}

interface RuntimeContext {
  cli: CliOptions;
  provision: ProvisionOptions;
  scimProvider: SupportedProvider | "none";
  idempotency: IdempotencyState;
}

interface CommandContext {
  operation: string;
  realm?: string;
  subject?: string;
  metadata?: Record<string, unknown>;
}

interface CommandOptions {
  continueOnError?: boolean;
  logEvent?: boolean;
}

interface CommandResult {
  stdout: string;
  stderr: string;
  code: number;
}

async function main(): Promise<void> {
  const cli = parseCliOptions(process.argv.slice(2));
  const raw = await readFile(cli.configPath, "utf-8");
  const options = JSON.parse(raw) as ProvisionOptions;

  const idempotency = await prepareIdempotency(cli);
  const runtime: RuntimeContext = {
    cli,
    provision: options,
    scimProvider: options.scim?.provider ?? "none",
    idempotency
  };

  try {
    await login(runtime);

    for (const realm of options.realms) {
      await importRealm(realm, runtime);
      if (realm.clients && realm.clients.length > 0) {
        for (const client of realm.clients) {
          await syncClient(realm.name, client, runtime);
        }
      }
    }

    if (options.scim) {
      await configureScim(options.scim, runtime);
    }

    await idempotency.finalize("success");
    // eslint-disable-next-line no-console
    console.log("Keycloak provisioning completed");
  } catch (error) {
    await idempotency.finalize("failure", error instanceof Error ? error.message : String(error));
    // eslint-disable-next-line no-console
    console.error("Keycloak provisioning failed", error);
    process.exit(1);
  }
}

function parseCliOptions(argv: string[]): CliOptions {
  const options: CliOptions = {
    configPath: "tools/keycloak/realms.dev.json",
    dryRun: process.env.SCIM_DRY_RUN === "true"
  };

  for (const arg of argv) {
    if (arg === "--dry-run") {
      options.dryRun = true;
      continue;
    }
    if (arg.startsWith("--config=")) {
      options.configPath = arg.split("=", 2)[1];
      continue;
    }
    if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    }
    if (arg.startsWith("--idempotency-key=")) {
      options.idempotencyKey = arg.split("=", 2)[1];
      continue;
    }
    if (arg.startsWith("--replay-range=")) {
      const value = arg.split("=", 2)[1];
      const [start, end] = value.split("/");
      if (!start || !end) {
        throw new Error("--replay-range must be in the form <start>/<end> (ISO8601 timestamps)");
      }
      if (Number.isNaN(Date.parse(start)) || Number.isNaN(Date.parse(end))) {
        throw new Error("Invalid --replay-range timestamps");
      }
      options.replayRange = { start, end };
      continue;
    }
    if (!arg.startsWith("--")) {
      options.configPath = arg;
    }
  }

  return options;
}

function printHelp(): void {
  // eslint-disable-next-line no-console
  console.log(`Usage: pnpm ts-node tools/keycloak/provision-realms.ts [options] [config.json]

Options:
  --config=<path>          Path to provisioning JSON (default tools/keycloak/realms.dev.json)
  --dry-run                Validate commands without mutating Keycloak
  --idempotency-key=<key>  Persist run metadata to prevent duplicate executions
  --replay-range=<start>/<end>  ISO8601 timestamps for replaying a failed window
  --help                   Show this message

Environment:
  SCIM_DRY_RUN=true        Alternative way to enable dry-run mode
  SCIM_PROVISION_STATE_DIR Override location for idempotency metadata`);
}

async function prepareIdempotency(cli: CliOptions): Promise<IdempotencyState> {
  const state: IdempotencyState = {
    key: cli.idempotencyKey,
    operations: [],
    finalize: async () => {}
  };

  if (!cli.idempotencyKey) {
    return state;
  }

  const stateDir = process.env.SCIM_PROVISION_STATE_DIR ?? join(homedir(), ".cache", "intellispec", "scim-provisioning");
  await mkdir(stateDir, { recursive: true });
  const stateFile = join(stateDir, `${cli.idempotencyKey}.json`);

  let exists = false;
  try {
    await access(stateFile, fsConstants.F_OK);
    exists = true;
  } catch {
    exists = false;
  }

  if (exists && !cli.replayRange) {
    throw new Error(`Idempotency key "${cli.idempotencyKey}" already used (state file: ${stateFile}). Provide a unique key or specify --replay-range to reapply.`);
  }

  state.file = stateFile;
  state.finalize = async (status, errorMessage) => {
    if (!state.key || cli.dryRun) {
      return;
    }

    const payload = {
      idempotencyKey: state.key,
      status,
      error: errorMessage ?? null,
      replayRange: cli.replayRange ?? null,
      completedAt: new Date().toISOString(),
      events: state.operations
    };

    await writeFile(stateFile, JSON.stringify(payload, null, 2));
  };

  return state;
}

async function login(runtime: RuntimeContext): Promise<void> {
  await runCommand(
    "./kcadm.sh",
    ["config", "credentials", "--server", runtime.provision.serverUrl, "--realm", "master", "--user", runtime.provision.username, "--password", runtime.provision.password],
    runtime,
    { operation: "cli-login", realm: "master", subject: runtime.provision.username },
    { logEvent: false }
  );
}

async function importRealm(realmConfig: RealmConfig, runtime: RuntimeContext): Promise<void> {
  const realmFilePath = resolve(process.cwd(), realmConfig.realmFile);
  const realmName = getRealmNameFromFile(realmFilePath);

  await runCommand(
    "./kcadm.sh",
    ["create", "realms", "-f", realmFilePath],
    runtime,
    {
      operation: "realm-import",
      realm: realmName,
      subject: realmName,
      metadata: { realmFile: realmConfig.realmFile }
    },
    { continueOnError: true }
  );

  await runCommand(
    "./kcadm.sh",
    ["update", `realms/${realmName}`, "-f", realmFilePath],
    runtime,
    {
      operation: "realm-sync",
      realm: realmName,
      subject: realmName,
      metadata: { realmFile: realmConfig.realmFile }
    }
  );
}

async function syncClient(realmName: string, clientFile: string, runtime: RuntimeContext): Promise<void> {
  const filePath = resolve(process.cwd(), clientFile);
  const clientConfig = JSON.parse(await readFile(filePath, "utf-8")) as { clientId: string };

  await runCommand(
    "./kcadm.sh",
    ["create", "clients", "-r", realmName, "-f", filePath],
    runtime,
    {
      operation: "client-provision",
      realm: realmName,
      subject: clientConfig.clientId,
      metadata: { clientFile }
    },
    { continueOnError: true }
  );

  const keycloakClientId = await getClientId(realmName, filePath, runtime);

  await runCommand(
    "./kcadm.sh",
    ["update", `clients/${keycloakClientId}`, "-r", realmName, "-f", filePath],
    runtime,
    {
      operation: "client-sync",
      realm: realmName,
      subject: clientConfig.clientId,
      metadata: { clientFile, keycloakClientId }
    }
  );
}

async function configureScim(scim: NonNullable<ProvisionOptions["scim"]>, runtime: RuntimeContext): Promise<void> {
  const configPath = resolve(process.cwd(), scim.configFile);
  const config = JSON.parse(await readFile(configPath, "utf-8")) as {
    realm: string;
    endpoint: string;
    token: string;
    syncIntervalMinutes: number;
  };

  const parentRealmId = await getRealmId(config.realm, runtime);

  await runCommand(
    "./kcadm.sh",
    [
      "create",
      "components",
      "-r",
      config.realm,
      "-s",
      `name=${scim.provider}-scim-provider`,
      "-s",
      "providerId=scim",
      "-s",
      "providerType=org.keycloak.storage.UserStorageProvider",
      "-s",
      `parentId=${parentRealmId}`,
      "-s",
      `config.endpoint=["${config.endpoint}"]`,
      "-s",
      `config.token=["${config.token}"]`,
      "-s",
      `config.syncInterval=["${config.syncIntervalMinutes}"]`
    ],
    runtime,
    {
      operation: "scim-configure",
      realm: config.realm,
      subject: scim.provider,
      metadata: {
        endpoint: config.endpoint,
        syncIntervalMinutes: config.syncIntervalMinutes
      }
    },
    { continueOnError: true }
  );
}

async function getClientId(realm: string, clientFile: string, runtime: RuntimeContext): Promise<string> {
  if (runtime.cli.dryRun) {
    return "dry-run-client";
  }

  const data = JSON.parse(await readFile(clientFile, "utf-8")) as { clientId: string };
  const output = await runCommand(
    "./kcadm.sh",
    ["get", "clients", "-r", realm, "--query", `clientId=${data.clientId}`, "--fields", "id"],
    runtime,
    {
      operation: "client-lookup",
      realm,
      subject: data.clientId
    },
    { logEvent: false }
  );

  const parsed = JSON.parse(output) as Array<{ id: string }>;
  if (!parsed[0]) {
    throw new Error(`Unable to find client ${data.clientId} in realm ${realm}`);
  }
  return parsed[0].id;
}

async function getRealmId(realm: string, runtime: RuntimeContext): Promise<string> {
  if (runtime.cli.dryRun) {
    return "dry-run-realm";
  }

  const output = await runCommand(
    "./kcadm.sh",
    ["get", "realms", "--fields", "id,realm"],
    runtime,
    {
      operation: "realm-lookup",
      realm,
      subject: realm
    },
    { logEvent: false }
  );

  const realms = JSON.parse(output) as Array<{ id: string; realm: string }>;
  const match = realms.find((item) => item.realm === realm);
  if (!match) {
    throw new Error(`Realm ${realm} not found`);
  }
  return match.id;
}

function getRealmNameFromFile(realmFile: string): string {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const json = require(realmFile);
  return json.realm;
}

async function runCommand(
  command: string,
  args: string[],
  runtime: RuntimeContext,
  context: CommandContext,
  options: CommandOptions = {}
): Promise<string> {
  const startedAt = Date.now();
  const logEvent = options.logEvent !== false;
  const commandLine = [command, ...args];
  const metadata: Record<string, unknown> = {
    ...(context.metadata ?? {}),
    command: commandLine,
    replayRange: runtime.cli.replayRange ?? null,
    idempotencyKey: runtime.cli.idempotencyKey ?? null
  };

  if (runtime.cli.dryRun) {
    if (logEvent) {
      await logAuditEvent(runtime, {
        operation: context.operation,
        realm: context.realm,
        subject: context.subject,
        status: "success",
        startedAt,
        metadata: {
          ...metadata,
          dryRun: true
        }
      });
    }
    return "";
  }

  const maxAttempts = 5;
  const baseDelayMs = 2000;
  const maxDelayMs = 60_000;
  let attempt = 0;
  let totalBackoff = 0;
  let lastError: Error | undefined;

  while (attempt < maxAttempts) {
    attempt += 1;
    const result = await execOnce(command, args);

    if (result.code === 0) {
      if (logEvent) {
        await logAuditEvent(runtime, {
          operation: context.operation,
          realm: context.realm,
          subject: context.subject,
          status: "success",
          startedAt,
          metadata: {
            ...metadata,
            retryCount: attempt - 1,
            backoffMs: totalBackoff,
            stderr: result.stderr || undefined
          }
        });
      }
      return result.stdout.trim();
    }

    const error = new Error(`Command failed (${commandLine.join(" ")}): ${result.stderr}`);

    if (options.continueOnError) {
      if (logEvent) {
        await logAuditEvent(runtime, {
          operation: context.operation,
          realm: context.realm,
          subject: context.subject,
          status: "warning",
          startedAt,
          metadata: {
            ...metadata,
            retryCount: attempt - 1,
            backoffMs: totalBackoff,
            error: error.message
          }
        });
      }
      return result.stdout.trim();
    }

    lastError = error;

    if (attempt >= maxAttempts) {
      break;
    }

    const backoff = Math.min(baseDelayMs * 2 ** (attempt - 1), maxDelayMs);
    const jitter = Math.floor(Math.random() * 250);
    const sleep = backoff + jitter;
    totalBackoff += sleep;
    await delay(sleep);
  }

  if (logEvent) {
    await logAuditEvent(runtime, {
      operation: context.operation,
      realm: context.realm,
      subject: context.subject,
      status: "error",
      startedAt,
      metadata: {
        ...metadata,
        retryCount: maxAttempts,
        backoffMs: totalBackoff,
        error: lastError?.message ?? "Unknown error"
      }
    });
  }

  throw lastError ?? new Error(`Command ${commandLine.join(" ")} failed`);
}

async function execOnce(command: string, args: string[]): Promise<CommandResult> {
  return new Promise<CommandResult>((resolve) => {
    const child = spawn(command, args, {
      stdio: ["ignore", "pipe", "pipe"],
      cwd: process.cwd()
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (data) => {
      stdout += data.toString();
    });
    child.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    child.on("exit", (code) => {
      resolve({
        stdout,
        stderr,
        code: code ?? 1
      });
    });
  });
}

async function logAuditEvent(
  runtime: RuntimeContext,
  params: {
    operation: string;
    realm?: string;
    subject?: string;
    status: "success" | "warning" | "error";
    startedAt: number;
    metadata?: Record<string, unknown>;
  }
): Promise<void> {
  const event = scimAuditEventSchema.parse({
    timestamp: new Date().toISOString(),
    realm: params.realm ?? "global",
    provider: runtime.scimProvider === "none" ? "internal" : runtime.scimProvider,
    operation: params.operation,
    subject: params.subject ?? params.realm ?? "system",
    status: params.status,
    latencyMs: Math.max(Date.now() - params.startedAt, 0),
    metadata: {
      ...(params.metadata ?? {}),
      dryRun: runtime.cli.dryRun,
      replayRange: runtime.cli.replayRange ?? null
    }
  });

  runtime.idempotency.operations.push(event);
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(event));
}

function delay(ms: number): Promise<void> {
  return new Promise((resolveDelay) => {
    setTimeout(resolveDelay, ms);
  });
}

main();
