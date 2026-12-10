import Lenis from 'lenis';

export interface MotionOptions { reducedMotion: boolean }

const ease = (x: number) => 1 - Math.pow(1 - x, 4);

function countUp(el: HTMLElement) {
  const to = parseFloat(el.dataset.countTo ?? '0');
  const dec = parseInt(el.dataset.decimals ?? '0', 10);
  const dur = 1400;
  const t0 = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / dur);
    el.textContent = (to * ease(p)).toFixed(dec);
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = el.dataset.countTo ?? '';
  };
  requestAnimationFrame(step);
}

function initCounters() {
  const els = document.querySelectorAll<HTMLElement>('[data-count-to]');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      countUp(e.target as HTMLElement);
      io.unobserve(e.target);
    }
  }, { threshold: 0.4 });
  els.forEach((el) => {
    el.textContent = (0).toFixed(parseInt(el.dataset.decimals ?? '0', 10));
    io.observe(el);
  });
}

function initReveal() {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
}

function initTilt() {
  const MAX = 10;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    let raf = 0;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const ry = ((x - 0.5) * MAX * (r.width > 700 ? 0.5 : 1)).toFixed(2);
        const rx = ((0.5 - y) * MAX).toFixed(2);
        card.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      });
    });
    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf);
      card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    });
  });
}

export function initMotion({ reducedMotion }: MotionOptions) {
  if (reducedMotion) return;
  document.documentElement.classList.add('js-motion');
  initReveal();
  initCounters();
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!finePointer) return;
  initTilt();
  const lenis = new Lenis({ duration: 1.1, anchors: true, smoothWheel: true });
  const raf = (time: number) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  (window as any).__lenis = lenis;
}
