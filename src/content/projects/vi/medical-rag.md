---
title: Medical RAG — Trả lời có trích dẫn từ nghiên cứu PubMed
slug: medical-rag
lang: vi
order: 3
status: done
team: Nhóm 4 người
summary: Chatbot RAG trả lời câu hỏi y sinh kèm trích dẫn tới nghiên cứu PubMed, cùng một ablation năm giai đoạn đo xem từng phần của pipeline thực sự đóng góp bao nhiêu.
metrics:
  - { label: "Recall@50, tìm kiếm lai BM25 + BGE-M3 trên 2.000 câu hỏi", value: "0.927" }
  - { label: "độ trung thực của hệ thống đầy đủ (baseline BM25 RAG: 0.949)", value: "0.977" }
  - { label: "Recall@10 khi thêm cross-encoder reranker", value: "0.704 → 0.755" }
  - { label: "bài tóm tắt PubMed được đánh chỉ mục (BioASQ 12B)", value: "49,513" }
tech: [Python, BM25, BGE-M3, FAISS, Cross-encoder reranking, Ragas, LLM APIs]
images:
  - { src: "../../../assets/projects/medical-rag/architecture.png", alt: "Kiến trúc Medical RAG: bài tóm tắt PubMed được đánh chỉ mục bằng BM25 và BGE-M3; khi hỏi, hai kết quả tìm kiếm được gộp bằng RRF, top 50 được cross-encoder xếp lại còn 10, rồi Qwen3.6-35B-A3B viết câu trả lời kèm trích dẫn PMID" }
---

## Bài toán

Câu trả lời y khoa phải dựa trên nghiên cứu, không dựa vào những gì mô hình tình cờ nhớ được. Một pipeline RAG có nhiều thành phần — truy xuất, xếp hạng lại, ngữ cảnh, mô hình sinh, prompt — và rất dễ tinh chỉnh mò mẫm mà không biết phần nào thực sự giúp ích.

## Cách tiếp cận

- Xây dựng trên **BioASQ 12B**: 49.513 bài tóm tắt PubMed (dự án nhóm 4 người).
- **Truy xuất lai**: tìm theo từ khóa (BM25) và tìm theo ngữ nghĩa (embedding BGE-M3, FAISS), kết hợp bằng Reciprocal Rank Fusion.
- **Cross-encoder reranker** (BGE Reranker v2-M3) thu gọn 50 kết quả đã gộp còn 10 kết quả liên quan nhất.
- **Qwen3.6-35B-A3B** trả lời từ prompt zero-shot dựa trên 10 đoạn đó, và trả về câu trả lời có cấu trúc kèm trích dẫn PubMed (PMID).
- **Ablation năm giai đoạn** (truy xuất, xếp hạng lại, ngữ cảnh, mô hình sinh, prompt) đo đóng góp của từng thành phần; câu trả lời được đánh giá bằng Ragas.

## Kết quả

- Tìm kiếm lai đạt **Recall@50 0.927** trên 2.000 câu hỏi, vượt tìm theo từ khóa (0.912) và theo ngữ nghĩa (0.832) khi dùng riêng.
- Reranker nâng **Recall@10 từ 0.704 lên 0.755**.
- Hệ thống đầy đủ nâng **độ trung thực từ 0.949 lên 0.977** so với baseline BM25 RAG trên 100 câu hỏi held-out.
