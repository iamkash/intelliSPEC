from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable, List, Protocol

from ..models import IngestionRequest
from .base import ArtifactPayload, BasePipeline, EmbeddingGenerator, PipelineOutput


@dataclass
class DetectedObject:
    label: str
    confidence: float
    bbox: list[float]  # [x1, y1, x2, y2]


@dataclass
class VisionAnalysis:
    detections: List[DetectedObject]
    summary: str
    heatmap_png: bytes | None = None
    thumbnail_png: bytes | None = None


class VisionAnalyzer(Protocol):
    def analyze(self, image: bytes) -> VisionAnalysis:
        ...


class VisionPipeline(BasePipeline):
    """Vision ingestion pipeline using YOLOv8/Segment Anything style analyzers."""

    def __init__(
        self,
        storage,
        *,
        analyzer: VisionAnalyzer,
        embedder: EmbeddingGenerator | None,
        vector_store,
        recorder,
        clock=None,
    ) -> None:
        super().__init__(storage, vector_store=vector_store, recorder=recorder, clock=clock)
        self._analyzer = analyzer
        self._embedder = embedder

    def _run_pipeline(self, request: IngestionRequest, raw_payload: bytes) -> PipelineOutput:
        analysis = self._analyzer.analyze(raw_payload)

        processed_artifacts: list[ArtifactPayload] = []
        if analysis.thumbnail_png:
            processed_artifacts.append(
                ArtifactPayload(
                    kind="thumbnail",
                    data=analysis.thumbnail_png,
                    content_type="image/png",
                )
            )
        if analysis.heatmap_png:
            processed_artifacts.append(
                ArtifactPayload(
                    kind="analysis",
                    data=analysis.heatmap_png,
                    content_type="image/png",
                )
            )

        embedding: Iterable[float] | None = None
        if self._embedder:
            embedding = self._embedder.generate(text=analysis.summary)

        metrics = {
            "detections": len(analysis.detections),
            "max_confidence": max((d.confidence for d in analysis.detections), default=0.0),
        }

        observation_payload = {
            "summary": analysis.summary,
            "detections": [
                {"label": det.label, "confidence": det.confidence, "bbox": det.bbox}
                for det in analysis.detections
            ],
        }

        return PipelineOutput(
            processed_artifacts=processed_artifacts,
            embedding=embedding,
            metrics=metrics,
            observation_payload=observation_payload,
        )
