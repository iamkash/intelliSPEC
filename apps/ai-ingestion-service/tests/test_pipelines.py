from __future__ import annotations

from datetime import datetime
from typing import Iterable

import pytest

from ai_ingestion_service.config import IngestionConfig, StorageConfig
from ai_ingestion_service.metadata import NullObservationRecorder
from ai_ingestion_service.models import IngestionRequest
from ai_ingestion_service.pipelines.base import EmbeddingGenerator
from ai_ingestion_service.pipelines.documents import DocumentExtraction, DocumentParser, DocumentPipeline
from ai_ingestion_service.pipelines.speech import SpeechPipeline, SpeechTranscript, SpeechTranscriber
from ai_ingestion_service.pipelines.vision import DetectedObject, VisionAnalysis, VisionAnalyzer, VisionPipeline
from ai_ingestion_service.service import IngestionService
from ai_ingestion_service.storage import MemoryStorageClient
from ai_ingestion_service.vector_store import MemoryVectorStore


class DummyEmbedder(EmbeddingGenerator):
    def generate(self, *, text: str | None = None, vector: Iterable[float] | None = None) -> Iterable[float]:
        if text is not None:
            return [float(len(text))]
        if vector is not None:
            return vector
        raise ValueError("Expected text or vector")


class DummyClock:
    _tick = 1000

    def now_ms(self) -> int:
        self._tick += 10
        return self._tick


def _make_request(modality: str, payload: bytes) -> IngestionRequest:
    return IngestionRequest(
        request_id=f"{modality}-123",
        tenant_id="tenant-A",
        asset_id="asset-42",
        modality=modality,  # type: ignore[arg-type]
        capture_timestamp=datetime(2024, 1, 1, 12, 0, 0),
        source_uri="file:///tmp/fake",
        payload=payload,
        metadata={"content_type": "application/octet-stream"},
        labels={"facility": "alpha"},
        language="en",
    )


def test_speech_pipeline_invokes_transcriber_and_vector_store():
    storage = MemoryStorageClient()
    vectors = MemoryVectorStore()

    class DummyTranscriber(SpeechTranscriber):
        def transcribe(self, audio: bytes, *, language: str | None = None) -> SpeechTranscript:
            return SpeechTranscript(text="pipe inspection ok", confidence=0.92, language=language)

    pipeline = SpeechPipeline(
        storage,
        transcriber=DummyTranscriber(),
        embedder=DummyEmbedder(),
        vector_store=vectors,
        recorder=NullObservationRecorder(),
        clock=DummyClock(),
    )

    request = _make_request("speech", b"audiobytes")
    result = pipeline.process(request)

    assert result.status == "succeeded"
    assert any(artifact.kind == "transcript" for artifact in result.artifacts)
    assert result.metrics.confidence == pytest.approx(0.92)
    assert result.embedding_id is not None
    stored_transcript = storage.get(
        [artifact.uri.removeprefix("memory://") for artifact in result.artifacts if artifact.kind == "transcript"][0]
    )
    assert stored_transcript.decode("utf-8") == "pipe inspection ok"


def test_vision_pipeline_builds_observation_payload():
    storage = MemoryStorageClient()
    vectors = MemoryVectorStore()

    class DummyAnalyzer(VisionAnalyzer):
        def analyze(self, image: bytes) -> VisionAnalysis:
            return VisionAnalysis(
                detections=[
                    DetectedObject(label="corrosion", confidence=0.88, bbox=[0.1, 0.2, 0.3, 0.4])
                ],
                summary="Detected corrosion hotspot",
                heatmap_png=b"heatmap",
                thumbnail_png=b"thumb",
            )

    pipeline = VisionPipeline(
        storage,
        analyzer=DummyAnalyzer(),
        embedder=DummyEmbedder(),
        vector_store=vectors,
        recorder=NullObservationRecorder(),
        clock=DummyClock(),
    )

    request = _make_request("vision", b"image-bytes")
    result = pipeline.process(request)

    assert result.metrics.additional["detections"] == 1
    assert result.metrics.additional["max_confidence"] == pytest.approx(0.88, rel=1e-3)
    assert any(artifact.kind == "thumbnail" for artifact in result.artifacts)
    assert any(artifact.kind == "analysis" for artifact in result.artifacts)


def test_document_pipeline_supports_tables_and_embeddings():
    storage = MemoryStorageClient()
    vectors = MemoryVectorStore()

    class DummyParser(DocumentParser):
        def parse(self, document_bytes: bytes, *, language: str | None = None) -> DocumentExtraction:
            return DocumentExtraction(
                text="Inspection summary: no issues detected.",
                tables_json='[{"column": "value"}]',
                metadata={"author": "inspector-jane"},
            )

    pipeline = DocumentPipeline(
        storage,
        parser=DummyParser(),
        embedder=DummyEmbedder(),
        vector_store=vectors,
        recorder=NullObservationRecorder(),
        clock=DummyClock(),
    )

    request = _make_request("document", b"pdf-bytes")
    result = pipeline.process(request)

    assert len(result.artifacts) == 3  # raw + transcript + analysis
    assert result.metrics.additional["tables"] == 1
    assert any(artifact.kind == "analysis" for artifact in result.artifacts)


def test_ingestion_service_processes_registered_pipeline():
    config = IngestionConfig(
        storage=StorageConfig(kind="memory", bucket="unused", prefix="ingest"),
    )

    class DummyPipeline:
        def __init__(self) -> None:
            self.processed = False

        def process(self, request: IngestionRequest):
            self.processed = True
            return "ok"

    service = IngestionService(config, pipelines={"speech": DummyPipeline()})  # type: ignore[arg-type]
    request = _make_request("speech", b"x")

    result = service.process(request)
    assert result == "ok"


def test_ingestion_service_raises_for_missing_pipeline():
    config = IngestionConfig(
        storage=StorageConfig(kind="memory", bucket="unused", prefix="ingest"),
    )
    service = IngestionService(config, pipelines={})
    request = _make_request("speech", b"x")

    with pytest.raises(Exception):
        service.process(request)
