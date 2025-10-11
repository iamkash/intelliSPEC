from __future__ import annotations

import time
from dataclasses import dataclass
from typing import Any, Iterable, Mapping, Protocol

from ..metadata import ObservationRecorder
from ..models import ArtifactDescriptor, IngestionRequest, IngestionResult, PipelineMetrics
from ..storage import ObjectStorageClient
from ..vector_store import VectorRecord, VectorStoreClient


class EmbeddingGenerator(Protocol):
    """Generates embeddings from arbitrary modality representations."""

    def generate(self, *, text: str | None = None, vector: Iterable[float] | None = None) -> Iterable[float]:
        ...


class Clock(Protocol):
    def now_ms(self) -> int:
        ...


class DefaultClock:
    def now_ms(self) -> int:
        return int(time.time() * 1000)


@dataclass
class ArtifactPayload:
    kind: str
    data: bytes
    content_type: str | None = None


@dataclass
class PipelineOutput:
    processed_artifacts: list[ArtifactPayload]
    embedding: Iterable[float] | None
    metrics: Mapping[str, Any]
    observation_payload: Mapping[str, Any]


class BasePipeline:
    """Base class encapsulating storage + vector store orchestration."""

    def __init__(
        self,
        storage: ObjectStorageClient,
        *,
        vector_store: VectorStoreClient | None,
        recorder: ObservationRecorder | None,
        clock: Clock | None = None,
    ) -> None:
        self._storage = storage
        self._vector_store = vector_store
        self._recorder = recorder
        self._clock = clock or DefaultClock()

    def process(self, request: IngestionRequest) -> IngestionResult:
        started = self._clock.now_ms()
        raw_payload = request.payload
        if raw_payload is None:
            raw_payload = self._load_raw_payload(request)

        raw_key = self._build_object_key(request, suffix="raw")
        raw_uri = self._storage.put_bytes(
            raw_key,
            raw_payload,
            content_type=request.metadata.get("content_type"),
        )
        raw_checksum = self._storage.checksum(raw_payload)

        output = self._run_pipeline(request, raw_payload)

        artifacts: list[ArtifactDescriptor] = [
            ArtifactDescriptor(uri=raw_uri, kind="raw", content_type=request.metadata.get("content_type"))
        ]

        for artifact in output.processed_artifacts:
            key = self._build_object_key(request, suffix=artifact.kind)
            artifact_uri = self._storage.put_bytes(key, artifact.data, artifact.content_type)
            artifacts.append(
                ArtifactDescriptor(
                    uri=artifact_uri,
                    kind=artifact.kind,  # type: ignore[arg-type]
                    content_type=artifact.content_type,
                    byte_size=len(artifact.data),
                )
            )

        embedding_id = None
        if output.embedding is not None and self._vector_store:
            embedding_id = self._vector_store.upsert(
                VectorRecord(
                    embedding=output.embedding,
                    metadata={
                        "tenant_id": request.tenant_id,
                        "asset_id": request.asset_id,
                        "request_id": request.request_id,
                        **{f"label_{k}": v for k, v in request.labels.items()},
                    },
                    id_hint=request.request_id,
                )
            )

        recorded_observation_id = None
        if self._recorder:
            payload = {
                "tenantId": request.tenant_id,
                "assetId": request.asset_id,
                "requestId": request.request_id,
                "modality": request.modality,
                "artifacts": [artifact.model_dump() for artifact in artifacts],
                "metrics": dict(output.metrics),
                "labels": dict(request.labels),
                "metadata": dict(request.metadata),
                "observation": dict(output.observation_payload),
            }
            if embedding_id:
                payload["embeddingId"] = embedding_id
            recorded_observation_id = self._recorder.record(payload)

        finished = self._clock.now_ms()

        metrics = PipelineMetrics(
            processing_ms=finished - started,
            model_latency_ms=output.metrics.get("model_latency_ms"),
            confidence=output.metrics.get("confidence"),
            tokens=output.metrics.get("tokens"),
            additional={
                key: value
                for key, value in output.metrics.items()
                if key not in {"model_latency_ms", "confidence", "tokens"}
            },
        )

        return IngestionResult(
            request=request,
            artifacts=artifacts,
            metrics=metrics,
            recorded_observation_id=recorded_observation_id,
            embedding_id=embedding_id,
            raw_checksum=raw_checksum,
            status="succeeded",
        )

    def _load_raw_payload(self, request: IngestionRequest) -> bytes:
        from pathlib import Path
        from urllib.parse import urlparse

        parsed = urlparse(str(request.source_uri))
        if parsed.scheme in {"http", "https"}:
            import requests

            response = requests.get(str(request.source_uri), timeout=30)
            response.raise_for_status()
            return response.content
        if parsed.scheme in {"s3"}:
            raise NotImplementedError("Direct s3 uri loading is not implemented; provide payload")  # pragma: no cover
        return Path(parsed.path).read_bytes()

    def _build_object_key(self, request: IngestionRequest, *, suffix: str) -> str:
        capture_ts = request.capture_timestamp.strftime("%Y%m%dT%H%M%SZ")
        return f"{request.tenant_id}/{request.asset_id}/{capture_ts}/{request.request_id}-{suffix}"

    def _run_pipeline(self, request: IngestionRequest, raw_payload: bytes) -> PipelineOutput:
        raise NotImplementedError
