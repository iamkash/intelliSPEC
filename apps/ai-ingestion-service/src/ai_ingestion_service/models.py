from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, Literal, Mapping, Optional

from pydantic import BaseModel, Field, HttpUrl


Modality = Literal["speech", "vision", "document"]


class ArtifactDescriptor(BaseModel):
    """Represents an artifact persisted by the ingestion pipeline."""

    uri: HttpUrl | str = Field(..., description="Location of the artifact (can be S3 URI or HTTPS URI).")
    kind: Literal["raw", "transcript", "analysis", "embedding", "thumbnail"] = Field(
        ...,
        description="Semantic type for consumers.",
    )
    content_type: str | None = Field(default=None, description="MIME type if known.")
    byte_size: int | None = Field(default=None, description="Size in bytes when known.")


class PipelineMetrics(BaseModel):
    """Key metrics describing pipeline execution."""

    processing_ms: int = Field(..., description="Total processing time in milliseconds.")
    model_latency_ms: int | None = Field(default=None, description="Model inference latency in ms.")
    confidence: float | None = Field(
        default=None,
        description="Confidence score reported by the underlying model (0..1).",
    )
    tokens: int | None = Field(default=None, description="Number of tokens generated/consumed.")
    additional: Dict[str, Any] = Field(default_factory=dict, description="Any additional metrics.")


class IngestionRequest(BaseModel):
    """Request payload describing a single ingestion task."""

    request_id: str = Field(..., description="Unique identifier for idempotency tracking.")
    tenant_id: str = Field(..., description="Tenant scope for persistence and metadata.")
    asset_id: str = Field(..., description="Target asset identifier.")
    modality: Modality = Field(..., description="Modality being processed.")
    capture_timestamp: datetime = Field(
        default_factory=datetime.utcnow,
        description="Timestamp when the asset was captured in the field.",
    )
    source_uri: HttpUrl | str = Field(
        ...,
        description="Location of the raw artifact (HTTPS/S3/file path).",
    )
    payload: Optional[bytes] = Field(
        default=None,
        description="Optional in-memory payload; bypasses fetching from source_uri when provided.",
    )
    metadata: Mapping[str, Any] = Field(
        default_factory=dict,
        description="Additional metadata describing the asset (e.g., inspector id, facility).",
    )
    labels: Mapping[str, str] = Field(default_factory=dict, description="Label taxonomy for downstream use.")
    language: str | None = Field(default=None, description="Language code hint for transcription/analysis.")


class IngestionResult(BaseModel):
    """Outcome of an ingestion pipeline run."""

    request: IngestionRequest
    artifacts: list[ArtifactDescriptor] = Field(
        default_factory=list,
        description="Artifacts that were persisted as part of this run.",
    )
    metrics: PipelineMetrics
    recorded_observation_id: str | None = Field(
        default=None,
        description="Identifier of the observation written to the metadata registry, when available.",
    )
    embedding_id: str | None = Field(
        default=None,
        description="Identifier of the embedding record stored in the vector database, when available.",
    )
    raw_checksum: str | None = Field(default=None, description="Checksum of the raw artifact for auditing.")
    status: Literal["succeeded", "failed"] = Field(default="succeeded", description="Overall status.")
    errors: list[str] = Field(default_factory=list, description="Any human-readable error messages.")

