"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registry = void 0;
exports.initializeMetrics = initializeMetrics;
const prom_client_1 = require("prom-client");
const registry = new prom_client_1.Registry();
exports.registry = registry;
let metricsInitialized = false;
function initializeMetrics() {
    if (metricsInitialized) {
        return;
    }
    if (process.env.PROMETHEUS_METRICS === "false") {
        metricsInitialized = true;
        return;
    }
    (0, prom_client_1.collectDefaultMetrics)({
        register: registry,
        prefix: "metadata_registry_"
    });
    metricsInitialized = true;
}
//# sourceMappingURL=prometheus.registry.js.map