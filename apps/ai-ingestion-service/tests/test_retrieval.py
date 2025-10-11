from __future__ import annotations

import pytest

from ai_ingestion_service.pipelines.base import EmbeddingGenerator
from ai_ingestion_service.retrieval import RetrievalOrchestrator
from ai_ingestion_service.vector_store import MemoryVectorStore, VectorRecord


class LengthEmbedder(EmbeddingGenerator):
    def generate(self, *, text: str | None = None, vector=None):
        if text is None:
            raise ValueError("Expected text")
        return [float(len(text)), 0.0]


def test_retrieval_query_text_returns_matches():
    store = MemoryVectorStore()
    store.upsert(VectorRecord(embedding=[5.0, 0.0], metadata={"id": "obs-1"}))
    orchestrator = RetrievalOrchestrator(store, embedder=LengthEmbedder())

    matches = orchestrator.query_text("hello")
    assert matches
    assert matches[0].metadata["id"] == "obs-1"


def test_retrieval_query_text_requires_embedder():
    store = MemoryVectorStore()
    orchestrator = RetrievalOrchestrator(store, embedder=None)

    with pytest.raises(RuntimeError):
        orchestrator.query_text("hello")
