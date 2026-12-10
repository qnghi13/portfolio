import { generateNetwork, generateCube, generateGraph, generatePoint, NETWORK_NODES } from '../../src/scripts/three/shapes';

const gens = {
  network: (n: number, s: number) => generateNetwork(n, s).positions,
  cube: generateCube,
  graph: generateGraph,
  point: generatePoint,
};

for (const [name, gen] of Object.entries(gens)) {
  test(`${name}: n*3 finite coordinates within [-3, 3]`, () => {
    const p = gen(1000, 7);
    expect(p).toBeInstanceOf(Float32Array);
    expect(p.length).toBe(3000);
    for (const v of p) {
      expect(Number.isFinite(v)).toBe(true);
      expect(Math.abs(v)).toBeLessThanOrEqual(3);
    }
  });
  test(`${name}: deterministic for a seed, different across seeds`, () => {
    expect(Array.from(gen(300, 1))).toEqual(Array.from(gen(300, 1)));
    expect(Array.from(gen(300, 1))).not.toEqual(Array.from(gen(300, 2)));
  });
}

test('network edges are index pairs between existing nodes', () => {
  const { edges } = generateNetwork(500, 1);
  expect(edges).toBeInstanceOf(Uint32Array);
  expect(edges.length).toBeGreaterThan(0);
  expect(edges.length % 2).toBe(0);
  for (const i of edges) expect(i).toBeLessThan(Math.min(500, NETWORK_NODES));
});

test('network nodes form 5 layers ordered along x', () => {
  const { positions } = generateNetwork(NETWORK_NODES, 3);
  const xs = new Set<number>();
  for (let i = 0; i < NETWORK_NODES; i++) xs.add(Math.round(positions[i * 3] * 100));
  expect(xs.size).toBe(5);
});

test('point shape is concentrated near the origin', () => {
  const p = generatePoint(2000, 4);
  let near = 0;
  for (let i = 0; i < 2000; i++) if (Math.hypot(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]) < 0.6) near++;
  expect(near / 2000).toBeGreaterThan(0.5);
});
