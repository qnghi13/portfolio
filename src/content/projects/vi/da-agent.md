---
title: DA-Agent — AI Agent phân tích dữ liệu
slug: da-agent
lang: vi
order: 1
featured: true
status: done
summary: Tải lên file CSV, Excel hay SQLite lộn xộn, hỏi bằng tiếng Việt hoặc tiếng Anh, và nhận câu trả lời truy ngược được tới đúng câu SQL — chạy trong container cô lập và được kiểm tra bằng code.
metrics:
  - { label: "trả lời đúng trên 150 câu hỏi held-out", value: "60%" }
  - { label: "không trả lời (từ chối thay vì đoán)", value: "9%" }
  - { label: "chi phí mỗi câu hỏi (mô hình open-weight 20B)", value: "~$0.002" }
  - { label: "độ trễ trung vị mỗi câu hỏi", value: "6 s" }
  - { label: "câu đúng nhiều hơn so với text-to-SQL một bước", value: "+36%" }
  - { label: "câu không trả lời ít hơn so với baseline", value: "−69%" }
  - { label: "Gemma 4 12B tự triển khai trên vLLM so với 20B qua API", value: "66% vs 65%" }
tech: [Python, LangGraph, FastAPI, PostgreSQL, DuckDB, Docker, vLLM, OpenTelemetry, Prometheus]
github: https://github.com/qnghi13/DA-Agent
video: true
images:
  - { src: "../../../assets/projects/da-agent/chat.png", alt: "Giao diện chat DA-Agent: doanh thu theo tháng và kênh bán dưới dạng biểu đồ cột chồng, kèm các câu SQL được sinh ra ở khung bên" }
  - { src: "../../../assets/projects/da-agent/review-spec.png", alt: "Màn hình duyệt dataset của DA-Agent, nơi schema đã làm sạch và định kiểu được kiểm tra trước khi phân tích" }
  - { src: "../../../assets/projects/da-agent/operations.png", alt: "Màn hình vận hành DA-Agent với trace, ngân sách và tình trạng của agent" }
---

## Bài toán

Dữ liệu kinh doanh hiếm khi sạch. Các cửa hàng nhỏ lưu doanh số trong bảng tính lộn xộn: kiểu dữ liệu lẫn lộn, tiêu đề trùng lặp, chữ tiếng Việt. Bảo LLM "cứ viết SQL" trên dữ liệu đó sẽ cho câu trả lời tự tin nhưng sai — và không có cách nào kiểm chứng.

## Cách tiếp cận

- Agent (LangGraph) trước tiên biến file CSV/Excel/SQLite được tải lên thành **dataset đã được duyệt và định kiểu**, rồi mới trả lời câu hỏi.
- Câu hỏi tiếng Việt hoặc tiếng Anh được trả lời bằng SQL chạy trong **container cô lập** (DuckDB), nên mọi con số đều truy ngược được tới câu truy vấn.
- Câu trả lời được **kiểm tra bằng code thay vì nhờ LLM chấm**; agent từ chối trả lời thay vì đoán.
- Thiết kế cho vận hành: checkpoint Postgres để worker bị dừng vẫn chạy tiếp mà không lặp bước, ngân sách token và chi phí, circuit breaker, ghi/phát lại lời gọi mô hình, trace OpenTelemetry và cảnh báo SLO bằng Prometheus.
- Chạy với API có sẵn hoặc **mô hình open-weight tự triển khai**: Gemma 4 12B phục vụ bằng vLLM trên một RTX 5090 cho môi trường offline.

## Kết quả

- Đánh giá trên benchmark 3.000 câu hỏi với dữ liệu bán lẻ tiếng Việt lộn xộn. Trên các cửa hàng held-out (chạy một lần): **đúng 60% (90/150)**, **không trả lời 9% (14/150)**, chi phí khoảng **$0.002 và 6 giây (trung vị) mỗi câu** với mô hình open-weight 20B.
- So với baseline text-to-SQL một bước trên cùng dữ liệu đã làm sạch: **nhiều hơn 36% câu đúng** (102 so với 75 trên 150 câu dev) và **ít hơn 69% câu không trả lời** (13 so với 42).
- Gemma 4 12B tự triển khai bằng vLLM **đạt độ chính xác ngang mô hình 20B qua API** chạy cùng ngày (66% so với 65% trên 150 câu dev) mà không tốn phí API cho mỗi câu hỏi.
