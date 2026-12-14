export function clamp(value: number, min: number, max: number) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function wrapDelta(delta: number, size: number) {
  const half = size * 0.5;
  if (delta > half) return delta - size;
  if (delta < -half) return delta + size;
  return delta;
}

export function wrapCoord(value: number, size: number) {
  if (size <= 0) return 0;
  let v = value % size;
  if (v < 0) v += size;
  return v;
}

export function blendAngle(current: number, target: number, t: number) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

export function readParam(
  params: Record<string, number>,
  key: string,
  current: number,
  min: number,
  max: number,
) {
  const value = params[key];
  if (typeof value !== "number" || !Number.isFinite(value)) return current;
  return clamp(value, min, max);
}
