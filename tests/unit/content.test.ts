import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const ROOT = path.resolve(__dirname, '../../src/content/projects');
const SLUGS = ['da-agent', 'vietnorm', 'medical-rag', 'legal-rag', 'fall-detection'];
const read = (lang: string, slug: string) => {
  const file = path.join(ROOT, lang, `${slug}.md`);
  return { file, ...matter(fs.readFileSync(file, 'utf8')) };
};

test('every project exists in en and vi with the same facts', () => {
  for (const slug of SLUGS) {
    const en = read('en', slug).data;
    const vi = read('vi', slug).data;
    expect(en.slug).toBe(slug);
    expect(vi.slug).toBe(slug);
    expect(vi.metrics.map((m: any) => m.value)).toEqual(en.metrics.map((m: any) => m.value));
    expect(vi.tech).toEqual(en.tech);
    expect(vi.github).toBe(en.github);
    expect(vi.demo).toBe(en.demo);
    expect(vi.other).toBe(en.other);
    expect(vi.order).toBe(en.order);
    expect(vi.status).toBe(en.status);
  }
});

test('only DA-Agent is featured', () => {
  const featured = SLUGS.filter((s) => read('en', s).data.featured);
  expect(featured).toEqual(['da-agent']);
});

test('main projects follow the CV; older ones are listed as other projects', () => {
  const byOrder = SLUGS.map((s) => read('en', s).data).sort((a, b) => a.order - b.order);
  expect(byOrder.filter((d) => !d.other).map((d) => d.slug)).toEqual(['da-agent', 'vietnorm', 'medical-rag']);
  expect(byOrder.filter((d) => d.other).map((d) => d.slug)).toEqual(['legal-rag', 'fall-detection']);
  for (const d of byOrder) expect(d.status, d.slug).toBe('done');
});

test('VietNorm metrics and links come from the CV and README', () => {
  const d = read('en', 'vietnorm').data;
  expect(d.metrics.map((m: any) => m.value)).toEqual(['84%', '19% → 78%', '81%', '5.6 s → 2.8 s']);
  expect(d.github).toBe('https://github.com/qnghi13/VietNorm');
  expect(d.demo).toBe('https://huggingface.co/spaces/qnghi13/VietNorm');
  expect(d.tech).toEqual(['Python', 'PyTorch', 'Hugging Face', 'QLoRA', 'llama.cpp', 'Gradio']);
});

test('Medical RAG metrics come from the CV; it has no public repo', () => {
  const d = read('en', 'medical-rag').data;
  expect(d.metrics.map((m: any) => m.value)).toEqual(['0.927', '0.977', '0.704 → 0.755', '49,513']);
  expect(d.github).toBeUndefined();
  expect(d.tech).toEqual(['Python', 'BM25', 'BGE-M3', 'FAISS', 'Cross-encoder reranking', 'Ragas', 'LLM APIs']);
});

test('DA-Agent metrics come from the CV', () => {
  const values = read('en', 'da-agent').data.metrics.map((m: any) => m.value);
  expect(values).toEqual(['60%', '9%', '~$0.002', '6 s', '+36%', '−69%', '66% vs 65%']);
});

test('fall detection chart rows match the README table', () => {
  const d = read('en', 'fall-detection').data;
  expect(d.chart).toEqual([
    { model: 'YOLOv8n', params: '3.0M', latencyMs: 4.6, map50: 0.854, fallRecall: 0.93 },
    { model: 'YOLOv10n', params: '2.7M', latencyMs: 3.4, map50: 0.803, fallRecall: 0.803 },
    { model: 'RT-DETR', params: '32.8M', latencyMs: 17.9, map50: 0.805, fallRecall: 0.915 },
  ]);
  expect(d.metrics.map((m: any) => m.value)).toEqual(['0.854', '0.861', '0.930']);
});

test('every image referenced exists and has alt text', () => {
  for (const lang of ['en', 'vi'])
    for (const slug of SLUGS) {
      const { file, data } = read(lang, slug);
      for (const img of data.images ?? []) {
        expect(fs.existsSync(path.resolve(path.dirname(file), img.src))).toBe(true);
        expect(img.alt.length).toBeGreaterThan(10);
      }
    }
});

test('project bodies have the three sections', () => {
  const heads = { en: ['## Problem', '## Approach', '## Results'], vi: ['## Bài toán', '## Cách tiếp cận', '## Kết quả'] };
  for (const lang of ['en', 'vi'] as const)
    for (const slug of SLUGS) {
      const body = read(lang, slug).content;
      for (const h of heads[lang]) expect(body).toContain(h);
    }
});

test('metric labels parse whole (no YAML comma splitting)', () => {
  for (const lang of ['en', 'vi']) {
    for (const slug of SLUGS) {
      for (const m of read(lang, slug).data.metrics as Record<string, unknown>[]) {
        expect(Object.keys(m).sort(), `${lang}/${slug}: ${JSON.stringify(m)}`).toEqual(['label', 'value']);
        const label = String(m.label);
        expect(label.split('(').length, `${lang}/${slug}: ${label}`).toBe(label.split(')').length);
      }
    }
  }
});
