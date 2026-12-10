import { isWordyMetric } from '../../src/data/metric';

test('numeric metrics stay in the big mono style', () => {
  for (const v of ['60%', '9%', '~$0.002', '6 s', '+36%', '−69%', '66% vs 62%', '0.854']) {
    expect(isWordyMetric(v), v).toBe(false);
  }
});

test('phrase metrics use the wrapping text style', () => {
  for (const v of ['Article + clause', 'Semantic + BM25', 'Neo4j graph', 'Ragas']) {
    expect(isWordyMetric(v), v).toBe(true);
  }
});
