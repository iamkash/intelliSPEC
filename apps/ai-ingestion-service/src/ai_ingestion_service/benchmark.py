from __future__ import annotations

import argparse
import json
import sys
from typing import Any, Dict, List

from .bootstrap import build_embedder
from .config import IngestionConfig
from .evaluation import BenchmarkSample, EvaluationHarness
from .feature_flags import FeatureFlags
from .models import IngestionRequest
from .retrieval import RetrievalOrchestrator
from .service import IngestionService


def run_benchmark(payload: Dict[str, Any]) -> Dict[str, Any]:
    config = IngestionConfig.model_validate(payload["config"])
    raw_samples: List[Dict[str, Any]] = payload.get("samples", [])

    flags = FeatureFlags.from_env()
    service = IngestionService(config)
    service.bootstrap_from_flags(flags)
    embedder = build_embedder(flags)

    retrieval = None
    if service.vector_store and embedder:
        retrieval = RetrievalOrchestrator(service.vector_store, embedder)

    harness = EvaluationHarness(service, retrieval)
    samples = [
        BenchmarkSample(
            request=IngestionRequest.model_validate(sample["request"]),
            expected=sample.get("expected", {}),
            weight=sample.get("weight", 1.0),
        )
        for sample in raw_samples
    ]
    summary = harness.run(samples)
    return {
        "mean_accuracy": summary.mean_accuracy,
        "retrieval_hit_rate": summary.retrieval_hit_rate,
        "sample_count": len(summary.samples),
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Execute AI ingestion evaluation benchmarks.")
    parser.add_argument("--stdin", action="store_true", help="Read benchmark payload from stdin.")
    parser.add_argument("--payload", help="Inline JSON payload.")
    args = parser.parse_args(argv)

    if args.stdin:
        payload = json.load(sys.stdin)
    elif args.payload:
        payload = json.loads(args.payload)
    else:
        parser.error("Either --stdin or --payload must be provided.")
        return 1

    result = run_benchmark(payload)
    print(json.dumps(result, indent=2))  # noqa: T201
    return 0


if __name__ == "__main__":  # pragma: no cover - CLI entry point
    sys.exit(main())
