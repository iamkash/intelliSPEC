from __future__ import annotations

from dataclasses import dataclass
from typing import List

from ..pipelines.vision import DetectedObject, VisionAnalysis, VisionAnalyzer


@dataclass
class YoloVisionAnalyzer(VisionAnalyzer):
    """YOLOv8-backed vision analysis with optional heatmap generation."""

    model_path: str = "yolov8m.pt"
    confidence: float = 0.25

    def __post_init__(self) -> None:
        try:
            from ultralytics import YOLO  # type: ignore
        except ImportError as exc:  # pragma: no cover
            raise RuntimeError(
                "ultralytics is required for YoloVisionAnalyzer. Install with `pip install .[vision]`."
            ) from exc
        self._model = YOLO(self.model_path)

    def analyze(self, image: bytes) -> VisionAnalysis:
        result = self._model(image, conf=self.confidence, verbose=False)[0]
        detections: List[DetectedObject] = []
        for box in result.boxes:
            label_idx = int(box.cls[0])
            label = self._model.names[label_idx]
            confidence = float(box.conf[0])
            bbox = box.xyxy[0].tolist()
            detections.append(DetectedObject(label=label, confidence=confidence, bbox=bbox))

        summary = f"Detected {len(detections)} objects via YOLOv8."
        # Heatmap/thumbnail generation could be integrated via OpenCV; omitted for brevity (stubs returned).
        return VisionAnalysis(detections=detections, summary=summary, heatmap_png=None, thumbnail_png=None)


class StubVisionAnalyzer(VisionAnalyzer):
    """Fallback analyzer that simply records byte length."""

    def analyze(self, image: bytes) -> VisionAnalysis:
        summary = f"[stub vision analyzer length={len(image)} bytes]"
        return VisionAnalysis(detections=[], summary=summary, heatmap_png=None, thumbnail_png=None)
