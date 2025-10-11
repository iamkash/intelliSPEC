from __future__ import annotations

from datetime import datetime, timezone

from ai_ingestion_service.config import IngestionConfig, StorageConfig, VectorStoreConfig
from ai_ingestion_service.evaluation import BenchmarkSample, EvaluationHarness
from ai_ingestion_service.models import IngestionRequest
from ai_ingestion_service.pipelines.base import EmbeddingGenerator
from ai_ingestion_service.pipelines.documents import DocumentExtraction, DocumentParser
from ai_ingestion_service.pipelines.speech import SpeechTranscript, SpeechTranscriber
from ai_ingestion_service.pipelines.vision import VisionAnalysis, VisionAnalyzer
from ai_ingestion_service.retrieval import RetrievalOrchestrator
from ai_ingestion_service.service import IngestionService


class EvalTranscriber(SpeechTranscriber):
    def transcribe(self, audio: bytes, *, language: str | None = None) -> SpeechTranscript:
        return SpeechTranscript(text="benchmark transcript", confidence=0.95, language=language)


class StubVision(VisionAnalyzer):
    def analyze(self, image: bytes) -> VisionAnalysis:
        return VisionAnalysis(detections=[], summary="stub")


class StubParser(DocumentParser):
    def parse(self, document_bytes: bytes, *, language: str | None = None) -> DocumentExtraction:
        return DocumentExtraction(text="stub", tables_json=None, metadata=None)


class ConstantEmbedder(EmbeddingGenerator):
    def generate(self, *, text: str | None = None, vector=None):
        return [1.0, 0.0]


def build_service() -> IngestionService:
    config = IngestionConfig(
        storage=StorageConfig(kind="memory", bucket="unused", prefix="bench"),
        vector_store=VectorStoreConfig(kind="memory", enabled=True, collection_name="bench"),
    )
    service = IngestionService(config)
    service.bootstrap_default_pipelines(
        speech_transcriber=EvalTranscriber(),
        vision_analyzer=StubVision(),
        document_parser=StubParser(),
        embedder=ConstantEmbedder(),
    )
    return service


def test_evaluation_harness_scores_samples():
    service = build_service()
    retrieval = RetrievalOrchestrator(service._vector_store, embedder=None)  # type: ignore[attr-defined]
    harness = EvaluationHarness(service, retrieval)

    request = IngestionRequest(
        request_id="eval-1",
        tenant_id="tenant-a",
        asset_id="asset-1",
        modality="speech",
        capture_timestamp=datetime.now(timezone.utc),
        source_uri="file:///tmp/fake",
        payload=b"bytes",
        metadata={"content_type": "audio/wav"},
        labels={},
        language="en",
    )

    sample = BenchmarkSample(
        request=request,
        expected={"min_confidence": "0.9", "embedding": [1.0, 0.0]},
    )

    summary = harness.run([sample])

    assert summary.mean_accuracy == 1.0
    assert summary.retrieval_hit_rate >= 0.0
