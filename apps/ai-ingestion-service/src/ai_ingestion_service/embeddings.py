from __future__ import annotations

from typing import Iterable

from .pipelines.base import EmbeddingGenerator


class SentenceTransformerEmbedder(EmbeddingGenerator):
    """Wrapper around sentence-transformers for text embeddings."""

    def __init__(self, model_name: str = "sentence-transformers/all-MiniLM-L6-v2") -> None:
        try:
            from sentence_transformers import SentenceTransformer  # type: ignore
        except ImportError as exc:  # pragma: no cover - only triggered when dependency missing
            raise RuntimeError(
                "sentence-transformers is required for SentenceTransformerEmbedder. "
                "Install with `pip install .[vector]`."
            ) from exc
        self._model = SentenceTransformer(model_name)

    def generate(self, *, text: str | None = None, vector: Iterable[float] | None = None) -> Iterable[float]:
        if text:
            return list(map(float, self._model.encode(text)))
        if vector:
            return vector
        raise ValueError("Either text or vector must be provided for embedding generation.")
