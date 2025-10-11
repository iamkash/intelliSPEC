#!/usr/bin/env node
import { promises as fs } from "node:fs";
import path from "node:path";

const DEFAULT_DATASET = "tools/fixtures/model-evaluations.json";
const DEFAULT_OUTPUT = "tools/output/model-upgrade-plan.json";

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const datasetPath = path.resolve(args.dataset ?? DEFAULT_DATASET);
  const outputPath = path.resolve(args.out ?? DEFAULT_OUTPUT);

  const raw = JSON.parse(await fs.readFile(datasetPath, "utf-8"));
  const now = new Date();

  const plans = raw.map((entry) => buildPlan(entry, now)).sort((a, b) => a.days_until_due - b.days_until_due);

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, JSON.stringify(plans, null, 2));

  const dueSoon = plans.filter((plan) => plan.days_until_due <= 0);

  if (dueSoon.length > 0) {
    console.warn("⚠️ Models requiring immediate benchmark:");
    dueSoon.forEach((plan) => {
      console.warn(` - ${plan.model} (last run ${plan.last_benchmark}, target ${plan.target_frequency_days}d)`);
    });
  } else {
    console.log("✅ All models within benchmark SLA");
  }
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

function buildPlan(entry, now) {
  const last = new Date(entry.last_benchmark);
  const targetDays = Number(entry.target_frequency_days ?? 30);
  const dueDate = new Date(last.getTime() + targetDays * 24 * 60 * 60 * 1000);
  const msRemaining = dueDate.getTime() - now.getTime();
  const daysUntilDue = Math.floor(msRemaining / (24 * 60 * 60 * 1000));

  return {
    model: entry.model,
    last_benchmark: entry.last_benchmark,
    target_frequency_days: targetDays,
    next_due: dueDate.toISOString(),
    days_until_due: daysUntilDue,
    baseline_accuracy: entry.baseline_accuracy ?? null,
  };
}

main().catch((error) => {
  console.error("Model upgrade check failed", error);
  process.exit(1);
});
