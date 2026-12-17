---
title: Medical RAG — Cited Answers from PubMed Research
slug: medical-rag
lang: en
order: 3
status: done
team: Team of 4
summary: A RAG chatbot that answers biomedical questions with citations to PubMed research, plus a five-stage ablation that measures what each part of the pipeline actually contributes.
metrics:
  - { label: "Recall@50, hybrid BM25 + BGE-M3 on 2,000 questions", value: "0.927" }
  - { label: "faithfulness of the full system (BM25 RAG baseline: 0.949)", value: "0.977" }
  - { label: "Recall@10 with a cross-encoder reranker", value: "0.704 → 0.755" }
  - { label: "PubMed abstracts indexed (BioASQ 12B)", value: "49,513" }
tech: [Python, BM25, BGE-M3, FAISS, Cross-encoder reranking, Ragas, LLM APIs]
images:
  - { src: "../../../assets/projects/medical-rag/architecture.png", alt: "Medical RAG architecture: PubMed abstracts indexed with BM25 and BGE-M3; at query time both searches are fused with RRF, the top 50 reranked to 10 by a cross-encoder, and Qwen3.6-35B-A3B writes an answer with PMID citations" }
---

## Problem

Medical answers have to come from research, not from what a model happens to remember. A RAG pipeline has many moving parts — retrieval, reranking, context, generator, prompt — and it is easy to tune them blindly without knowing which one actually helps.

## Approach

- Built on **BioASQ 12B**: 49,513 PubMed abstracts (team project of 4).
- **Hybrid retrieval**: keyword search (BM25) and dense search (BGE-M3 embeddings, FAISS), combined with Reciprocal Rank Fusion.
- A **cross-encoder reranker** (BGE Reranker v2-M3) narrows the top 50 fused results to the 10 most relevant.
- **Qwen3.6-35B-A3B** answers from a zero-shot prompt built on those 10 passages, returning a structured answer with PubMed (PMID) citations.
- A **five-stage ablation** (retrieval, reranking, context, generator, prompt) measures what each component contributes; answers are evaluated with Ragas.

## Results

- Hybrid search reached **0.927 Recall@50** on 2,000 questions, beating sparse (0.912) and dense (0.832) search alone.
- The reranker lifted **Recall@10 from 0.704 to 0.755**.
- The full system raised **faithfulness from 0.949 to 0.977** over a BM25 RAG baseline on 100 held-out questions.
