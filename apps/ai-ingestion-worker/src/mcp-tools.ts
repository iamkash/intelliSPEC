import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DynamicStructuredTool } from "langchain/tools";
import { z } from "zod";

import { GuardrailOutcome } from "./guardrails";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "../../..");

const SandboxToolSchema = z.object({
  name: z.string(),
  description: z.string().default("Sandbox MCP tool"),
  endpoint: z.string().url(),
  method: z.enum(["GET", "POST"]).default("POST"),
  headers: z.record(z.string()).optional(),
  includeGuardrails: z.boolean().default(true)
});

type SandboxToolConfig = z.infer<typeof SandboxToolSchema>;

function resolveConfigPath(rawPath: string): string {
  if (path.isAbsolute(rawPath)) {
    return rawPath;
  }
  return path.resolve(repoRoot, rawPath);
}

function readToolConfig(): SandboxToolConfig[] {
  const configPath = process.env.AI_INGESTION_TOOL_CONFIG;
  if (!configPath) {
    return [];
  }

  const resolved = resolveConfigPath(configPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`AI tool config file not found at ${resolved}`);
  }

  const raw = fs.readFileSync(resolved, "utf-8");
  const parsed = JSON.parse(raw);
  const configs = z.array(SandboxToolSchema).parse(parsed);
  return configs;
}

async function invokeHttpTool(
  config: SandboxToolConfig,
  input: Record<string, unknown>,
  guardrails: GuardrailOutcome
): Promise<unknown> {
  const body: Record<string, unknown> = {
    tool: config.name,
    input
  };
  if (config.includeGuardrails) {
    body.guardrails = guardrails;
  }

  const response = await fetch(config.endpoint, {
    method: config.method,
    headers: {
      "content-type": "application/json",
      ...config.headers
    },
    body: config.method === "GET" ? undefined : JSON.stringify(body)
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Sandbox tool ${config.name} failed: ${response.status} ${text}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

export function loadSandboxTools(): DynamicStructuredTool[] {
  let configs: SandboxToolConfig[] = [];
  try {
    configs = readToolConfig();
  } catch (error) {
    throw error;
  }

  if (configs.length === 0) {
    return [];
  }

  return configs.map((config) => {
    const schema = z.object({
      guardrails: z.any(),
      payload: z.record(z.any()).optional()
    });

    return new DynamicStructuredTool({
      name: config.name,
      description: config.description,
      schema,
      func: async ({ guardrails, payload = {} }) => {
        return invokeHttpTool(config, payload, guardrails as GuardrailOutcome);
      }
    });
  });
}
