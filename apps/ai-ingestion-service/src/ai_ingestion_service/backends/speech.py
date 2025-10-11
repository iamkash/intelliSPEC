from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

from ..pipelines.speech import SpeechTranscript, SpeechTranscriber


@dataclass
class WhisperSpeechTranscriber(SpeechTranscriber):
    """Whisper-backed speech transcription."""

    model_name: str = "medium"
    device: str | None = None

    def __post_init__(self) -> None:
        try:
            import whisper  # type: ignore
        except ImportError as exc:  # pragma: no cover - runtime dependency
            raise RuntimeError(
                "openai-whisper is required for WhisperSpeechTranscriber. "
                "Install with `pip install .[speech]` or enable the feature flag after installing dependencies."
            ) from exc
        self._whisper = whisper.load_model(self.model_name, device=self.device)

    def transcribe(self, audio: bytes, *, language: str | None = None) -> SpeechTranscript:
        result = self._whisper.transcribe(audio, language=language)
        return SpeechTranscript(
            text=result.get("text", ""),
            confidence=result.get("confidence"),
            language=result.get("language", language),
            raw_segments=result.get("segments"),
        )


class StubSpeechTranscriber(SpeechTranscriber):
    """Lightweight fallback used when real models are disabled."""

    def transcribe(self, audio: bytes, *, language: Optional[str] = None) -> SpeechTranscript:
        text = f"[stub transcript length={len(audio)} bytes]"
        return SpeechTranscript(text=text, confidence=0.0, language=language, raw_segments=None)
