---
title: VietNorm — Fine-tune LLM chuẩn hóa văn bản tiếng Việt
slug: vietnorm
lang: vi
order: 2
status: done
summary: Chuyển teencode, chữ viết tắt và chữ thiếu dấu thành tiếng Việt chuẩn. Năm LLM fine-tune bằng QLoRA trên GPU miễn phí vượt baseline seq2seq fine-tune toàn phần, và một mô hình 4-bit chạy thành demo trực tuyến miễn phí.
metrics:
  - { label: "lỗi được sửa trên tập test (Gemma-4-E4B + QLoRA; BARTpho: 64%)", value: "84%" }
  - { label: "tỉ lệ giảm lỗi của Qwen2.5-7B, từ 5-shot prompting lên QLoRA (dev)", value: "19% → 78%" }
  - { label: "Gemma-4-E2B nhỏ hơn, lượng tử 4-bit gần như không giảm độ chính xác", value: "81%" }
  - { label: "độ trễ trung vị trên CPU nhờ prompt caching", value: "5.6 s → 2.8 s" }
tech: [Python, PyTorch, Hugging Face, QLoRA, llama.cpp, Gradio]
github: https://github.com/qnghi13/VietNorm
demo: https://huggingface.co/spaces/qnghi13/VietNorm
images:
  - { src: "../../../assets/projects/vietnorm/demo.png", alt: "Demo VietNorm chuẩn hóa câu bình luận “a tí a tèo a nào e cũng wuý”, các từ được sửa được tô sáng" }
  - { src: "../../../assets/projects/vietnorm/test-err.png", alt: "Biểu đồ tỉ lệ giảm lỗi trên tập test theo mô hình: LLM fine-tune bằng QLoRA (cao nhất Gemma-4-E4B, 0.843) so với mô hình seq2seq fine-tune toàn phần (BARTpho, 0.643)" }
---

## Bài toán

Văn bản mạng xã hội tiếng Việt đầy teencode, chữ viết tắt và chữ thiếu dấu — "z anh mua dthoai mới cho em nha" cần thành "vậy anh mua điện thoại mới cho em nha". Các mô hình NLP phía sau dễ hỏng vì kiểu nhiễu này.

Phần lớn từ vốn đã đúng, nên độ chính xác thông thường che mất bài toán thật. Mọi mô hình được chấm bằng **tỉ lệ giảm lỗi (ERR)**: 0 là không hơn gì để nguyên câu gốc, 1 là sửa đúng mọi lỗi.

## Cách tiếp cận

- Pipeline đầu-cuối trên **ViLexNorm** (EACL 2024): 10.467 bình luận Facebook và TikTok.
- **Fine-tune 5 LLM bằng QLoRA** (Qwen2.5, Qwen3.5, Gemma 4) trên GPU miễn phí của Kaggle, so sánh với các baseline seq2seq fine-tune toàn phần (BARTpho, ViT5).
- Một bộ chấm điểm chung cho mọi mô hình. Cấu hình chỉ được chọn trên tập dev, mỗi cấu hình cuối chạy trên tập test đúng một lần (trung bình 3 seed), và quy tắc giữ hay bỏ một thay đổi được ghi ra trước khi chạy.
- Triển khai: Gemma-4-E2B nhỏ hơn chạy thành **demo trực tuyến miễn phí** (Gradio trên ZeroGPU Space), và dưới dạng GGUF 4-bit phục vụ bằng **llama.cpp trên CPU**.

## Kết quả

- **Gemma-4-E4B đạt ERR 84% trên tập test**, vượt baseline BARTpho fine-tune toàn phần (64%).
- Fine-tune là điều làm LLM hữu ích ở đây: Qwen2.5-7B tăng từ **19% với 5-shot prompting lên 78%** trên tập dev sau QLoRA.
- **Gemma-4-E2B nhỏ hơn đạt 81%** và gần như không giảm khi lượng tử 4-bit; tái sử dụng phần prompt chung đã cache **giảm một nửa độ trễ trung vị trên CPU (5,6 s xuống 2,8 s)**.
- Những gì không hiệu quả cũng được giữ lại: dữ liệu huấn luyện nhiễu tổng hợp, và cho mô hình xuất danh sách chỉnh sửa thay vì cả câu.
