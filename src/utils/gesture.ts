import { I484_EASE_EXIT, I484_EASE_SETTLE } from "../tokens/motion.ts";

/** Resistance ratio applied beyond a gesture's natural bounds (くっ / rubber band). */
export const GESTURE_RUBBER_BAND = 0.24;

/** Minimum release velocity (px/ms) that triggers a sheet snap/dismiss. */
export const GESTURE_SNAP_VELOCITY = 0.11;

/** Minimum fling velocity (px/ms) that dismisses a swipe-to-dismiss card. */
export const GESTURE_FLING_VELOCITY = 0.35;

/** Time window (ms) used to estimate release velocity from recent pointer samples. */
export const GESTURE_VELOCITY_WINDOW_MS = 100;

/** Ignore sub-frame timestamp spans (synthetic events) when estimating fling velocity. */
const MIN_VELOCITY_SPAN_MS = 8;

export const GESTURE_EASE_SETTLE_CSS = `cubic-bezier(${I484_EASE_SETTLE.join(", ")})`;
export const GESTURE_EASE_EXIT_CSS = `cubic-bezier(${I484_EASE_EXIT.join(", ")})`;

export interface PointerSample {
  x: number;
  y: number;
  t: number;
}

export function eventTimeStamp(event: { timeStamp: number }): number {
  if (Number.isFinite(event.timeStamp) && event.timeStamp > 0) {
    return event.timeStamp;
  }
  if (typeof performance !== "undefined") {
    return performance.now();
  }
  return Date.now();
}

export function pushPointerSample(samples: PointerSample[], x: number, y: number, t: number): void {
  samples.push({ x, y, t });
  const cutoff = t - GESTURE_VELOCITY_WINDOW_MS * 2;
  while (samples.length > 2) {
    const oldest = samples[0];
    if (!oldest || oldest.t >= cutoff) {
      break;
    }
    samples.shift();
  }
  if (samples.length > 8) {
    samples.splice(0, samples.length - 8);
  }
}

export function computeReleaseVelocity(samples: readonly PointerSample[]): {
  vx: number;
  vy: number;
} {
  const last = samples[samples.length - 1];
  if (!last || samples.length < 2) {
    return { vx: 0, vy: 0 };
  }
  let first = last;
  for (let index = samples.length - 2; index >= 0; index -= 1) {
    const candidate = samples[index];
    if (!candidate) {
      continue;
    }
    if (last.t - candidate.t > GESTURE_VELOCITY_WINDOW_MS) {
      break;
    }
    first = candidate;
  }
  const dt = last.t - first.t;
  if (dt < MIN_VELOCITY_SPAN_MS) {
    return { vx: 0, vy: 0 };
  }
  return {
    vx: (last.x - first.x) / dt,
    vy: (last.y - first.y) / dt,
  };
}

export function rubberBand(
  value: number,
  min: number,
  max: number,
  resistance = GESTURE_RUBBER_BAND,
): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  if (value < min) {
    return min + (value - min) * resistance;
  }
  if (value > max) {
    return max + (value - max) * resistance;
  }
  return value;
}

/** Read the live translateY offset (px) from a computed transform, or use fallback. */
export function readTranslateY(element: HTMLElement | null, fallback: number): number {
  if (!element || typeof window === "undefined") {
    return fallback;
  }
  const transform = window.getComputedStyle(element).transform;
  if (!transform || transform === "none") {
    return fallback;
  }
  const matrix3d = /^matrix3d\((.+)\)$/u.exec(transform);
  if (matrix3d?.[1]) {
    const parts = matrix3d[1].split(",");
    const value = Number.parseFloat(parts[13] ?? "");
    return Number.isFinite(value) ? value : fallback;
  }
  const matrix = /^matrix\((.+)\)$/u.exec(transform);
  if (matrix?.[1]) {
    const parts = matrix[1].split(",");
    const value = Number.parseFloat(parts[5] ?? "");
    return Number.isFinite(value) ? value : fallback;
  }
  return fallback;
}
