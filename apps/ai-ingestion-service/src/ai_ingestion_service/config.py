from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field, HttpUrl, PositiveInt


class StorageConfig(BaseModel):
    """Configuration for object storage persistence."""

    kind: Literal["s3", "memory"] = Field(
        "s3",
        description="Storage backend to use. 'memory' is reserved for tests.",
    )
    bucket: str = Field(..., description="Target bucket name for MinIO/S3 storage.")
    prefix: str = Field(
        "raw",
        description="Path prefix applied to all stored artifacts for the tenant scope.",
    )
    region: str | None = Field(
        default=None,
        description="Optional AWS-style region hint.",
    )
    endpoint_url: HttpUrl | None = Field(
        default=None,
        description="Optional explicit endpoint URL (useful when targeting MinIO).",
    )
    access_key: str | None = Field(default=None, description="Access key for object storage.")
    secret_key: str | None = Field(default=None, description="Secret key for object storage.")
    secure: bool = Field(
        default=True,
        description="Toggle HTTPS transport. Set to false when running against local MinIO without TLS.",
    )


class VectorStoreConfig(BaseModel):
    """Configuration for vector store integration."""

    enabled: bool = Field(
        default=True,
        description="Whether vector embedding persistence should be attempted.",
    )
    kind: Literal["milvus", "memory"] = Field(
        "milvus",
        description="Vector store backend to use. 'memory' is reserved for tests.",
    )
    collection_name: str = Field(
        "intellispec_observations",
        description="Target collection for embeddings.",
    )
    host: str = Field(default="localhost", description="Milvus host.")
    port: PositiveInt = Field(default=19530, description="Milvus port.")
    username: str | None = Field(default=None, description="Optional username for Milvus auth.")
    password: str | None = Field(default=None, description="Optional password for Milvus auth.")
    secure: bool = Field(
        default=False,
        description="Enable TLS transport when supported by the vector backend.",
    )


class MetadataRecorderConfig(BaseModel):
    """Configuration for feeding ingestion results back into the metadata registry."""

    enabled: bool = Field(default=True, description="Whether observations should be recorded.")
    base_url: HttpUrl = Field(
        ...,
        description="Metadata registry base URL.",
    )
    api_key: str | None = Field(default=None, description="Optional API key used for authentication.")


class IngestionConfig(BaseModel):
    """Aggregate configuration for the ingestion service."""

    storage: StorageConfig
    vector_store: Optional[VectorStoreConfig] = None
    metadata_recorder: Optional[MetadataRecorderConfig] = None
    default_language: str = Field(
        default="en",
        description="Language hint used by speech/document pipelines when no explicit locale is provided.",
    )

