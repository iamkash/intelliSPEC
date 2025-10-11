# AI Benchmark Observability & Model Currency

This runbook describes how the AI ingestion benchmark outputs are surfaced to Grafana/Metabase and how
scheduled model upgrade checks are orchestrated.

## Pipeline overview

1. `pnpm bench:metrics` invokes the Python benchmark harness (`ai_ingestion_service.benchmark`) using the
   fixtures in `tools/fixtures/`. The helper script `tools/ai-benchmark-metrics.mjs` writes both Prometheus
   metrics (`tools/output/ai_benchmark.prom`) and a JSON history log (`tools/output/ai_benchmark.json`).
2. Prometheus scrapes the `.prom` file via node-exporter textfile collector, enabling Grafana dashboards to
   visualise mean accuracy and retrieval hit-rate trends per benchmark suite. Set the environment variable
   `AI_BENCHMARK_TEXTFILE_DIR=/var/lib/node_exporter/textfile_collector` (or your collector directory) so the
   export script writes directly to the scrape location.
3. Metabase ingests the JSON history (either via S3 upload or direct Git ingestion) to power analytics views
   for QA and product stakeholders. To override the history path, set `AI_BENCHMARK_HISTORY_PATH` (e.g., to a
   mounted `/data/ai_benchmark.json`). Each entry contains timestamp, suite, accuracy, hit-rate, and sample
   count so that trend lines and anomaly alerts can be configured.
4. `pnpm bench:model-check` evaluates model recertification windows using
   `tools/model-upgrade-check.mjs` + `tools/fixtures/model-evaluations.json`. The generated plan
   (`tools/output/model-upgrade-plan.json`) highlights models past their SLA, allowing the AI guild to
   schedule retraining or upgrade evaluations.

## Grafana integration

- Configure the node-exporter textfile directory to include `tools/output/ai_benchmark.prom` on CI agents. If
  the collector expects a specific directory, export `AI_BENCHMARK_TEXTFILE_DIR` before running
  `pnpm bench:metrics`.
- Import the dashboard JSON located in `docs/platform/dashboards/ai-benchmark-grafana.json` (to be created
  by the observability guild) and map it to the `ai_benchmark_*` metrics exported above.
- Alerts: create Grafana alert rules for `ai_benchmark_mean_accuracy < 0.85` and
  `ai_benchmark_retrieval_hit_rate < 0.75` with a 3-run window to detect regressions.

## Metabase integration

- Sync the JSON history file to the analytics warehouse (e.g., object storage bucket) and create an external
  table in the Bronze layer. The helper respects `AI_BENCHMARK_HISTORY_PATH`, allowing direct writes to a
  mounted dataset for ETL ingestion.
- The provided schema matches `[{ suite, timestamp, mean_accuracy, retrieval_hit_rate, sample_count }]`.
- Build Metabase pulses for product and compliance teams to receive weekly summaries.

## Scheduling & automation

- A scheduled GitHub Action (`.github/workflows/ai-benchmark.yml`) runs weekly on Mondays at 06:00 UTC.
  It executes both `pnpm bench:metrics` and `pnpm bench:model-check`, uploads the generated artifacts, and
  opens an issue automatically if any model violates the upgrade SLA.
- The action installs the AI ingestion service in editable mode to reuse the Python harness, ensuring parity
  with local execution.
- The model upgrade plan is also attached to the issue for rapid follow-up.

## Local usage

```bash
pnpm bench:metrics --suite staging --config ./tools/fixtures/ingestion-config.json --samples ./tools/fixtures/benchmark-samples.json
pnpm bench:model-check --dataset ./tools/fixtures/model-evaluations.json
```

Both commands update `tools/output/` artefacts, which can then be committed (for traceability) or published
via CI/CD pipelines.

## Operational rollout checklist

- Ensure the ingestion worker environments install the appropriate extras when feature flags are enabled:
  `pip install -e apps/ai-ingestion-service[speech,vision,documents,vector]`.
- Configure `AI_BENCHMARK_TEXTFILE_DIR` on the hosts running `pnpm bench:metrics` so the Prometheus
  textfile collector ingests the generated `.prom` artifact.
- Provide analytics with read access to the history file (override via `AI_BENCHMARK_HISTORY_PATH`) so
  Metabase dashboards stay in sync.
- When registering MCP/toolformer integrations, place the tool definition JSON in a secure path and point
  `AI_INGESTION_TOOL_CONFIG` to it. Each tool entry can target downstream sandboxes (ticketing, escalation
  bots) without code changes.
