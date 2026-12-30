import {Easing} from 'remotion';

// Apply a cubic-bezier easing (CSS-style control points) to a 0..1 progress value.
export const bezierEase = (p: number, [x1, y1, x2, y2]: readonly number[]): number => {
  const clamped = Math.min(1, Math.max(0, p));
  return Easing.bezier(x1, y1, x2, y2)(clamped);
};

// Piecewise keyframes: keys are [seconds, value] pairs; eased between neighbours.
export const keyed = (
  sec: number,
  keys: ReadonlyArray<readonly [number, number]>,
  curve: readonly number[],
): number => {
  if (sec <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (sec <= t1) {
      const p = (sec - t0) / (t1 - t0);
      return v0 + (v1 - v0) * bezierEase(p, curve);
    }
  }
  return keys[keys.length - 1][1];
};
