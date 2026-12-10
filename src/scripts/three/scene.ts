import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, LineSegments, PerspectiveCamera,
  Points, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';
import type { Tier } from './capabilities';
import { particleCount } from './capabilities';
import { NETWORK_NODES, generateCube, generateGraph, generateNetwork, generatePoint } from './shapes';

export interface NeuralScene {
  setMorph(index: number, t: number): void;
  setPointer(x: number, y: number): void;
  dispose(): void;
  frames(): number;
  state(): { index: number; t: number };
}

const POINT_VS = /* glsl */ `
  uniform float uProgress; uniform float uTime; uniform float uPixelRatio; uniform float uSize;
  uniform vec3 uPointer; uniform float uNodeBoost;
  attribute vec3 aFrom; attribute vec3 aTo; attribute float aRand; attribute float aNode;
  varying float vGlow; varying float vMix; varying float vAlpha;
  void main() {
    float p = clamp(uProgress * 1.35 - aRand * 0.35, 0.0, 1.0);
    p = p * p * (3.0 - 2.0 * p);
    vec3 pos = mix(aFrom, aTo, p);
    // mid-morph swirl so particles travel on curves, not straight lines
    float swirl = sin(p * 3.14159) * 0.35;
    pos += vec3(sin(aRand * 40.0), cos(aRand * 31.0), sin(aRand * 23.0)) * swirl;
    pos += 0.018 * vec3(sin(uTime * 0.9 + aRand * 60.0), cos(uTime * 0.7 + aRand * 50.0), sin(uTime * 0.8 + aRand * 70.0));
    vec4 world = modelMatrix * vec4(pos, 1.0);
    float d = distance(world.xyz, uPointer);
    vGlow = smoothstep(1.1, 0.0, d);
    vMix = aRand;
    float boost = aNode * uNodeBoost;
    vGlow = max(vGlow, boost * 0.8);
    vAlpha = 0.55 + 0.45 * sin(uTime * 1.5 + aRand * 80.0) * 0.5 + 0.25;
    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.6 + aRand * 0.9) * (1.0 + vGlow * 1.6 + boost * 2.2) * uPixelRatio * (6.0 / -mv.z);
  }
`;

const POINT_FS = /* glsl */ `
  uniform vec3 uColorA; uniform vec3 uColorB; uniform vec3 uColorC; uniform float uOpacity;
  varying float vGlow; varying float vMix; varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    core = pow(core, 1.8);
    vec3 col = mix(uColorA, uColorB, smoothstep(0.2, 0.8, vMix));
    col = mix(col, uColorC, vGlow * 0.6);
    gl_FragColor = vec4(col * (1.0 + vGlow * 1.5), core * vAlpha * uOpacity);
  }
`;

const LINE_VS = /* glsl */ `
  attribute float aT; attribute float aOffset;
  varying float vT; varying float vOffset;
  void main() { vT = aT; vOffset = aOffset; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const LINE_FS = /* glsl */ `
  uniform float uTime; uniform float uOpacity; uniform vec3 uColorA; uniform vec3 uColorB;
  varying float vT; varying float vOffset;
  void main() {
    float head = fract(uTime * 0.35 + vOffset);
    float pulse = smoothstep(0.12, 0.0, abs(vT - head));
    vec3 col = mix(uColorA, uColorB, vT);
    float a = (0.07 + pulse * 0.9) * uOpacity;
    gl_FragColor = vec4(col * (1.0 + pulse * 2.0), a);
  }
