from __future__ import annotations

import json
from abc import ABC, abstractmethod
from typing import Any, Mapping, Optional

import requests


class ObservationRecorder(ABC):
    """Interface for publishing ingestion results to downstream services."""

    @abstractmethod
    def record(self, payload: Mapping[str, Any]) -> str:
        """Persist observation metadata and return the resulting identifier."""


class NullObservationRecorder(ObservationRecorder):
    """No-op recorder used for tests and local prototypes."""

    def record(self, payload: Mapping[str, Any]) -> str:
        return "observation:noop"


class HttpObservationRecorder(ObservationRecorder):
    """Posts ingestion metadata to the metadata registry REST API."""

    def __init__(self, base_url: str, *, api_key: Optional[str] = None) -> None:
        self._base_url = base_url.rstrip("/")
        self._api_key = api_key

    def record(self, payload: Mapping[str, Any]) -> str:
        headers = {"Content-Type": "application/json"}
        if self._api_key:
            headers["Authorization"] = f"Bearer {self._api_key}"
        response = requests.post(
            f"{self._base_url}/api/v1/observations",
            data=json.dumps(payload),
            headers=headers,
            timeout=30,
        )
        response.raise_for_status()
        data = response.json()
        return str(data.get("id", ""))
