from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable, List

from .pipelines.base import EmbeddingGenerator
from .vector_store import VectorStoreClient, VectorSearchResult


@dataclass
class RetrievalResult:
    id: str
    score: float
    metadata: dict[str, str]


class RetrievalOrchestrator:
    """Thin orchestration layer for semantic retrieval across modalities."""

    def __init__(self, vector_store: VectorStoreClient, embedder: EmbeddingGenerator | None) -> None:
        self._vector_store = vector_store
        self._embedder = embedder

    def query_text(self, text: str, *, top_k: int = 5) -> List[RetrievalResult]:
        if not self._embedder:
            raise RuntimeError("Embedding generator not configured; enable sentence-transformers flag.")
        vector = list(self._embedder.generate(text=text))
        matches = self._vector_store.search(vector, top_k=top_k)
        return [
            RetrievalResult(id=match.id, score=match.score, metadata=dict(match.metadata)) for match in matches
        ]

    def query_embedding(self, embedding: Iterable[float], *, top_k: int = 5) -> List[RetrievalResult]:
        matches = self._vector_store.search(list(embedding), top_k=top_k)
        return [
            RetrievalResult(id=match.id, score=match.score, metadata=dict(match.metadata)) for match in matches
        ]
