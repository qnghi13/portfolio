/** A metric value that reads as a phrase ("Semantic + BM25") rather than a number: it gets a smaller, wrapping style. */
export function isWordyMetric(value: string): boolean {
  return /\p{L}{3,}/u.test(value);
}
