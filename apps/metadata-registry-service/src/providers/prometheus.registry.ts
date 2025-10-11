import { collectDefaultMetrics, Registry } from "prom-client";

const registry = new Registry();

let metricsInitialized = false;

export function initializeMetrics(): void {
  if (metricsInitialized) {
    return;
  }

  if (process.env.PROMETHEUS_METRICS === "false") {
    metricsInitialized = true;
    return;
  }

  collectDefaultMetrics({
    register: registry,
    prefix: "metadata_registry_"
  });
  metricsInitialized = true;
}

export { registry };
