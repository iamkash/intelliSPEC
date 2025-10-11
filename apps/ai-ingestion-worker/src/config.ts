import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

import { GuardrailConfig, IngestionActivityConfig } from "./types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../.." );
const defaultServiceDir = path.resolve(repoRoot, "apps/ai-ingestion-service");

const ActivitiesEnvSchema = z.object({
  ingestionConfigJson: z.string().optional(),
  ingestionConfigPath: z.string().optional(),
  pythonExecutable: z.string().optional(),
  serviceDir: z.string().optional(),
  featureFlagsJson: z.string().optional()
});

function readConfigSource(parsed: z.infer<typeof ActivitiesEnvSchema>): string {
  if (parsed.ingestionConfigJson) {
    return parsed.ingestionConfigJson;
  }
  if (parsed.ingestionConfigPath) {
    const resolved = path.isAbsolute(parsed.ingestionConfigPath)
      ? parsed.ingestionConfigPath
      : path.resolve(repoRoot, parsed.ingestionConfigPath);
    return fs.readFileSync(resolved, "utf-8");
  }
  throw new Error("AI_INGESTION_CONFIG_JSON or AI_INGESTION_CONFIG_PATH must be provided");
}

export function loadActivitiesConfig(): IngestionActivityConfig {
  const parsed = ActivitiesEnvSchema.parse({
    ingestionConfigJson: process.env.AI_INGESTION_CONFIG_JSON,
    ingestionConfigPath: process.env.AI_INGESTION_CONFIG_PATH,
    pythonExecutable: process.env.AI_INGESTION_PYTHON,
    serviceDir: process.env.AI_INGESTION_SERVICE_DIR,
    featureFlagsJson: process.env.AI_INGESTION_FEATURE_FLAGS
  });

  const ingestionConfig = JSON.parse(readConfigSource(parsed));
  const featureFlagsRaw = parsed.featureFlagsJson ? JSON.parse(parsed.featureFlagsJson) : {};
  const featureFlags = Object.fromEntries(
    Object.entries(featureFlagsRaw).map(([key, value]) => [key, String(value)])
  );
  const featureToggleEnvKeys = [
    "AI_FABRIC_USE_WHISPER",
    "AI_FABRIC_USE_YOLO",
    "AI_FABRIC_USE_UNSTRUCTURED",
    "AI_FABRIC_USE_SENTENCE_TRANSFORMERS"
  ];
  for (const key of featureToggleEnvKeys) {
    if (process.env[key] !== undefined && featureFlags[key] === undefined) {
      featureFlags[key] = String(process.env[key]);
    }
  }
  const guardrails = buildGuardrailConfig();

  return {
    ingestionConfig,
    pythonExecutable: parsed.pythonExecutable ?? process.env.AI_FABRIC_PYTHON ?? "python3",
    serviceDir: parsed.serviceDir ?? defaultServiceDir,
    featureFlags,
    guardrails
  };
}

const ListenerEnvSchema = z.object({
  kafkaBrokers: z.string().optional(),
  kafkaTopic: z.string().optional(),
  kafkaGroupId: z.string().optional(),
  temporalAddress: z.string().optional(),
  temporalNamespace: z.string().optional(),
  taskQueue: z.string().optional()
});

export interface ListenerConfig {
  brokers: string[];
  topic: string;
  groupId: string;
  temporalAddress: string;
  temporalNamespace: string;
  taskQueue: string;
}

export function loadListenerConfig(): ListenerConfig {
  const parsed = ListenerEnvSchema.parse({
    kafkaBrokers: process.env.AI_INGESTION_KAFKA_BROKERS,
    kafkaTopic: process.env.AI_INGESTION_KAFKA_TOPIC,
    kafkaGroupId: process.env.AI_INGESTION_KAFKA_GROUP,
    temporalAddress: process.env.TEMPORAL_ADDRESS,
    temporalNamespace: process.env.TEMPORAL_NAMESPACE,
    taskQueue: process.env.AI_INGESTION_TASK_QUEUE
  });

  const brokers = (parsed.kafkaBrokers ?? "")
    .split(",")
    .map((broker) => broker.trim())
    .filter(Boolean);

  if (brokers.length === 0) {
    throw new Error("AI_INGESTION_KAFKA_BROKERS must be provided");
  }

  return {
    brokers,
    topic: parsed.kafkaTopic ?? "intellispec.ai.ingestion",
    groupId: parsed.kafkaGroupId ?? "ai-ingestion-worker",
    temporalAddress: parsed.temporalAddress ?? "localhost:7233",
    temporalNamespace: parsed.temporalNamespace ?? "default",
    taskQueue: parsed.taskQueue ?? "ai-ingestion"
  };
}

function buildGuardrailConfig(): GuardrailConfig {
  const GuardrailEnvSchema = z.object({
    allowedModalities: z.string().optional(),
    allowedLanguages: z.string().optional(),
    blockedLabels: z.string().optional(),
    maxPayloadBytes: z.string().optional(),
    escalationRiskScore: z.string().optional(),
    requireSourceSignature: z.string().optional(),
    maxMetadataKeys: z.string().optional()
  });

  const raw = GuardrailEnvSchema.parse({
    allowedModalities: process.env.AI_INGESTION_ALLOWED_MODALITIES,
    allowedLanguages: process.env.AI_INGESTION_ALLOWED_LANGUAGES,
    blockedLabels: process.env.AI_INGESTION_BLOCKED_LABELS,
    maxPayloadBytes: process.env.AI_INGESTION_MAX_PAYLOAD_BYTES,
    escalationRiskScore: process.env.AI_INGESTION_ESCALATION_SCORE,
    requireSourceSignature: process.env.AI_INGESTION_REQUIRE_SIGNATURE,
    maxMetadataKeys: process.env.AI_INGESTION_MAX_METADATA_KEYS
  });

  const toList = (value: string | undefined, fallback: string[]): string[] => {
    if (!value) {
      return fallback;
    }
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  };

  const parseNumber = (value: string | undefined, fallback: number): number => {
    if (!value) {
      return fallback;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  };

  const requireSignature = (raw.requireSourceSignature ?? "").toLowerCase();

  return {
    allowedModalities: toList(raw.allowedModalities, ["speech", "vision", "document"]),
    allowedLanguages: toList(raw.allowedLanguages, ["en", "es", "pt"]),
    blockedLabels: toList(raw.blockedLabels, []),
    maxPayloadBytes: parseNumber(raw.maxPayloadBytes, 10 * 1024 * 1024),
    escalationRiskScore: raw.escalationRiskScore ? Number(raw.escalationRiskScore) : undefined,
    requireSourceSignature: ["1", "true", "yes", "on"].includes(requireSignature),
    maxMetadataKeys: raw.maxMetadataKeys ? Number(raw.maxMetadataKeys) : undefined
  };
}
