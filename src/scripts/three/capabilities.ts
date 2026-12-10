export type Tier = 'off' | 'static' | 'low' | 'high';

export interface Env { webgl: boolean; reducedMotion: boolean; isMobile: boolean; cores: number }

export function detectTier(env: Env): Tier {
  if (!env.webgl) return 'off';
  if (env.reducedMotion) return 'static';
  if (env.isMobile || env.cores <= 4) return 'low';
  return 'high';
}

const BUDGET: Record<Tier, number> = { high: 5000, low: 1800, static: 1800, off: 0 };
export function particleCount(tier: Tier): number {
  return BUDGET[tier];
}
