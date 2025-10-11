from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict, Iterable, List, Sequence

from .models import IngestionRequest, IngestionResult
from .retrieval import RetrievalOrchestrator
from .service import IngestionService


@dataclass
class BenchmarkSample:
    """Single evaluation sample tying a request to expected metadata."""

    request: IngestionRequest
    expected: Dict[str, str]
    weight: float = 1.0


@dataclass
class SampleScore:
    sample: BenchmarkSample
    result: IngestionResult
    accuracy: float
    retrieval_hits: int = 0
    notes: List[str] = field(default_factory=list)


@dataclass
class EvaluationSummary:
    samples: Sequence[SampleScore]

    @property
    def mean_accuracy(self) -> float:
        if not self.samples:
            return 0.0
        values = [score.accuracy * score.sample.weight for score in self.samples]
        weights = [score.sample.weight for score in self.samples]
        return float(sum(values) / sum(weights))

    @property
    def retrieval_hit_rate(self) -> float:
        if not self.samples:
            return 0.0
        hits = sum(1 for score in self.samples if score.retrieval_hits > 0)
        return hits / len(self.samples)


class EvaluationHarness:
    """Executes benchmark suites and produces aggregate metrics."""

    def __init__(
        self,
        ingestion_service: IngestionService,
        retrieval: RetrievalOrchestrator | None = None,
    ) -> None:
        self._service = ingestion_service
        self._retrieval = retrieval

    def run(self, samples: Iterable[BenchmarkSample]) -> EvaluationSummary:
        scores: list[SampleScore] = []
        for sample in samples:
            result = self._service.process(sample.request)
            accuracy = self._compute_accuracy(sample, result)
            retrieval_hits = self._evaluate_retrieval(sample, result)
            scores.append(
                SampleScore(
                    sample=sample,
                    result=result,
                    accuracy=accuracy,
                    retrieval_hits=retrieval_hits,
                )
            )
        return EvaluationSummary(samples=scores)

    def _compute_accuracy(self, sample: BenchmarkSample, result: IngestionResult) -> float:
        if sample.request.modality == "speech":
            return self._score_transcript(sample, result)
        if sample.request.modality == "vision":
            return self._score_detections(sample, result)
        if sample.request.modality == "document":
            return self._score_document(sample, result)
        return 0.0

    def _score_transcript(self, sample: BenchmarkSample, result: IngestionResult) -> float:
        expected_min_conf = float(sample.expected.get("min_confidence", "0"))
        actual_conf = result.metrics.confidence or 0.0
        return 1.0 if actual_conf >= expected_min_conf else actual_conf / (expected_min_conf or 1.0)

    def _score_detections(self, sample: BenchmarkSample, result: IngestionResult) -> float:
        expected_count = int(sample.expected.get("detections", "0"))
        actual_count = int(result.metrics.additional.get("detections", 0))
        if expected_count == 0 and actual_count == 0:
            return 1.0
        return 1.0 if expected_count == actual_count else 0.0

    def _score_document(self, sample: BenchmarkSample, result: IngestionResult) -> float:
        expected_author = sample.expected.get("author")
        observed_author = result.request.metadata.get("author")
        if not expected_author:
            return 0.0
        return 1.0 if observed_author == expected_author else 0.0

    def _evaluate_retrieval(self, sample: BenchmarkSample, result: IngestionResult) -> int:
        if not self._retrieval or not result.embedding_id:
            return 0
        expected_embedding = sample.expected.get("embedding")
        if not expected_embedding:
            return 0
        matches = self._retrieval.query_embedding(embedding=expected_embedding, top_k=5)
        return len(matches)
