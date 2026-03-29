"""Standalone CV engine for Blink Arena.

This module can run independently for calibration/testing, or be wrapped behind an API.
"""

from __future__ import annotations

import time
from dataclasses import dataclass

import cv2
import mediapipe as mp
import numpy as np


LEFT_EYE_IDX = [33, 160, 158, 133, 153, 144]
RIGHT_EYE_IDX = [362, 385, 387, 263, 373, 380]


@dataclass
class BlinkConfig:
    ear_threshold: float = 0.23
    blink_cooldown_sec: float = 0.25
    smoothing: float = 0.6


@dataclass
class BlinkEvent:
    ts: float
    pointer_x: float
    pointer_y: float
    ear: float


class BlinkDetector:
    def __init__(self, config: BlinkConfig | None = None):
        self.config = config or BlinkConfig()
        self.face_mesh = mp.solutions.face_mesh.FaceMesh(
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5,
        )
        self.last_blink_ts = 0.0
        self.smoothed_pointer = np.array([0.5, 0.5], dtype=np.float32)

    @staticmethod
    def _eye_aspect_ratio(eye_points: np.ndarray) -> float:
        vertical = np.linalg.norm(eye_points[1] - eye_points[5])
        horizontal = np.linalg.norm(eye_points[0] - eye_points[3])
        return (vertical / horizontal) if horizontal > 0 else 1.0

    def process_frame(self, frame_bgr: np.ndarray) -> tuple[np.ndarray, BlinkEvent | None, float]:
        rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        result = self.face_mesh.process(rgb)
        if not result.multi_face_landmarks:
            return frame_bgr, None, 1.0

        h, w = frame_bgr.shape[:2]
        landmarks = result.multi_face_landmarks[0].landmark
        xy = np.array([(lm.x * w, lm.y * h) for lm in landmarks], dtype=np.float32)

        left_ear = self._eye_aspect_ratio(xy[LEFT_EYE_IDX])
        right_ear = self._eye_aspect_ratio(xy[RIGHT_EYE_IDX])
        ear = (left_ear + right_ear) / 2.0

        face_center = xy[1] / np.array([w, h], dtype=np.float32)
        self.smoothed_pointer = self.config.smoothing * self.smoothed_pointer + (1 - self.config.smoothing) * face_center

        now = time.time()
        blink = None
        if ear < self.config.ear_threshold and (now - self.last_blink_ts) > self.config.blink_cooldown_sec:
            self.last_blink_ts = now
            blink = BlinkEvent(now, float(self.smoothed_pointer[0]), float(self.smoothed_pointer[1]), ear)

        px, py = int(self.smoothed_pointer[0] * w), int(self.smoothed_pointer[1] * h)
        cv2.circle(frame_bgr, (px, py), 8, (255, 0, 255), -1)
        cv2.putText(frame_bgr, f"EAR: {ear:.3f}", (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)

        return frame_bgr, blink, ear


def run_local_preview(camera_index: int = 0):
    cap = cv2.VideoCapture(camera_index)
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)
    detector = BlinkDetector()

    while True:
        ok, frame = cap.read()
        if not ok:
            break
        frame = cv2.flip(frame, 1)
        out, blink, _ = detector.process_frame(frame)
        if blink:
            cv2.putText(out, "BLINK!", (20, 80), cv2.FONT_HERSHEY_SIMPLEX, 1.2, (0, 0, 255), 3)
        cv2.imshow("Blink Arena CV Preview", out)
        key = cv2.waitKey(1) & 0xFF
        if key == ord("q"):
            break

    cap.release()
    cv2.destroyAllWindows()


if __name__ == "__main__":
    run_local_preview()
