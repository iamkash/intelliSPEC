import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");
const defaultServiceDir = path.resolve(repoRoot, "apps/ai-ingestion-service");
const ActivitiesEnvSchema = z.object({
    ingestionConfigJson: z.string().optional(),
    ingestionConfigPath: z.string().optional(),
    pythonExecutable: z.string().optional(),
    serviceDir: z.string().optional(),
    featureFlagsJson: z.string().optional()
});
function readConfigSource(parsed) {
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
export function loadActivitiesConfig() {
    const parsed = ActivitiesEnvSchema.parse({
        ingestionConfigJson: process.env.AI_INGESTION_CONFIG_JSON,
        ingestionConfigPath: process.env.AI_INGESTION_CONFIG_PATH,
        pythonExecutable: process.env.AI_INGESTION_PYTHON,
        serviceDir: process.env.AI_INGESTION_SERVICE_DIR,
        featureFlagsJson: process.env.AI_INGESTION_FEATURE_FLAGS
    });
    const ingestionConfig = JSON.parse(readConfigSource(parsed));
    const featureFlagsRaw = parsed.featureFlagsJson ? JSON.parse(parsed.featureFlagsJson) : {};
    const featureFlags = Object.fromEntries(Object.entries(featureFlagsRaw).map(([key, value]) => [key, String(value)]));
    return {
        ingestionConfig,
        pythonExecutable: parsed.pythonExecutable ?? process.env.AI_FABRIC_PYTHON ?? "python3",
        serviceDir: parsed.serviceDir ?? defaultServiceDir,
        featureFlags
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
export function loadListenerConfig() {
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
