from __future__ import annotations

from datetime import datetime, timezone

from ai_ingestion_service.benchmark import run_benchmark


def test_run_benchmark_returns_metrics():
    payload = {
        "config": {
            "storage": {"kind": "memory", "bucket": "unused", "prefix": "bench"},
            "vector_store": {"kind": "memory", "enabled": True, "collection_name": "bench"},
        },
        "samples": [
            {
                "request": {
                    "request_id": "sample-1",
                    "tenant_id": "tenant",
                    "asset_id": "asset",
                    "modality": "speech",
                    "capture_timestamp": datetime.now(timezone.utc).isoformat(),
                    "source_uri": "file:///tmp/fake",
                    "payload": "616263",
                    "metadata": {"content_type": "audio/wav"},
                    "labels": {},
                },
                "expected": {"min_confidence": "0.0"},
            }
        ],
    }

    result = run_benchmark(payload)
    assert "mean_accuracy" in result
    assert result["sample_count"] == 1
