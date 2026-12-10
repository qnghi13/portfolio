import { detectTier, particleCount } from '../../src/scripts/three/capabilities';

const base = { webgl: true, reducedMotion: false, isMobile: false, cores: 8 };

test('no WebGL turns the scene off', () => {
  expect(detectTier({ ...base, webgl: false, reducedMotion: true })).toBe('off');
});
test('reduced motion renders a static frame', () => {
  expect(detectTier({ ...base, reducedMotion: true, isMobile: true })).toBe('static');
});
test('mobile or few cores gets the low tier', () => {
  expect(detectTier({ ...base, isMobile: true })).toBe('low');
  expect(detectTier({ ...base, cores: 4 })).toBe('low');
});
test('capable desktop gets the high tier', () => {
  expect(detectTier(base)).toBe('high');
});
test('particle budget per tier', () => {
  expect(particleCount('high')).toBe(5000);
  expect(particleCount('low')).toBe(1800);
  expect(particleCount('static')).toBe(1800);
  expect(particleCount('off')).toBe(0);
});