`;

export function initNeuralScene(canvas: HTMLCanvasElement, tier: Tier): NeuralScene | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, tier === 'high' ? 2 : 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 7);
  const group = new Group();
  scene.add(group);

  const n = particleCount(tier);
  const net = generateNetwork(n, 13);
  const shapes = [net.positions, generateCube(n, 21), generateGraph(n, 34), generatePoint(n, 55)];

  const geo = new BufferGeometry();
  const from = new Float32Array(shapes[0]);
  const to = new Float32Array(shapes[1]);
  const rand = new Float32Array(n);
  const node = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    rand[i] = Math.random();
    node[i] = i < NETWORK_NODES ? 1 : 0;
  }
  geo.setAttribute('position', new BufferAttribute(new Float32Array(shapes[0]), 3));
  geo.setAttribute('aFrom', new BufferAttribute(from, 3));
  geo.setAttribute('aTo', new BufferAttribute(to, 3));
  geo.setAttribute('aRand', new BufferAttribute(rand, 1));
  geo.setAttribute('aNode', new BufferAttribute(node, 1));
  geo.boundingSphere = null;
  geo.computeBoundingSphere();
  geo.boundingSphere!.radius = 6;

  const colors = { a: new Color('#22d3ee'), b: new Color('#a78bfa'), c: new Color('#f472b6') };
  const pointMat = new ShaderMaterial({
    vertexShader: POINT_VS,
    fragmentShader: POINT_FS,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uProgress: { value: 0 }, uTime: { value: 0 }, uPixelRatio: { value: dpr }, uSize: { value: tier === 'high' ? 7 : 9 },
      uPointer: { value: new Vector3(99, 99, 99) }, uOpacity: { value: 1 }, uNodeBoost: { value: 1 },
      uColorA: { value: colors.a }, uColorB: { value: colors.b }, uColorC: { value: colors.c },
    },
  });
  const points = new Points(geo, pointMat);
  group.add(points);

  // Edges with travelling pulses (network state only).
  const e = net.edges;
  const lineGeo = new BufferGeometry();
  const lp = new Float32Array(e.length * 3), lt = new Float32Array(e.length), lo = new Float32Array(e.length);
  for (let i = 0; i < e.length; i += 2) {
    const off = Math.random();
    for (let k = 0; k < 2; k++) {
      const src = e[i + k];
      lp.set(net.positions.subarray(src * 3, src * 3 + 3), (i + k) * 3);
      lt[i + k] = k;
      lo[i + k] = off;
    }
  }
  lineGeo.setAttribute('position', new BufferAttribute(lp, 3));
  lineGeo.setAttribute('aT', new BufferAttribute(lt, 1));
  lineGeo.setAttribute('aOffset', new BufferAttribute(lo, 1));
  const lineMat = new ShaderMaterial({
    vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 1 }, uColorA: { value: colors.a }, uColorB: { value: colors.b } },
  });
  const lines = new LineSegments(lineGeo, lineMat);
  group.add(lines);

  // --- state
  let index = 0, t = 0, frameCount = 0, raf = 0, running = false;
  const pointer = new Vector2(0, 0), pointerTarget = new Vector2(0, 0);
  let pointerActive = false;
  const rot = new Vector2(0, 0);
  const tmp = new Vector3();

  // Where each shape sits on screen: [x, y] in world units, per layout.
  function offsets(): [number, number][] {
    const wide = camera.aspect > 1.1;
    const heroX = wide ? Math.min(2.3, 1.45 * camera.aspect) : 0;
    return wide
      ? [[heroX, 0], [0, 0], [0, 0], [0, -1.9]]
      : [[0, 0.9], [0, 0], [0, 0], [0, -1.7]];
  }

  function applyMorph() {
    const i = Math.max(0, Math.min(shapes.length - 2, index));
    pointMat.uniforms.uProgress.value = t;
    const narrow = camera.aspect <= 1.1;
    const o = offsets();
    group.position.x = o[i][0] + (o[i + 1][0] - o[i][0]) * t;
    group.position.y = o[i][1] + (o[i + 1][1] - o[i][1]) * t;
    group.scale.setScalar(narrow ? 0.62 : Math.min(1, Math.max(0.8, camera.aspect / 1.6)));
    const heroW = i === 0 ? 1 - t : 0;
    pointMat.uniforms.uNodeBoost.value = heroW * (narrow ? 0.35 : 1);
    // On phones the network sits behind the name: keep it soft so text stays readable.
    pointMat.uniforms.uOpacity.value = narrow ? 0.4 + 0.6 * (1 - heroW) : 1;
    lineMat.uniforms.uOpacity.value = heroW * (narrow ? 0.4 : 1);
    lines.visible = heroW > 0.01;
  }

  function setMorph(i: number, p: number) {
    const ni = Math.max(0, Math.min(shapes.length - 2, i));
    if (ni !== index) {
      from.set(shapes[ni]);
      to.set(shapes[ni + 1]);
      (geo.getAttribute('aFrom') as BufferAttribute).needsUpdate = true;
      (geo.getAttribute('aTo') as BufferAttribute).needsUpdate = true;
      index = ni;
    }
    t = Math.max(0, Math.min(1, p));
    applyMorph();
    if (!running) render(performance.now());
  }

  function setPointer(x: number, y: number) {
    pointerTarget.set(x, y);
    pointerActive = true;
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    applyMorph();
    if (!running) render(performance.now());
  }

  function render(now: number) {
    const time = now / 1000;
    pointMat.uniforms.uTime.value = time;
    lineMat.uniforms.uTime.value = time;
    pointer.lerp(pointerTarget, 0.06);
    rot.x += (pointer.y * 0.25 - rot.x) * 0.05;
    rot.y += (pointer.x * 0.45 - rot.y) * 0.05;
    group.rotation.x = rot.x + (running ? Math.sin(time * 0.15) * 0.08 : 0);
    group.rotation.y = rot.y + (running ? time * 0.06 : 0.5);
    if (pointerActive) {
      // pointer → world position on the z=0 plane
      tmp.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position).normalize();
      const dist = -camera.position.z / tmp.z;
      pointMat.uniforms.uPointer.value.copy(camera.position).addScaledVector(tmp, dist);
    }
    renderer.render(scene, camera);
    frameCount++;
  }

  function loop(now: number) {
    if (!running) return;
    render(now);
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (running || tier === 'static') return;
    running = true;
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }
  const onVis = () => (document.hidden ? stop() : start());

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVis);
  resize();
  if (tier === 'static') render(performance.now());
  else start();

  return {
    setMorph,
    setPointer,
    frames: () => frameCount,
    state: () => ({ index, t }),
    dispose() {
      stop();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
      geo.dispose(); lineGeo.dispose(); pointMat.dispose(); lineMat.dispose(); renderer.dispose();
    },
  };
}
