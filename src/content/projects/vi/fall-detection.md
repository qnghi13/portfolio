---
title: Hệ thống phát hiện té ngã thời gian thực
slug: fall-detection
lang: vi
order: 5
other: true
status: done
summary: Phát hiện té ngã từ video trực tiếp theo thời gian thực. Ba mô hình được fine-tune và so sánh; mô hình nhẹ nhất thắng cả về độ chính xác lẫn tốc độ.
metrics:
  - { label: "mAP@50 (YOLOv8n)", value: "0.854" }
  - { label: "recall tổng thể", value: "0.861" }
  - { label: "recall lớp té ngã", value: "0.930" }
tech: [Python, Ultralytics YOLO, OpenCV]
github: https://github.com/qnghi13/Fall-Detection-System
chart:
  - { model: YOLOv8n, params: 3.0M, latencyMs: 4.6, map50: 0.854, fallRecall: 0.93 }
  - { model: YOLOv10n, params: 2.7M, latencyMs: 3.4, map50: 0.803, fallRecall: 0.803 }
  - { model: RT-DETR, params: 32.8M, latencyMs: 17.9, map50: 0.805, fallRecall: 0.915 }
---

## Bài toán

Một cú ngã không ai phát hiện trong vài phút có thể rất nguy hiểm, nhất là với người lớn tuổi sống một mình. Mô hình phải chính xác trên lớp "té ngã" và đủ nhanh để chạy trên video trực tiếp.

## Cách tiếp cận

- **Fine-tune và so sánh YOLOv8n, YOLOv10n và RT-DETR** trên cùng dữ liệu, sau đó phân tích lỗi của mô hình được chọn.
- Chọn **YOLOv8n**: mAP@50 và recall lớp té ngã tốt nhất trong khi vẫn nhỏ gọn (3,0M tham số, suy luận 4,6 ms).
- Tích hợp mô hình vào **backend Python để phát hiện thời gian thực từ video** (dự án nhóm 3 người; phần của mình: chọn và huấn luyện mô hình, logic phát hiện, môi trường triển khai).

## Kết quả

- YOLOv8n đạt **0.854 mAP@50**, **recall tổng thể 0.861** và **recall lớp té ngã 0.930**.
- RT-DETR có recall gần bằng nhưng lớn hơn ~11 lần và chậm hơn ~4 lần — không phù hợp cho thời gian thực.
