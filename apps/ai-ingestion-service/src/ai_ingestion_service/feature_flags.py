from __future__ import annotations

import os
from dataclasses import dataclass


def _env_truthy(value: str | None) -> bool:
    if value is None:
        return False
    return value.lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class FeatureFlags:
    use_whisper: bool = False
    use_yolo: bool = False
    use_unstructured: bool = False
    use_sentence_transformers: bool = False

    @classmethod
    def from_env(cls) -> "FeatureFlags":
        return cls(
            use_whisper=_env_truthy(os.getenv("AI_FABRIC_USE_WHISPER")),
            use_yolo=_env_truthy(os.getenv("AI_FABRIC_USE_YOLO")),
            use_unstructured=_env_truthy(os.getenv("AI_FABRIC_USE_UNSTRUCTURED")),
            use_sentence_transformers=_env_truthy(os.getenv("AI_FABRIC_USE_SENTENCE_TRANSFORMERS")),
        )
