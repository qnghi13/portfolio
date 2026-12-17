---
title: Legal RAG Assistant for Vietnamese Labor Law
slug: legal-rag
lang: en
order: 4
other: true
status: done
summary: A chatbot that answers Vietnamese labor law questions only from retrieved legal text — and cites the exact article and clause behind every answer.
metrics:
  - { label: "every answer cites its source", value: "Article + clause" }
  - { label: "hybrid retrieval, then reranking", value: "Semantic + BM25" }
  - { label: "tracks amended / replaced / repealed laws", value: "Neo4j graph" }
  - { label: "evaluation framework", value: "Ragas" }
tech: [Python, LangChain, ChromaDB, BM25, bge-reranker-v2-m3, Neo4j, Streamlit, Groq API, Ragas]
github: https://github.com/qnghi13/legal-rag-bot
images:
  - { src: "../../../assets/projects/legal-rag/qa.png", alt: "Labor law chatbot answering a question about 13-hour workdays by citing Article 105 of the Vietnamese Labor Code" }
  - { src: "../../../assets/projects/legal-rag/citation.png", alt: "Citation check view showing the retrieved legal articles used to verify an answer" }
---

## Problem

Legal answers are only useful if they are correct *and* verifiable. Generic chatbots paraphrase the law, cut articles in half, and can quote regulations that have since been replaced.

## Approach

- **Automated crawling** of legal documents, split by article and clause so retrieval returns complete legal units instead of broken text.
- **Hybrid search**: semantic search (ChromaDB, Vietnamese SBERT) combined with keyword search (BM25), then a cross-encoder reranker keeps the most relevant passages.
- A **Neo4j knowledge graph** tracks links between laws (amended, replaced, repealed) so answers do not rely on outdated regulations.
- Follow-up questions are handled with **query rewriting** and chat memory; citations are verified before an answer is returned.

## Results

- Every answer **cites the exact article and clause** it is based on.
- Retrieval quality and answer faithfulness are evaluated with **Ragas**.
