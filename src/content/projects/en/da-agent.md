---
title: DA-Agent — AI Agent for Data Analysis
slug: da-agent
lang: en
order: 1
featured: true
status: done
summary: Upload messy CSV, Excel or SQLite files, ask in English or Vietnamese, and get answers you can trace back to the exact SQL — run in sandboxed containers and checked by code.
metrics:
  - { label: "correct on 150 held-out questions", value: "60%" }
  - { label: "unanswered (abstained, not guessed)", value: "9%" }
  - { label: "cost per question (20B open-weight)", value: "~$0.002" }
  - { label: "median latency per question", value: "6 s" }
  - { label: "more correct answers vs. one-shot text-to-SQL", value: "+36%" }
  - { label: "fewer unanswered questions vs. baseline", value: "−69%" }
  - { label: "self-hosted Gemma 4 12B on vLLM vs. hosted 20B", value: "66% vs 65%" }
tech: [Python, LangGraph, FastAPI, PostgreSQL, DuckDB, Docker, vLLM, OpenTelemetry, Prometheus]
github: https://github.com/qnghi13/DA-Agent
video: true
images:
  - { src: "../../../assets/projects/da-agent/chat.png", alt: "DA-Agent chat: monthly revenue by sales channel as a stacked bar chart, with the generated SQL queries in a side panel" }
  - { src: "../../../assets/projects/da-agent/review-spec.png", alt: "DA-Agent dataset review screen where the cleaned, typed schema is checked before analysis" }
  - { src: "../../../assets/projects/da-agent/operations.png", alt: "DA-Agent operations view with run traces, budgets and health of the agent" }
---

## Problem

Business data rarely arrives clean. Small shops keep sales in messy spreadsheets with mixed types, duplicated headers and Vietnamese text. Asking an LLM to "just write SQL" on top of that gives confident but wrong answers — and no way to check them.

## Approach

- An agent (LangGraph) first turns uploaded CSV/Excel/SQLite files into a **reviewed, typed dataset** before any question is answered.
- Questions in English or Vietnamese are answered with SQL executed in **sandboxed containers** (DuckDB), so every number traces back to a query.
- Answers are **checked by code instead of an LLM judge**; the agent abstains rather than guessing.
- Built for operations: Postgres checkpoints so a killed worker resumes without repeating steps, token and cost budgets, a circuit breaker, record/replay of model calls, OpenTelemetry traces and Prometheus SLO alerts.
- Runs on hosted APIs or a **self-hosted open-weight model**: Gemma 4 12B served with vLLM on one RTX 5090 for offline deployment.

## Results

- Evaluated on a 3,000-question benchmark of messy Vietnamese retail data. On held-out shops (run once): **60% correct (90 of 150)** with **9% unanswered (14 of 150)**, at about **$0.002 and 6 s (median) per question** with a 20B open-weight model.
- Against a one-shot text-to-SQL baseline on the same cleaned data: **36% more correct answers** (102 vs 75 of 150 dev questions) and **69% fewer unanswered questions** (13 vs 42).
- Self-hosted Gemma 4 12B on vLLM **matched the hosted 20B model** run the same day (66% vs 65% correct on 150 dev questions) at no per-question API cost.
