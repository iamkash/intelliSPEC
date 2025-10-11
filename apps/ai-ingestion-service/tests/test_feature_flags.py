from __future__ import annotations

from ai_ingestion_service.feature_flags import FeatureFlags


def test_feature_flags_default_false(monkeypatch):
    monkeypatch.delenv("AI_FABRIC_USE_WHISPER", raising=False)
    flags = FeatureFlags.from_env()
    assert not flags.use_whisper
    assert not flags.use_yolo
    assert not flags.use_unstructured
    assert not flags.use_sentence_transformers


def test_feature_flags_truthy(monkeypatch):
    monkeypatch.setenv("AI_FABRIC_USE_WHISPER", "true")
    monkeypatch.setenv("AI_FABRIC_USE_SENTENCE_TRANSFORMERS", "1")
    flags = FeatureFlags.from_env()
    assert flags.use_whisper
    assert flags.use_sentence_transformers
