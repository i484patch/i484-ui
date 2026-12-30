import { flushSync } from "react-dom";

import { prefersReducedMotion } from "./reduced-motion.ts";

export type I484TransitionKind = "pigment" | "base";

export interface I484TransitionOrigin {
  clientX: number;
  clientY: number;
}

/**
 * Runs a root View Transition with generation tracking, soak state and origin
 * variables. Falls back to a synchronous update when transitions are disabled,
 * reduced motion is active, or the browser does not support View Transitions.
 */
export function runRootTransition(
  kind: I484TransitionKind,
  updater: () => void,
  reducedMotion: boolean,
  soakTimerRef: { current: number | null },
  transitionGenRef: { current: number },
  origin?: I484TransitionOrigin,
): void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    updater();
    return;
  }
  if (reducedMotion || prefersReducedMotion()) {
    updater();
    return;
  }

  const root = document.documentElement;
  if (soakTimerRef.current !== null) {
    window.clearTimeout(soakTimerRef.current);
    soakTimerRef.current = null;
  }
  if (kind === "base") {
    delete root.dataset.i484Soaking;
  } else {
    root.dataset.i484Soaking = "true";
    soakTimerRef.current = window.setTimeout(() => {
      delete root.dataset.i484Soaking;
      soakTimerRef.current = null;
    }, 400);
  }

  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (typeof docWithVT.startViewTransition !== "function") {
    updater();
    return;
  }

  const gen = transitionGenRef.current + 1;
  transitionGenRef.current = gen;

  const vx = origin ? origin.clientX : window.innerWidth / 2;
  const vy = origin ? origin.clientY : window.innerHeight / 2;
  const maxR = Math.hypot(
    Math.max(vx, window.innerWidth - vx),
    Math.max(vy, window.innerHeight - vy),
  );
  root.style.setProperty("--i484-vt-x", `${Math.round(vx)}px`);
  root.style.setProperty("--i484-vt-y", `${Math.round(vy)}px`);
  root.style.setProperty("--i484-vt-r", `${Math.ceil(maxR)}px`);
  root.dataset.i484Transition = kind;

  const transition = docWithVT.startViewTransition(() => {
    flushSync(updater);
  });
  transition?.finished.finally(() => {
    if (transitionGenRef.current === gen) {
      delete root.dataset.i484Transition;
    }
  });
}
