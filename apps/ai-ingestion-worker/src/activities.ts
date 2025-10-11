import { RunnableSequence } from "@langchain/core/runnables";

import { buildGuardrailRunnable, GuardrailOutcome } from "./guardrails";
import { buildToolformerRouter } from "./toolformer";
import { loadSandboxTools } from "./mcp-tools";
import { AiIngestionRequest, AiIngestionRequestSchema, BenchmarkInput, IngestionActivityConfig, IngestionActivityResult } from "./types";
import { invokePythonModule } from "./python-runner";

function serializeRequest(input: AiIngestionRequest): Record<string, unknown> {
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

export function createAiIngestionActivities(config: IngestionActivityConfig) {
  const featureEnv = Object.fromEntries(
    Object.entries(config.featureFlags ?? {}).map(([key, value]) => [key, String(value)])
  );
  const pythonOptions = {
    pythonExecutable: config.pythonExecutable,
    cwd: config.serviceDir,
    env: {
      ...process.env,
      ...featureEnv,
    },
  };
  const guardrail: RunnableSequence<AiIngestionRequest, GuardrailOutcome> = buildGuardrailRunnable(
    config.guardrails
  );
  let sandboxTools = [];
  try {
    sandboxTools = loadSandboxTools();
  } catch (error) {
    throw error;
  }

  const toolformer = buildToolformerRouter({
    runIngestion: async (request, guardrails) => {
      const payload = {
        config: config.ingestionConfig,
        request: serializeRequest(request),
        guardrails: {
          risk_score: guardrails.riskScore,
          warnings: guardrails.warnings,
        },
      };

      const result = await invokePythonModule("ai_ingestion_service.cli", payload, pythonOptions);
      return result as IngestionActivityResult;
    },
    elevate: async (outcome) => {
      return {
        status: "escalated",
        riskScore: outcome.riskScore,
        warnings: outcome.warnings,
      } as IngestionActivityResult;
    },
    tools: sandboxTools,
  });

  return {
    async ingestArtifact(input: AiIngestionRequest): Promise<IngestionActivityResult> {
      const outcome = await guardrail.invoke(input);
      const result = await toolformer.invoke(outcome);
      return result as IngestionActivityResult;
    },

    async runBenchmark(input: BenchmarkInput) {
      const payload = {
        config: config.ingestionConfig,
        samples: input.samples,
      };
      return invokePythonModule("ai_ingestion_service.benchmark", payload, pythonOptions);
    },
  };
}
