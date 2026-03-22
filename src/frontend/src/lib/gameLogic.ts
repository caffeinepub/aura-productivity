export const LEVEL_THRESHOLDS = [0, 500, 1500, 3000, 5500, 9000, 14000, 21000];

export function getLevel(xp: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}

export function getLevelXP(level: number): {
  current: number;
  max: number;
  pct: number;
} {
  const idx = level - 1;
  const start = LEVEL_THRESHOLDS[idx] ?? 0;
  const end =
    LEVEL_THRESHOLDS[idx + 1] ??
    LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] * 2;
  return {
    current: start,
    max: end,
    pct: Math.round(end - start > 0 ? (0 / (end - start)) * 100 : 0),
  };
}

export function getXPProgress(xp: number): {
  level: number;
  xpInLevel: number;
  xpForNext: number;
  pct: number;
} {
  const level = getLevel(xp);
  const idx = level - 1;
  const start = LEVEL_THRESHOLDS[idx] ?? 0;
  const end = LEVEL_THRESHOLDS[idx + 1] ?? start + 5000;
  const xpInLevel = xp - start;
  const xpForNext = end - start;
  const pct = Math.min(100, Math.round((xpInLevel / xpForNext) * 100));
  return { level, xpInLevel, xpForNext, pct };
}
