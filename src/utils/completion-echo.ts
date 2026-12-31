import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

import { prefersReducedMotion } from "./reduced-motion.ts";

export interface UseCompletionEchoOptions {
  /** Maximum number of simultaneous echo frames retained (default: 1). */
  maxEchoes?: number;
  /** Fallback cleanup time in ms if `animationend` never fires (default: 320). */
  cleanupMs?: number;
}

export interface CompletionEchoController {
  /** True while at least one completion echo is active. */
  active: boolean;
  /** Active echo keys in trigger order. */
  echoes: readonly number[];
  /** Most recently triggered echo key (0 when inactive). */
  pulse: number;
  /**
   * Trigger one single-shot completion echo (ぱつっ).
   * Returns false when reduced motion is requested or the ref is unreachable.
   */
  trigger: () => boolean;
  /** Remove one echo frame once its exit animation ends. */
  handleAnimationEnd: (key: number) => void;
  /** Clear every pending echo immediately. */
  reset: () => void;
}

/**
 * Shared single-shot completion echo controller for ぱつっ feedback.
 * Keeps active echo keys, removes them on animation end or fallback timeout,
 * and guards every trigger with `prefersReducedMotion(el)`.
 */
export function useCompletionEcho(
  ref: RefObject<Element | null>,
  options: UseCompletionEchoOptions = {},
): CompletionEchoController {
  const { maxEchoes = 1, cleanupMs = 320 } = options;
  const [echoes, setEchoes] = useState<number[]>([]);
  const nextKeyRef = useRef(0);
  const timersRef = useRef(new Map<number, number>());
  const reducedRef = useRef(false);

  const clearTimer = useCallback((key: number) => {
    const timer = timersRef.current.get(key);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(key);
    }
  }, []);

  const remove = useCallback(
    (key: number) => {
      clearTimer(key);
      setEchoes((current) =>
        current.includes(key) ? current.filter((item) => item !== key) : current,
      );
    },
    [clearTimer],
  );

  useEffect(
    () => () => {
      for (const timer of timersRef.current.values()) {
        window.clearTimeout(timer);
      }
      timersRef.current.clear();
    },
    [],
  );

  const trigger = useCallback(() => {
    reducedRef.current = prefersReducedMotion(ref.current);
    if (reducedRef.current) {
      return false;
    }
    nextKeyRef.current += 1;
    const key = nextKeyRef.current;
    setEchoes((current) => {
      const cap = Math.max(1, maxEchoes);
      const next = [...current, key].slice(-cap);
      for (const dropped of current) {
        if (!next.includes(dropped)) {
          clearTimer(dropped);
        }
      }
      return next;
    });
    const timer = window.setTimeout(() => remove(key), cleanupMs);
    timersRef.current.set(key, timer);
    return true;
  }, [cleanupMs, clearTimer, maxEchoes, ref, remove]);

  const reset = useCallback(() => {
    for (const timer of timersRef.current.values()) {
      window.clearTimeout(timer);
    }
    timersRef.current.clear();
    setEchoes((current) => (current.length === 0 ? current : []));
  }, []);

  return {
    active: echoes.length > 0,
    echoes,
    pulse: echoes.at(-1) ?? 0,
    trigger,
    handleAnimationEnd: remove,
    reset,
  };
}
