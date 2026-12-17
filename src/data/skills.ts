export const SKILL_GROUPS = [
  { id: 'programming', items: ['Python', 'SQL', 'C++'] },
  { id: 'llm', items: ['LangGraph', 'RAG', 'Tool calling', 'Prompt engineering', 'LLM evaluation (Ragas)'] },
  { id: 'ml', items: ['PyTorch', 'Hugging Face', 'LLM fine-tuning (QLoRA)', 'Scikit-learn', 'Pandas', 'NumPy'] },
  { id: 'backend', items: ['FastAPI', 'PostgreSQL', 'DuckDB'] },
  { id: 'mlops', items: ['Docker', 'vLLM', 'GitHub Actions (CI/CD)', 'OpenTelemetry', 'Git'] },
] as const;
