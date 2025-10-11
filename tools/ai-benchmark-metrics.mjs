#!/usr/bin/env node
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";

const DEFAULT_CONFIG = "tools/fixtures/ingestion-config.json";
const DEFAULT_SAMPLES = "tools/fixtures/benchmark-samples.json";
const DEFAULT_PROM = "tools/output/ai_benchmark.prom";
const DEFAULT_JSON = "tools/output/ai_benchmark.json";

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const suite = args.suite ?? "default";
  const python = args.python ?? "python3";

  const configPath = path.resolve(args.config ?? DEFAULT_CONFIG);
  const samplesPath = path.resolve(args.samples ?? DEFAULT_SAMPLES);
  const promOut = resolveMetricsPath(args.promOut, process.env.AI_BENCHMARK_TEXTFILE_DIR, DEFAULT_PROM);
  const jsonOut = resolveMetricsPath(args.jsonOut, process.env.AI_BENCHMARK_HISTORY_PATH, DEFAULT_JSON);

  const config = JSON.parse(await fs.readFile(configPath, "utf-8"));
  const samples = JSON.parse(await fs.readFile(samplesPath, "utf-8"));
  const payload = { config, samples };

  const result = await runBenchmark(python, payload);
  const timestamp = new Date().toISOString();

  await fs.mkdir(path.dirname(promOut), { recursive: true });
  await fs.mkdir(path.dirname(jsonOut), { recursive: true });

  const promLines = [
    "# HELP ai_benchmark_mean_accuracy Mean accuracy for AI ingestion benchmark",
    "# TYPE ai_benchmark_mean_accuracy gauge",
    `ai_benchmark_mean_accuracy{suite="${suite}"} ${result.mean_accuracy}`,
    "# HELP ai_benchmark_retrieval_hit_rate Retrieval hit rate for AI ingestion benchmark",
    "# TYPE ai_benchmark_retrieval_hit_rate gauge",
    `ai_benchmark_retrieval_hit_rate{suite="${suite}"} ${result.retrieval_hit_rate}`,
    "",
  ].join("\n");
  await fs.writeFile(promOut, promLines, "utf-8");

  let history = [];
  try {
    history = JSON.parse(await fs.readFile(jsonOut, "utf-8"));
    if (!Array.isArray(history)) {
      history = [];
    }
  } catch {
    history = [];
  }

  history.push({
    suite,
    timestamp,
    mean_accuracy: result.mean_accuracy,
    retrieval_hit_rate: result.retrieval_hit_rate,
    sample_count: result.sample_count,
  });
  await fs.writeFile(jsonOut, JSON.stringify(history, null, 2));

  console.log(`✅ Wrote AI benchmark metrics to ${promOut} and ${jsonOut}`);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (!key.startsWith("--")) continue;
    const value = argv[i + 1];
    args[key.slice(2)] = value;
    i += 1;
  }
  return args;
}

function resolveMetricsPath(cliValue, envDirOrFile, fallback) {
  if (cliValue) {
    return path.resolve(cliValue);
  }
  if (envDirOrFile) {
    if (envDirOrFile.endsWith(".prom") || envDirOrFile.endsWith(".json")) {
      return path.resolve(envDirOrFile);
    }
    return path.resolve(envDirOrFile, path.basename(fallback));
  }
  return path.resolve(fallback);
}

function runBenchmark(python, payload) {
  return new Promise((resolve, reject) => {
    const child = spawn(python, ["-m", "ai_ingestion_service.benchmark", "--stdin"], {
      cwd: path.resolve("apps/ai-ingestion-service"),
      stdio: ["pipe", "pipe", "pipe"],
      env: {
        ...process.env,
        PYTHONPATH: path.resolve("apps/ai-ingestion-service/src"),
      },
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (error) => reject(error));
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Benchmark process failed with code ${code}: ${stderr}`));
        return;
      }
      try {
        const parsed = JSON.parse(stdout);
        resolve(parsed);
      } catch (error) {
        reject(new Error(`Failed to parse benchmark output: ${(error).message}`));
      }
    });

    child.stdin.write(JSON.stringify(payload));
    child.stdin.end();
  });
}

main().catch((error) => {
  console.error("Benchmark metrics export failed", error);
  process.exit(1);
});
