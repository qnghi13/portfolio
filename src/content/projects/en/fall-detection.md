---
title: Real-time Fall Detection System
slug: fall-detection
lang: en
order: 5
other: true
status: done
summary: Detects falls from live video in real time. Three detectors were fine-tuned and compared; the lightest one won on both accuracy and speed.
metrics:
  - { label: "mAP@50 (YOLOv8n)", value: "0.854" }
  - { label: "overall recall", value: "0.861" }
  - { label: "fall-class recall", value: "0.930" }
tech: [Python, Ultralytics YOLO, OpenCV]
github: https://github.com/qnghi13/Fall-Detection-System
chart:
  - { model: YOLOv8n, params: 3.0M, latencyMs: 4.6, map50: 0.854, fallRecall: 0.93 }
  - { model: YOLOv10n, params: 2.7M, latencyMs: 3.4, map50: 0.803, fallRecall: 0.803 }
  - { model: RT-DETR, params: 32.8M, latencyMs: 17.9, map50: 0.805, fallRecall: 0.915 }
---

## Problem

A fall that goes unnoticed for minutes can be dangerous, especially for elderly people living alone. The detector has to be accurate on the "fall" class and fast enough to run on live video.

## Approach

- **Fine-tuned and compared YOLOv8n, YOLOv10n and RT-DETR** on the same data, then analyzed the chosen model's errors.
- Selected **YOLOv8n**: the best mAP@50 and fall recall while staying small (3.0M parameters, 4.6 ms inference).
- Integrated the model into a **Python backend for real-time detection from video** (team project of 3; my part: model selection and training, detector logic, deployment environment).

## Results

- YOLOv8n reached **0.854 mAP@50**, **0.861 overall recall** and **0.930 recall on the fall class**.
- RT-DETR came close on recall but is ~11× larger and ~4× slower — a poor trade for real-time use.
