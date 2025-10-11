from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable, Protocol

from ..models import IngestionRequest
from .base import ArtifactPayload, BasePipeline, EmbeddingGenerator, PipelineOutput


@dataclass
class DocumentExtraction:
    text: str
    tables_json: str | None = None
    metadata: dict[str, str] | None = None


class DocumentParser(Protocol):
    def parse(self, document_bytes: bytes, *, language: str | None = None) -> DocumentExtraction:
        ...


class DocumentPipeline(BasePipeline):
    """Document ingestion pipeline leveraging Unstructured-compatible parsers."""

    def __init__(
        self,
        storage,
        *,
        parser: DocumentParser,
        embedder: EmbeddingGenerator | None,
        vector_store,
        recorder,
        clock=None,
    ) -> None:
        super().__init__(storage, vector_store=vector_store, recorder=recorder, clock=clock)
        self._parser = parser
        self._embedder = embedder

    def _run_pipeline(self, request: IngestionRequest, raw_payload: bytes) -> PipelineOutput:
        extraction = self._parser.parse(raw_payload, language=request.language)

        processed_artifacts = [
            ArtifactPayload(
                kind="transcript",
                data=extraction.text.encode("utf-8"),
                content_type="text/plain; charset=utf-8",
            )
        ]
        if extraction.tables_json:
            processed_artifacts.append(
                ArtifactPayload(
                    kind="analysis",
                    data=extraction.tables_json.encode("utf-8"),
                    content_type="application/json",
                )
            )

        embedding: Iterable[float] | None = None
        if self._embedder and extraction.text.strip():
            embedding = self._embedder.generate(text=extraction.text)

        metrics = {
            "chars": len(extraction.text),
            "tables": 1 if extraction.tables_json else 0,
        }

        observation_payload = {
            "metadata": extraction.metadata or {},
        }

        return PipelineOutput(
            processed_artifacts=processed_artifacts,
            embedding=embedding,
            metrics=metrics,
            observation_payload=observation_payload,
        )
