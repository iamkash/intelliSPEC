from __future__ import annotations

from typing import Optional

from .backends.documents import DocumentParserFactory, StubDocumentParser, UnstructuredDocumentParser
from .backends.speech import StubSpeechTranscriber, WhisperSpeechTranscriber
from .backends.vision import StubVisionAnalyzer, YoloVisionAnalyzer
from .embeddings import SentenceTransformerEmbedder
from .feature_flags import FeatureFlags
from .pipelines.base import EmbeddingGenerator
from .pipelines.documents import DocumentParser
from .pipelines.speech import SpeechTranscriber
from .pipelines.vision import VisionAnalyzer


def build_transcriber(flags: FeatureFlags) -> SpeechTranscriber:
    if flags.use_whisper:
        return WhisperSpeechTranscriber()
    return StubSpeechTranscriber()


def build_analyzer(flags: FeatureFlags) -> VisionAnalyzer:
    if flags.use_yolo:
        return YoloVisionAnalyzer()
    return StubVisionAnalyzer()


def build_parser(flags: FeatureFlags) -> DocumentParser:
    if flags.use_unstructured:
        return DocumentParserFactory.unstructured()
    return DocumentParserFactory.stub()


def build_embedder(flags: FeatureFlags) -> Optional[EmbeddingGenerator]:
    if flags.use_sentence_transformers:
        return SentenceTransformerEmbedder()
    return None

