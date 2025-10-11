import { RunnableLambda, RunnableSequence } from "@langchain/core/runnables";

import { AiIngestionRequest, AiIngestionRequestSchema, GuardrailConfig } from "./types";

export interface GuardrailOutcome {
  request: AiIngestionRequest;
  warnings: string[];
  decision: "allow" | "escalate";
  riskScore: number;
}

const DEFAULT_LANG = "en";

function toList(value: string[] | undefined, fallback: string[]): string[] {
  if (!value || value.length === 0) {
    return fallback;
  }
  return Array.from(new Set(value.map((item) => item.toLowerCase().trim()).filter(Boolean)));
}

export function buildGuardrailRunnable(config: GuardrailConfig): RunnableSequence<AiIngestionRequest, GuardrailOutcome> {
  const allowedModalities = toList(config.allowedModalities, ["speech", "vision", "document"]);
  const allowedLanguages = toList(config.allowedLanguages, [DEFAULT_LANG]);
  const blockedLabels = toList(config.blockedLabels, []);
  const maxPayloadBytes = config.maxPayloadBytes ?? 10 * 1024 * 1024;
  const riskThreshold = config.escalationRiskScore ?? 0.7;

  const parseInput = RunnableLambda.from((input: unknown) => {
    const parsed = AiIngestionRequestSchema.parse(input);
    return parsed;
  });

  const evaluate = RunnableLambda.from((request: AiIngestionRequest): GuardrailOutcome => {
    const warnings: string[] = [];
    let riskScore = 0;

    if (!allowedModalities.includes(request.modality)) {
      warnings.push(`Modality ${request.modality} is not permitted`);
      riskScore = Math.max(riskScore, 1);
    }

    const payloadBytes = computePayloadBytes(request);
    if (payloadBytes > maxPayloadBytes) {
      warnings.push(`Payload exceeds max size (${payloadBytes} > ${maxPayloadBytes})`);
      riskScore = Math.max(riskScore, 1);
    }

    const language = request.language?.toLowerCase() ?? DEFAULT_LANG;
    if (allowedLanguages.length > 0 && !allowedLanguages.includes(language)) {
      warnings.push(`Language ${language} not in allow list`);
      riskScore = Math.max(riskScore, 0.8);
    }

    if (config.requireSourceSignature && !request.metadata["sourceSignature"]) {
      warnings.push("Source signature missing");
      riskScore = Math.max(riskScore, 0.75);
    }

    const forbiddenLabels = Object.entries(request.labels)
      .filter(([key, value]) => blockedLabels.includes(key.toLowerCase()) || blockedLabels.includes(value.toLowerCase()))
      .map(([key, value]) => `${key}:${value}`);
    if (forbiddenLabels.length > 0) {
      warnings.push(`Blocked labels present: ${forbiddenLabels.join(",")}`);
      riskScore = Math.max(riskScore, 0.9);
    }

    if (config.maxMetadataKeys && Object.keys(request.metadata ?? {}).length > config.maxMetadataKeys) {
      warnings.push("Metadata key limit exceeded");
      riskScore = Math.max(riskScore, 0.6);
    }

    const decision = riskScore >= riskThreshold ? "escalate" : "allow";
    return {
      request,
      warnings,
      decision,
      riskScore,
    };
  });

  return RunnableSequence.from([parseInput, evaluate]);
}

function computePayloadBytes(request: AiIngestionRequest): number {
  if (request.payloadHex) {
    return Math.floor(request.payloadHex.length / 2);
  }
  if (request.payloadBase64) {
    const decoded = Buffer.from(request.payloadBase64, "base64");
    return decoded.byteLength;
  }
  return 0;
}
