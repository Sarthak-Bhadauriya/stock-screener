export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function round(value: number, precision = 2) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

export function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function stableCopy<T>(values: readonly T[]) {
  return values.map((value, index) => ({ value, index }));
}
