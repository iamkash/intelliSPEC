import { AiIngestionRequestSchema } from "./types";
import { invokePythonModule } from "./python-runner";
function serializeRequest(input) {
    const request = AiIngestionRequestSchema.parse(input);
    const payloadHex = request.payloadHex
        ?? (request.payloadBase64 ? Buffer.from(request.payloadBase64, "base64").toString("hex") : undefined);
    return {
        request_id: request.requestId,
        tenant_id: request.tenantId,
        asset_id: request.assetId,
        modality: request.modality,
        capture_timestamp: request.captureTimestamp,
        source_uri: request.sourceUri,
        payload: payloadHex,
        metadata: request.metadata,
        labels: request.labels,
        language: request.language,
    };
}
export function createAiIngestionActivities(config) {
    const featureEnv = Object.fromEntries(Object.entries(config.featureFlags ?? {}).map(([key, value]) => [key, String(value)]));
    const pythonOptions = {
        pythonExecutable: config.pythonExecutable,
        cwd: config.serviceDir,
        env: featureEnv,
    };
    return {
        async ingestArtifact(input) {
            const payload = {
                config: config.ingestionConfig,
                request: serializeRequest(input),
            };
            return invokePythonModule("ai_ingestion_service.cli", payload, pythonOptions);
        },
        async runBenchmark(input) {
            const payload = {
                config: config.ingestionConfig,
                samples: input.samples,
            };
            return invokePythonModule("ai_ingestion_service.benchmark", payload, pythonOptions);
        },
    };
}
