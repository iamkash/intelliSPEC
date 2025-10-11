from __future__ import annotations

from abc import ABC
from dataclasses import dataclass
from typing import Any, Iterable, Mapping, Optional, Sequence


@dataclass
class VectorRecord:
    embedding: Iterable[float]
    metadata: Mapping[str, Any]
    id_hint: str | None = None


@dataclass
class VectorSearchResult:
    id: str
    score: float
    metadata: Mapping[str, Any]


class VectorStoreClient(ABC):
    """Abstract base for vector store integrations."""

    def upsert(self, record: VectorRecord) -> str:
        """Persist (or update) an embedding and return the unique identifier."""
        raise NotImplementedError

    def search(self, vector: Iterable[float], *, top_k: int = 5) -> Sequence[VectorSearchResult]:
        """Return nearest neighbours for a vector."""
        raise NotImplementedError


class MemoryVectorStore(VectorStoreClient):
    """Simple in-memory implementation used for tests."""

    def __init__(self) -> None:
        self._records: dict[str, VectorRecord] = {}
        self._counter = 0

    def upsert(self, record: VectorRecord) -> str:
        record_id = record.id_hint or f"rec-{self._counter}"
        self._counter += 1
        self._records[record_id] = record
        return record_id

    def get(self, record_id: str) -> VectorRecord:
        return self._records[record_id]

    def search(self, vector: Iterable[float], *, top_k: int = 5) -> Sequence[VectorSearchResult]:
        import math

        query = list(vector)
        scores: list[VectorSearchResult] = []
        for record_id, record in self._records.items():
            target = list(record.embedding)
            if len(query) != len(target):
                continue
            dot = sum(q * t for q, t in zip(query, target))
            query_norm = math.sqrt(sum(q * q for q in query)) or 1.0
            target_norm = math.sqrt(sum(t * t for t in target)) or 1.0
            cosine = dot / (query_norm * target_norm)
            scores.append(VectorSearchResult(id=record_id, score=cosine, metadata=record.metadata))
        scores.sort(key=lambda item: item.score, reverse=True)
        return scores[:top_k]


class MilvusVectorStore(VectorStoreClient):
    """Adapter for Milvus vector database."""

    def __init__(
        self,
        collection_name: str,
        *,
        host: str = "localhost",
        port: int = 19530,
        user: Optional[str] = None,
        password: Optional[str] = None,
        secure: bool = False,
    ) -> None:
        try:
            from pymilvus import Collection, connections  # type: ignore
        except ImportError as exc:  # pragma: no cover - executed only when pymilvus missing
            raise RuntimeError("pymilvus is required for MilvusVectorStore") from exc

        connections.connect(
            alias="default",
            host=host,
            port=port,
            user=user,
            password=password,
            secure=secure,
        )
        self._collection = Collection(collection_name)

    def upsert(self, record: VectorRecord) -> str:
        from pymilvus import MutationResult  # type: ignore

        mutation: MutationResult = self._collection.insert(
            [[*record.embedding], [dict(record.metadata)]]
        )
        return str(mutation.primary_keys[0])

    def search(self, vector: Iterable[float], *, top_k: int = 5) -> Sequence[VectorSearchResult]:
        from pymilvus import SearchResult  # type: ignore

        results: list[VectorSearchResult] = []
        search_result: Sequence[SearchResult] = self._collection.search(
            data=[list(vector)],
            anns_field="vector",
            param={"metric_type": "COSINE"},
            limit=top_k,
            output_fields=["metadata"],
        )
        for hit in search_result[0]:
            metadata = hit.entity.get("metadata") if hasattr(hit, "entity") else {}
            results.append(
                VectorSearchResult(
                    id=str(hit.id) if hasattr(hit, "id") else str(hit.pk),
                    score=float(hit.score),
                    metadata=metadata or {},
                )
            )
        return results
