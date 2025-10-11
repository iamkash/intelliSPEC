import { RunnableLambda } from "@langchain/core/runnables";
import { DynamicStructuredTool } from "langchain/tools";
import { z } from "zod";

import { GuardrailOutcome } from "./guardrails";
import { AiIngestionRequest, IngestionActivityResult } from "./types";

export interface ToolformerContext {
  runIngestion(request: AiIngestionRequest, guardrails: GuardrailOutcome): Promise<IngestionActivityResult>;
  elevate(outcome: GuardrailOutcome): Promise<IngestionActivityResult>;
  tools?: DynamicStructuredTool[];
}

export function buildToolformerRouter(context: ToolformerContext) {
  const ingestTool = new DynamicStructuredTool({
    name: "ingest_artifact",
    description: "Executes the approved ingestion pipeline",
    schema: z.object({
      request: z.any(),
      guardrails: z.any(),
    }),
    func: async ({ request, guardrails }) => context.runIngestion(request as AiIngestionRequest, guardrails as GuardrailOutcome),
  });

  const escalateTool = new DynamicStructuredTool({
    name: "escalate_manual_review",
    description: "Escalates ingestion to a human reviewer when guardrails trigger",
    schema: z.object({
      guardrails: z.any(),
    }),
    func: async ({ guardrails }) => context.elevate(guardrails as GuardrailOutcome),
  });

  const extraTools = context.tools ?? [];

  return RunnableLambda.from(async (outcome: GuardrailOutcome) => {
    if (outcome.decision === "allow") {
      return ingestTool.call({
        request: outcome.request,
        guardrails: outcome
      });
    }

    const escalationResult = await escalateTool.call({ guardrails: outcome });

    if (extraTools.length === 0) {
      return escalationResult;
    }

    const payload: Record<string, unknown> = {
      request: outcome.request,
      riskScore: outcome.riskScore
    };
    if (outcome.warnings?.length) {
      payload.warnings = outcome.warnings;
    }

    const integrations: Array<{ tool: string; result: unknown }> = [];
    for (const tool of extraTools) {
      const result = await tool.call({
        guardrails: outcome,
        payload
      });
      integrations.push({ tool: tool.name, result });
    }

    return {
      escalation: escalationResult,
      integrations
    };
  });
}
