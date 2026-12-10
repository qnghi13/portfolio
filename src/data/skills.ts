export const SKILL_GROUPS = [
  { id: 'programming', items: ['Python', 'SQL', 'C++'] },
  { id: 'llm', items: ['LangGraph', 'LangChain', 'RAG', 'Tool calling', 'Prompt engineering'] },
  { id: 'backend', items: ['FastAPI', 'PostgreSQL', 'DuckDB', 'ChromaDB', 'Neo4j'] },
  { id: 'ml', items: ['Scikit-learn', 'Ultralytics YOLO', 'OpenCV', 'Pandas', 'NumPy'] },
  { id: 'mlops', items: ['Docker', 'vLLM', 'GitHub Actions (CI/CD)', 'OpenTelemetry', 'Git', 'LLM evaluation (Ragas)'] },
] as const;
