---
title: Trợ lý RAG về Luật Lao động Việt Nam
slug: legal-rag
lang: vi
order: 4
other: true
status: done
summary: Chatbot trả lời câu hỏi về Luật Lao động Việt Nam chỉ dựa trên văn bản pháp luật truy xuất được — và trích dẫn chính xác điều, khoản cho mỗi câu trả lời.
metrics:
  - { label: "mọi câu trả lời đều trích nguồn", value: "Article + clause" }
  - { label: "truy xuất lai rồi xếp hạng lại", value: "Semantic + BM25" }
  - { label: "theo dõi luật được sửa đổi / thay thế / bãi bỏ", value: "Neo4j graph" }
  - { label: "khung đánh giá", value: "Ragas" }
tech: [Python, LangChain, ChromaDB, BM25, bge-reranker-v2-m3, Neo4j, Streamlit, Groq API, Ragas]
github: https://github.com/qnghi13/legal-rag-bot
images:
  - { src: "../../../assets/projects/legal-rag/qa.png", alt: "Chatbot luật lao động trả lời câu hỏi về làm việc 13 tiếng một ngày, trích dẫn Điều 105 Bộ luật Lao động" }
  - { src: "../../../assets/projects/legal-rag/citation.png", alt: "Màn hình kiểm tra trích dẫn, hiển thị các điều luật được truy xuất để xác minh câu trả lời" }
---

## Bài toán

Câu trả lời pháp lý chỉ có ích khi vừa đúng *vừa* kiểm chứng được. Chatbot thông thường diễn giải lại luật, cắt điều luật làm đôi, và có thể dẫn những quy định đã bị thay thế.

## Cách tiếp cận

- **Tự động thu thập** văn bản pháp luật, tách theo điều và khoản để truy xuất trả về trọn vẹn đơn vị pháp lý thay vì đoạn văn bị cắt.
- **Tìm kiếm lai**: tìm kiếm ngữ nghĩa (ChromaDB, Vietnamese SBERT) kết hợp tìm kiếm từ khóa (BM25), sau đó reranker cross-encoder giữ lại các đoạn liên quan nhất.
- **Đồ thị tri thức Neo4j** theo dõi quan hệ giữa các văn bản luật (sửa đổi, thay thế, bãi bỏ) để câu trả lời không dựa trên quy định đã hết hiệu lực.
- Câu hỏi nối tiếp được xử lý bằng **viết lại truy vấn** và bộ nhớ hội thoại; trích dẫn được kiểm tra trước khi trả lời.

## Kết quả

- Mọi câu trả lời đều **trích dẫn chính xác điều và khoản** làm căn cứ.
- Chất lượng truy xuất và độ trung thực của câu trả lời được đánh giá bằng **Ragas**.
