from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Optional

from ..pipelines.documents import DocumentExtraction, DocumentParser


class DocumentParserFactory:
    """Factory helpers for constructing document parsers."""

    @staticmethod
    def unstructured(**kwargs) -> "UnstructuredDocumentParser":
        return UnstructuredDocumentParser(**kwargs)

    @staticmethod
    def stub() -> "StubDocumentParser":
        return StubDocumentParser()


@dataclass
class UnstructuredDocumentParser(DocumentParser):
    """Wrapper around Unstructured's partition API."""

    strategy: str = "hi_res"

    def __post_init__(self) -> None:
        try:
            from unstructured.partition.auto import partition  # type: ignore
        except ImportError as exc:  # pragma: no cover
            raise RuntimeError(
                "unstructured is required for UnstructuredDocumentParser. Install with `pip install .[documents]`."
            ) from exc
        self._partition = partition

    def parse(self, document_bytes: bytes, *, language: Optional[str] = None) -> DocumentExtraction:
        elements = self._partition(
            file=document_bytes,
            strategy=self.strategy,
            languages=[language] if language else None,
        )
        text_chunks: list[str] = []
        metadata: Dict[str, str] = {}
        for element in elements:
            text_chunks.append(str(getattr(element, "text", "")))
            md = getattr(element, "metadata", None)
            if md:
                for key in ("category", "filename", "filetype"):
                    value = getattr(md, key, None)
                    if value:
                        metadata[key] = str(value)
        combined_text = "\n".join(chunk for chunk in text_chunks if chunk)
        return DocumentExtraction(text=combined_text, tables_json=None, metadata=metadata or None)


class StubDocumentParser(DocumentParser):
    """Fallback parser returning stub metadata."""

    def parse(self, document_bytes: bytes, *, language: Optional[str] = None) -> DocumentExtraction:
        text = f"[stub document parser length={len(document_bytes)} bytes]"
        return DocumentExtraction(text=text, tables_json=None, metadata={"language": language or "unknown"})
