from __future__ import annotations

from typing import Dict

from .bootstrap import build_analyzer, build_embedder, build_parser, build_transcriber
from .config import IngestionConfig
from .metadata import HttpObservationRecorder, NullObservationRecorder, ObservationRecorder
from .models import IngestionRequest, IngestionResult
from .pipelines import BasePipeline, DocumentPipeline, SpeechPipeline, VisionPipeline
from .pipelines.base import EmbeddingGenerator
from .feature_flags import FeatureFlags
from .storage import MemoryStorageClient, ObjectStorageClient, S3StorageClient
from .vector_store import MemoryVectorStore, MilvusVectorStore, VectorStoreClient


class PipelineNotRegisteredError(RuntimeError):
    pass


class IngestionService:
    """Entry point for executing ingestion pipelines."""

    def __init__(
        self,
        config: IngestionConfig,
        *,
        pipelines: Dict[str, BasePipeline] | None = None,
    ) -> None:
        self._config = config
        self._storage = self._create_storage_client(config)
        self._vector_store = self._create_vector_store(config)
        self._recorder = self._create_recorder(config)
        self._pipelines = pipelines or {}

    def register_pipeline(self, modality: str, pipeline: BasePipeline) -> None:
        self._pipelines[modality] = pipeline

    def process(self, request: IngestionRequest) -> IngestionResult:
        pipeline = self._pipelines.get(request.modality)
        if not pipeline:
            raise PipelineNotRegisteredError(f"No pipeline registered for modality '{request.modality}'")
        return pipeline.process(request)

    def bootstrap_default_pipelines(
        self,
        *,
        speech_transcriber,
        vision_analyzer,
        document_parser,
        embedder: EmbeddingGenerator | None,
    ) -> None:
        speech_pipeline = SpeechPipeline(
            self._storage,
            transcriber=speech_transcriber,
            vector_store=self._vector_store,
            recorder=self._recorder,
            embedder=embedder,
        )
        vision_pipeline = VisionPipeline(
            self._storage,
            analyzer=vision_analyzer,
            vector_store=self._vector_store,
            recorder=self._recorder,
            embedder=embedder,
        )
        document_pipeline = DocumentPipeline(
            self._storage,
            parser=document_parser,
            vector_store=self._vector_store,
            recorder=self._recorder,
            embedder=embedder,
        )
        self.register_pipeline("speech", speech_pipeline)
        self.register_pipeline("vision", vision_pipeline)
        self.register_pipeline("document", document_pipeline)

    def bootstrap_from_flags(self, flags: FeatureFlags | None = None) -> None:
        """Convenience bootstrapper using feature flags for backend selection."""
        resolved_flags = flags or FeatureFlags.from_env()
        self.bootstrap_default_pipelines(
            speech_transcriber=build_transcriber(resolved_flags),
            vision_analyzer=build_analyzer(resolved_flags),
            document_parser=build_parser(resolved_flags),
            embedder=build_embedder(resolved_flags),
        )

    def _create_storage_client(self, config: IngestionConfig) -> ObjectStorageClient:
        storage_cfg = config.storage
        if storage_cfg.kind == "memory":
            return MemoryStorageClient()
        return S3StorageClient(
            storage_cfg.bucket,
            storage_cfg.prefix,
            endpoint_url=str(storage_cfg.endpoint_url) if storage_cfg.endpoint_url else None,
            access_key=storage_cfg.access_key,
            secret_key=storage_cfg.secret_key,
            region=storage_cfg.region,
            secure=storage_cfg.secure,
        )

    def _create_vector_store(self, config: IngestionConfig) -> VectorStoreClient | None:
        vector_cfg = config.vector_store
        if not vector_cfg or not vector_cfg.enabled:
            return None
        if vector_cfg.kind == "memory":
            return MemoryVectorStore()
        return MilvusVectorStore(
            vector_cfg.collection_name,
            host=vector_cfg.host,
            port=vector_cfg.port,
            user=vector_cfg.username,
            password=vector_cfg.password,
            secure=vector_cfg.secure,
        )

    @property
    def vector_store(self) -> VectorStoreClient | None:
        return self._vector_store

    def _create_recorder(self, config: IngestionConfig) -> ObservationRecorder | None:
        recorder_cfg = config.metadata_recorder
        if not recorder_cfg or not recorder_cfg.enabled:
            return NullObservationRecorder()
        return HttpObservationRecorder(
            str(recorder_cfg.base_url),
            api_key=recorder_cfg.api_key,
        )
