# AI Toolformer & MCP Integration

The AI ingestion worker now wires LangChain guardrails into a toolformer router that can forward
non-compliant guardrail outcomes to downstream systems (ticketing, on-call bots, etc.).

## Feature overview

- Guardrails are evaluated prior to every Temporal activity invocation. Approved requests flow straight to
  the Python pipelines; escalations and side-effects can be handled by sandboxed tools.
- Additional tools are configured via JSON, allowing deployments to register MCP integrations without code
  changes.
- Requests and guardrail metadata are forwarded to tool endpoints when `includeGuardrails` is enabled, giving
  downstream services full context.

## Configuration

1. Create a tool configuration JSON file (see `tools/fixtures/tool-config.json` for an example). Each entry:
   ```json
   {
     "name": "create_ticket",
     "description": "Escalate guardrail violations to the incident queue",
     "endpoint": "https://example.com/hooks/incidents",
     "method": "POST",
     "headers": { "x-api-key": "replace-me" },
     "includeGuardrails": true
   }
   ```
   - `method` supports `GET` or `POST` (default `POST`).
   - `includeGuardrails` controls whether the full guardrail outcome is sent.
2. Set `AI_INGESTION_TOOL_CONFIG` to the absolute path of the JSON file on the worker host.
3. (Optional) Provide authentication headers through the `headers` map. Secrets should be sourced from your
   secret manager before launching the worker.
4. Restart the AI ingestion worker. The new tools are registered automatically and can be invoked by the
   toolformer router.

## Payload contract

When a tool is invoked, the worker sends a JSON payload:

```json
{
  "tool": "<name>",
  "input": { "request": { ... }, "riskScore": 0.92, "warnings": ["..."] },
  "guardrails": { "decision": "escalate", ... }
}
```

- `guardrails` is omitted when `includeGuardrails` is `false`.
- `input.request` mirrors the ingestion request that triggered the tool.

## Deployment checklist

- Validate connectivity to the sandboxed endpoints from the worker environment.
- Rotate API keys via the secret manager and inject them into the worker pod/VM before start-up.
- Monitor the worker logs for `Sandbox tool <name> failed` messages to catch misconfigurations early.
- Extend the Vitest suite with additional mocked tools if you add non-HTTP transports.
