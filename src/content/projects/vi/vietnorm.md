---
title: VietNorm — Chuẩn hóa văn bản mạng xã hội tiếng Việt
slug: vietnorm
lang: vi
order: 4
status: in-progress
summary: Chuyển teencode, từ viết tắt và chữ thiếu dấu thành tiếng Việt chuẩn — so sánh mô hình seq2seq với LLM nhỏ fine-tune bằng QLoRA.
metrics: []
tech: [Python, BARTpho, ViT5, Qwen2.5, QLoRA]
github: https://github.com/qnghi13/VietNorm
---

## Bài toán

Văn bản mạng xã hội tiếng Việt đầy teencode, viết tắt và thiếu dấu — "z anh mua dthoai mới cho em nha" cần thành "vậy anh mua điện thoại mới cho em nha". Các mô hình NLP phía sau dễ hỏng vì nhiễu này.

## Cách tiếp cận

- So sánh **mô hình seq2seq (BARTpho, ViT5)** với **LLM nhỏ fine-tune bằng QLoRA** (Qwen2.5-1.5B-Instruct, có tùy chọn 7B).
- Huấn luyện và đánh giá trên bộ dữ liệu **ViLexNorm** (EACL 2024); đóng gói thành thư viện Python.

## Kết quả

Đang thực hiện — kết quả sẽ được công bố trong repository khi thí nghiệm hoàn tất.
