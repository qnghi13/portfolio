// Particle target shapes. Every generator returns n*3 coordinates in [-3, 3], deterministic per seed.

export const NETWORK_LAYERS = [8, 14, 20, 14, 8];
export const NETWORK_NODES = NETWORK_LAYERS.reduce((a, b) => a + b, 0);

function rng(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(r: () => number) {
  return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
}

const clamp = (v: number) => Math.max(-3, Math.min(3, v));

function write(out: Float32Array, i: number, x: number, y: number, z: number) {
  out[i * 3] = clamp(x);
  out[i * 3 + 1] = clamp(y);
  out[i * 3 + 2] = clamp(z);
}

export function generateNetwork(n: number, seed: number): { positions: Float32Array; edges: Uint32Array } {
  const r = rng(seed);
  const positions = new Float32Array(n * 3);
  const k = Math.min(n, NETWORK_NODES);
  const nodes: [number, number, number][] = [];
  const layerOf: number[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  NETWORK_LAYERS.forEach((size, l) => {
    const x = -2.2 + l * 1.1;
    const radius = 0.55 + 0.85 * Math.sin((Math.PI * (l + 0.5)) / NETWORK_LAYERS.length);
    const spin = r() * Math.PI * 2;
    for (let i = 0; i < size; i++) {
      const rr = radius * Math.sqrt((i + 0.5) / size);
      const a = i * golden + spin;
      nodes.push([x, rr * Math.cos(a), rr * Math.sin(a)]);
      layerOf.push(l);
    }
  });
  for (let i = 0; i < k; i++) write(positions, i, ...nodes[i]);

  // Each node links to its 3 nearest nodes in the next layer.
  const edgeList: number[] = [];
  for (let i = 0; i < k; i++) {
    const next = [];
    for (let j = 0; j < k; j++) if (layerOf[j] === layerOf[i] + 1) next.push(j);
    next
      .map((j) => [j, (nodes[j][1] - nodes[i][1]) ** 2 + (nodes[j][2] - nodes[i][2]) ** 2] as const)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 3)
      .forEach(([j]) => edgeList.push(i, j));
  }
  const edges = new Uint32Array(edgeList);

  // Remaining particles: 65% dust along edges (signals), 35% halo around nodes.
  const edgeCount = edges.length / 2;
  for (let i = k; i < n; i++) {
    if (edgeCount > 0 && r() < 0.65) {
      const e = Math.floor(r() * edgeCount);
      const a = nodes[edges[e * 2]], b = nodes[edges[e * 2 + 1]];
      const t = r();
      write(positions, i, a[0] + (b[0] - a[0]) * t + gauss(r) * 0.03, a[1] + (b[1] - a[1]) * t + gauss(r) * 0.03, a[2] + (b[2] - a[2]) * t + gauss(r) * 0.03);
    } else {
      const c = nodes[Math.floor(r() * nodes.length)];
      write(positions, i, c[0] + gauss(r) * 0.09, c[1] + gauss(r) * 0.09, c[2] + gauss(r) * 0.09);
    }
  }
  return { positions, edges };
}

export function generateCube(n: number, seed: number): Float32Array {
  // A lattice "data cube": points snapped to a 9×9×9 grid on the cube's shell and edges.
  const r = rng(seed);
  const out = new Float32Array(n * 3);
  const s = 1.25, steps = 8;
  const snap = (v: number) => (Math.round(((v + 1) / 2) * steps) / steps) * 2 - 1;
  for (let i = 0; i < n; i++) {
    const p = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1];
    const axis = Math.floor(r() * 3);
    p[axis] = r() < 0.5 ? -1 : 1; // on a face
    if (r() < 0.35) p[(axis + 1) % 3] = r() < 0.5 ? -1 : 1; // on an edge
    const g = p.map((v) => (r() < 0.6 ? snap(v) : v));
    write(out, i, g[0] * s + gauss(r) * 0.012, g[1] * s + gauss(r) * 0.012, g[2] * s + gauss(r) * 0.012);
  }
  return out;
}

export function generateGraph(n: number, seed: number): Float32Array {
  // Five clusters (skill groups) on a tilted ring, with links between neighbours.
  const r = rng(seed);
  const out = new Float32Array(n * 3);
  const centers = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    return [Math.cos(a) * 1.9, Math.sin(a) * 1.1, Math.sin(a * 2) * 0.5];
  });
  for (let i = 0; i < n; i++) {
    if (r() < 0.75) {
      const c = centers[Math.floor(r() * 5)];
      const sp = 0.22 + r() * 0.12;
      write(out, i, c[0] + gauss(r) * sp, c[1] + gauss(r) * sp, c[2] + gauss(r) * sp);
    } else {
      const a = Math.floor(r() * 5), b = (a + 1 + Math.floor(r() * 2)) % 5;
      const t = r(), A = centers[a], B = centers[b];
      write(out, i, A[0] + (B[0] - A[0]) * t + gauss(r) * 0.02, A[1] + (B[1] - A[1]) * t + gauss(r) * 0.02, A[2] + (B[2] - A[2]) * t + gauss(r) * 0.02);
    }
  }
  return out;
}

export function generatePoint(n: number, seed: number): Float32Array {
  // A bright core with a thin orbit ring.
  const r = rng(seed);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    if (r() < 0.72) {
      const d = Math.abs(gauss(r)) * 0.18;
      const u = r() * 2 - 1, th = r() * Math.PI * 2, q = Math.sqrt(1 - u * u);
      write(out, i, d * q * Math.cos(th), d * q * Math.sin(th), d * u);
    } else {
      const th = r() * Math.PI * 2, rad = 1.25 + gauss(r) * 0.03;
      write(out, i, Math.cos(th) * rad, Math.sin(th) * rad * 0.28 + gauss(r) * 0.02, Math.sin(th) * rad);
    }
  }
  return out;
}
