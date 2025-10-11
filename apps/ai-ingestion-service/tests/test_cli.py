from __future__ import annotations

import io
import json
from datetime import datetime, timezone

from ai_ingestion_service.cli import main


def test_cli_supports_stdin(monkeypatch, capsys, tmp_path):
    request = {
        "request_id": "speech-stdin",
        "tenant_id": "tenant-1",
        "asset_id": "asset-1",
        "modality": "speech",
        "capture_timestamp": datetime.now(timezone.utc).isoformat(),
        "source_uri": "file:///tmp/fake",
        "payload": "616263",  # hex for 'abc'
        "metadata": {"content_type": "audio/wav"},
        "labels": {},
    }
    config = {
        "storage": {"kind": "memory", "bucket": "unused", "prefix": "ingest"},
    }
    stdin_payload = {"config": config, "request": request}
    monkeypatch.setenv("AI_FABRIC_USE_WHISPER", "false")
    monkeypatch.setenv("AI_FABRIC_USE_SENTENCE_TRANSFORMERS", "false")
    monkeypatch.setenv("AI_FABRIC_USE_YOLO", "false")
    monkeypatch.setenv("AI_FABRIC_USE_UNSTRUCTURED", "false")
    monkeypatch.setattr(
        "sys.stdin",
        io.StringIO(json.dumps(stdin_payload)),
    )

    exit_code = main(["--stdin"])
    assert exit_code == 0

    output = json.loads(capsys.readouterr().out)
    assert output["status"] == "succeeded"
    assert output["request"]["request_id"] == "speech-stdin"
