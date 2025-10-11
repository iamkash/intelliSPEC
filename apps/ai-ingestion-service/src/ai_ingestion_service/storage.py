from __future__ import annotations

import hashlib
import io
import os
from abc import ABC, abstractmethod
from typing import BinaryIO, Optional


def _ensure_buffer(data: bytes | BinaryIO) -> bytes:
    if isinstance(data, (bytes, bytearray)):
        return bytes(data)
    pos = data.tell()
    try:
        data.seek(0)
        return data.read()
    finally:
        data.seek(pos)


class ObjectStorageClient(ABC):
    """Abstract base for object storage implementations."""

    @abstractmethod
    def put_bytes(self, key: str, data: bytes | BinaryIO, content_type: str | None = None) -> str:
        """Persist raw bytes and return a URI-style reference."""

    def put_text(self, key: str, value: str, content_type: str = "text/plain; charset=utf-8") -> str:
        return self.put_bytes(key, value.encode("utf-8"), content_type)

    def checksum(self, data: bytes | BinaryIO) -> str:
        buffer = _ensure_buffer(data)
        return hashlib.sha256(buffer).hexdigest()


class MemoryStorageClient(ObjectStorageClient):
    """In-memory storage used for tests."""

    def __init__(self) -> None:
        self._store: dict[str, bytes] = {}

    def put_bytes(self, key: str, data: bytes | BinaryIO, content_type: str | None = None) -> str:
        buffer = _ensure_buffer(data)
        self._store[key] = buffer
        return f"memory://{key}"

    def get(self, key: str) -> bytes:
        return self._store[key]


class S3StorageClient(ObjectStorageClient):
    """Thin wrapper around boto3 to persist artifacts in MinIO/S3."""

    def __init__(
        self,
        bucket: str,
        prefix: str,
        *,
        endpoint_url: Optional[str] = None,
        access_key: Optional[str] = None,
        secret_key: Optional[str] = None,
        region: Optional[str] = None,
        secure: bool = True,
    ) -> None:
        try:
            import boto3  # type: ignore
        except ImportError as exc:  # pragma: no cover - exercised when boto3 missing
            raise RuntimeError("boto3 is required for S3StorageClient") from exc

        session = boto3.session.Session(
            aws_access_key_id=access_key or os.getenv("AWS_ACCESS_KEY_ID"),
            aws_secret_access_key=secret_key or os.getenv("AWS_SECRET_ACCESS_KEY"),
            region_name=region or os.getenv("AWS_DEFAULT_REGION"),
        )
        self._client = session.client(
            "s3",
            endpoint_url=endpoint_url,
            use_ssl=secure,
            config=boto3.session.Config(signature_version="s3v4"),
        )
        self._bucket = bucket
        self._prefix = prefix.strip("/")

    def put_bytes(self, key: str, data: bytes | BinaryIO, content_type: str | None = None) -> str:
        buffer = _ensure_buffer(data)
        object_key = f"{self._prefix}/{key}".lstrip("/")
        body = io.BytesIO(buffer)
        extra_args = {"ContentType": content_type} if content_type else None
        self._client.upload_fileobj(body, self._bucket, object_key, ExtraArgs=extra_args)
        return f"s3://{self._bucket}/{object_key}"
