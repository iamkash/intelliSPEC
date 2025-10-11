from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict

from .config import IngestionConfig
from .models import IngestionRequest
from .service import IngestionService


def _load_request_from_path(path: Path) -> IngestionRequest:
    payload = json.loads(path.read_text())
    return _load_request_from_mapping(payload)


def _load_config_from_path(path: Path) -> IngestionConfig:
    return IngestionConfig.model_validate_json(Path(path).read_text())


def _load_request_from_mapping(payload: Dict[str, Any]) -> IngestionRequest:
    if "payload" in payload and isinstance(payload["payload"], str):
        payload["payload"] = bytes.fromhex(payload["payload"])
    return IngestionRequest.model_validate(payload)


def _load_config_from_mapping(payload: Dict[str, Any]) -> IngestionConfig:
    return IngestionConfig.model_validate(payload)


def _read_json_source(source: str | None) -> Dict[str, Any]:
    if not source:
        return {}
    return json.loads(source)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Run an AI ingestion request using the local service.")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--request", help="Path to the ingestion request JSON payload.")
    group.add_argument("--stdin", action="store_true", help="Read both config and request from stdin.")
    parser.add_argument(
        "--config",
        help="Path to the ingestion configuration JSON file.",
    )
    parser.add_argument(
        "--config-json",
        help="Raw JSON string describing the ingestion configuration (overrides --config).",
    )
    parser.add_argument(
        "--request-json",
        help="Raw JSON string describing the ingestion request (overrides --request).",
    )
    args = parser.parse_args(argv)

    if args.stdin:
        stdin_payload = json.load(sys.stdin)
        config = _load_config_from_mapping(stdin_payload["config"])
        request = _load_request_from_mapping(stdin_payload["request"])
    else:
        if not args.config and not args.config_json:
            parser.error("Either --config or --config-json must be provided when not using --stdin.")
        if not args.request and not args.request_json:
            parser.error("Either --request or --request-json must be provided when not using --stdin.")
        config_payload = (
            _read_json_source(args.config_json) if args.config_json else json.loads(Path(args.config).read_text())
        )
        request_payload = (
            _read_json_source(args.request_json)
            if args.request_json
            else json.loads(Path(args.request).read_text())
        )
        config = _load_config_from_mapping(config_payload)
        request = _load_request_from_mapping(request_payload)

    service = IngestionService(config)
    service.bootstrap_from_flags()
    if not service._pipelines:  # pragma: no cover - CLI path uses plugin bootstrap
        raise SystemExit("No pipelines registered. Bootstrap defaults via application wiring.")
    result = service.process(request)
    print(json.dumps(result.model_dump(), indent=2, default=str))  # noqa: T201
    return 0


if __name__ == "__main__":  # pragma: no cover - CLI entry point
    sys.exit(main())
