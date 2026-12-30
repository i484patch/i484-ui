import { ArrowUp } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import { I484_DURATION } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import { prefersReducedMotion } from "../utils/reduced-motion.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./back-top.module.css";

export interface BackTopProps {
  children?: ReactNode;
  className?: string;
  label?: string;
  onClick?: () => void;
  /** Scrollable element to track; defaults to the window when omitted or null */
  scrollContainer?: HTMLElement | null;
  /** Scroll distance in px required before the button appears (default: 400) */
  threshold?: number;
}

function readScrollTop(container: HTMLElement | null): number {
  if (container) {
    return container.scrollTop;
  }
  return window.scrollY ?? 0;
}

function scrollTargetToTop(container: HTMLElement | null, behavior: ScrollBehavior) {
  if (!container) {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  if (typeof container.scrollTo === "function") {
    container.scrollTo({ top: 0, behavior });
    return;
  }
  container.scrollTop = 0;
}

export function BackTop({
  children,
  className,
  label,
  onClick,
  scrollContainer,
  threshold = 400,
}: BackTopProps) {
  const t = useI484T();
  const [phase, setPhase] = useState<"hidden" | "shown" | "exiting">("hidden");
  const phaseRef = useRef<"hidden" | "shown" | "exiting">("hidden");
  const exitTimerRef = useRef<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const container = scrollContainer ?? null;
    const clearExitTimer = () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
    const update = () => {
      const nextVisible = readScrollTop(container) > threshold;
      if (nextVisible) {
        clearExitTimer();
        if (phaseRef.current !== "shown") {
          phaseRef.current = "shown";
          setPhase("shown");
        }
        return;
      }
      if (phaseRef.current === "hidden" || exitTimerRef.current !== null) {
        return;
      }
      phaseRef.current = "exiting";
      setPhase("exiting");
      const delay = prefersReducedMotion(buttonRef.current)
        ? 0
        : Math.round(I484_DURATION.exit * 1000);
      if (delay <= 0) {
        phaseRef.current = "hidden";
        setPhase("hidden");
        return;
      }
      exitTimerRef.current = window.setTimeout(() => {
        exitTimerRef.current = null;
        phaseRef.current = "hidden";
        setPhase("hidden");
      }, delay);
    };
    update();
    if (!container) {
      window.addEventListener("scroll", update, { passive: true });
      return () => {
        window.removeEventListener("scroll", update);
        clearExitTimer();
      };
    }
    container.addEventListener("scroll", update, { passive: true });
    return () => {
      container.removeEventListener("scroll", update);
      clearExitTimer();
    };
  }, [scrollContainer, threshold]);

  if (phase === "hidden") {
    return null;
  }

  const closing = phase === "exiting";
  const resolvedLabel = label ?? t("backToTop", "ページの先頭へ戻る");

  function handleClick() {
    onClick?.();
    const behavior: ScrollBehavior = prefersReducedMotion(buttonRef.current) ? "auto" : "smooth";
    scrollTargetToTop(scrollContainer ?? null, behavior);
  }

  return (
    <button
      aria-label={resolvedLabel}
      className={cn(styles.backTop, closing && styles.backTopExiting, className)}
      onClick={handleClick}
      ref={buttonRef}
      type="button"
    >
      <ArrowUp aria-hidden="true" size={18} weight="bold" />
      {children !== undefined && children !== null ? (
        <span className={styles.label}>{children}</span>
      ) : null}
    </button>
  );
}
