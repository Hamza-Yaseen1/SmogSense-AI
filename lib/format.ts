export function formatPm(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function formatMae(value: number | null | undefined): string | null {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export function niceMax(values: (number | null)[], fallback = 200): number {
  const max = values.reduce<number>(
    (acc, v) => (v !== null && v > acc ? v : acc),
    0
  );
  if (max <= fallback) return fallback;
  return Math.ceil(max / 50) * 50;
}

/** Deterministic pseudo-random generator for labelled synthetic sample series. */
export function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
