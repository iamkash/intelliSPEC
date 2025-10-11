from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable, Protocol

from ..models import IngestionRequest
from .base import ArtifactPayload, BasePipeline, EmbeddingGenerator, PipelineOutput


@dataclass
class SpeechTranscript:
    text: str
    confidence: float | None = None
    language: str | None = None
    raw_segments: list[dict] | None = None


class SpeechTranscriber(Protocol):
    def transcribe(self, audio: bytes, *, language: str | None = None) -> SpeechTranscript:
        ...


class SpeechPipeline(BasePipeline):
    """Speech ingestion pipeline using Whisper-compatible transcribers."""

    def __init__(
        self,
        storage,
        *,
        transcriber: SpeechTranscriber,
        embedder: EmbeddingGenerator | None,
        vector_store,
        recorder,
        clock=None,
    ) -> None:
        super().__init__(storage, vector_store=vector_store, recorder=recorder, clock=clock)
        self._transcriber = transcriber
        self._embedder = embedder

    def _run_pipeline(self, request: IngestionRequest, raw_payload: bytes) -> PipelineOutput:
        transcript = self._transcriber.transcribe(raw_payload, language=request.language)
        transcript_json = {
            "text": transcript.text,
            "confidence": transcript.confidence,
            "language": transcript.language,
            "segments": transcript.raw_segments or [],
        }
        processed_artifacts = [
            ArtifactPayload(
                kind="transcript",
                data=transcript_json["text"].encode("utf-8"),
                content_type="text/plain; charset=utf-8",
            ),
        ]

        embedding: Iterable[float] | None = None
        if self._embedder and transcript.text.strip():
            embedding = self._embedder.generate(text=transcript.text)

        metrics = {
            "confidence": transcript.confidence,
            "language": transcript.language,
        }

        observation_payload = {
            "transcript": transcript_json,
        }

        return PipelineOutput(
            processed_artifacts=processed_artifacts,
            embedding=embedding,
            metrics=metrics,
            observation_payload=observation_payload,
        )
