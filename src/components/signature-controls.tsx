import { Check, Heart, Star, X } from "@phosphor-icons/react";
import type { PointerEvent, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { I484_DURATION, I484_EASE_DETENT } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import { useCompletionEcho } from "../utils/completion-echo.ts";
import { useInputModality } from "../utils/input-modality.ts";
import { prefersReducedMotion } from "../utils/reduced-motion.ts";
import { useI484Direction, useI484T } from "./i18n.tsx";

import styles from "./signature-grains.module.css";

/* ============================================================================
 * 1. KineticCounter (すーっ + ぴたっ, zero width shift)
 * ============================================================================ */
export interface KineticCounterProps {
  className?: string;
  prefix?: string;
  suffix?: string;
  value: number;
}

function KineticDigit({ digit, position }: { digit: string; position: number }) {
  const [currentDigit, setCurrentDigit] = useState(digit);
  const [roll, setRoll] = useState<{ from: string; to: string } | null>(null);

  if (currentDigit !== digit) {
    setCurrentDigit(digit);
    setRoll({ from: currentDigit, to: digit });
  }

  const activeRoll = roll && roll.to === digit ? roll : null;

  if (!activeRoll) {
    return (
      <span className={styles.counterDigitMask}>
        <span className={styles.counterDigitCell}>{digit}</span>
      </span>
    );
  }

  let delta = Number(activeRoll.to) - Number(activeRoll.from);
  if (delta > 5) {
    delta -= 10;
  } else if (delta < -5) {
    delta += 10;
  }
  const down = delta >= 0;
  const cells = down ? [activeRoll.from, activeRoll.to] : [activeRoll.to, activeRoll.from];

  return (
    <span className={styles.counterDigitMask}>
      <span
        className={cn(
          styles.counterDigitRoll,
          down ? styles.counterDigitRollDown : styles.counterDigitRollUp,
        )}
        key={`${position}-${activeRoll.from}-${activeRoll.to}`}
      >
        <span className={styles.counterDigitCell}>{cells[0]}</span>
        <span className={styles.counterDigitCell}>{cells[1]}</span>
      </span>
    </span>
  );
}

export function KineticCounter({ value, prefix, suffix, className }: KineticCounterProps) {
  const chars = String(value).split("");

  return (
    <span className={cn(styles.counterWrap, className)}>
      {prefix ? <span className={styles.counterStatic}>{prefix}</span> : null}
      {chars.map((ch, idx) => {
        const digit = Number(ch);
        const position = chars.length - idx;
        const posKey = `pos-${position}`;
        if (Number.isNaN(digit)) {
          return (
            <span className={styles.counterStatic} key={posKey}>
              {ch}
            </span>
          );
        }
        return <KineticDigit digit={ch} key={posKey} position={position} />;
      })}
      {suffix ? <span className={styles.counterStatic}>{suffix}</span> : null}
    </span>
  );
}

/* ============================================================================
 * 2. HoldConfirmButton (くっ -> こりっ)
 * ============================================================================ */
export interface HoldConfirmButtonProps {
  className?: string;
  confirmedLabel?: string;
  disabled?: boolean;
  holdingLabel?: string;
  holdMs?: number;
  idleLabel: string;
  onConfirm: () => void;
  tone?: "accent" | "danger";
}

export function HoldConfirmButton({
  idleLabel,
  holdingLabel,
  confirmedLabel,
  holdMs = 700,
  tone = "accent",
  disabled = false,
  onConfirm,
  className,
}: HoldConfirmButtonProps) {
  const t = useI484T();
  const resolvedHoldingLabel = holdingLabel ?? t("holdConfirmHolding", "そのまま長押し...");
  const resolvedConfirmedLabel = confirmedLabel ?? t("holdConfirmConfirmed", "確定しました");
  const [phase, setPhase] = useState<"idle" | "holding" | "confirmed">("idle");
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const {
    active: echoActive,
    pulse: echoPulse,
    trigger: triggerEcho,
  } = useCompletionEcho(buttonRef);
  const holdTimer = useRef<number | null>(null);
  const resetTimer = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (holdTimer.current !== null) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    if (resetTimer.current !== null) {
      window.clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const startHold = useCallback(() => {
    if (disabled || phase === "confirmed") {
      return;
    }
    clearTimers();
    setPhase("holding");
    holdTimer.current = window.setTimeout(() => {
      triggerEcho();
      setPhase("confirmed");
      onConfirm();
      resetTimer.current = window.setTimeout(() => {
        setPhase("idle");
      }, 1300);
    }, holdMs);
  }, [clearTimers, disabled, holdMs, onConfirm, phase, triggerEcho]);

  const cancelHold = useCallback(() => {
    if (phase === "holding") {
      clearTimers();
      setPhase("idle");
    }
  }, [clearTimers, phase]);

  useEffect(() => {
    if (phase !== "holding") {
      return;
    }
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        cancelHold();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [cancelHold, phase]);

  let activeLabel = idleLabel;
  if (phase === "holding") {
    activeLabel = resolvedHoldingLabel;
  } else if (phase === "confirmed") {
    activeLabel = resolvedConfirmedLabel;
  }

  return (
    <button
      data-i484-surface="grain"
      aria-busy={phase === "holding"}
      aria-label={activeLabel}
      aria-live="polite"
      className={cn(
        styles.holdBtn,
        tone === "danger" && styles.holdBtnDanger,
        phase === "holding" && styles.holdBtnHolding,
        phase === "confirmed" && styles.holdBtnConfirmed,
        className,
      )}
      data-i484-focus="ring"
      data-i484-press="grain"
      disabled={disabled}
      onBlur={cancelHold}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          cancelHold();
        }
      }}
      onPointerCancel={cancelHold}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") {
          e.preventDefault();
        }
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events without active pointerId
        }
        startHold();
      }}
      onPointerUp={cancelHold}
      ref={buttonRef}
      style={{ ["--hold-ms" as string]: `${holdMs}ms` }}
      type="button"
    >
      <span aria-hidden="true" className={styles.holdGaugeClip}>
        <span className={styles.holdGauge} />
      </span>
      {phase === "confirmed" && echoActive ? (
        <span
          aria-hidden="true"
          className={styles.holdEcho}
          data-i484-echo=""
          data-i484-echo-tone={tone === "danger" ? "danger" : "accent"}
          key={`hold-echo-${echoPulse}`}
        />
      ) : null}
      <span className={styles.holdContent}>
        <span className={styles.stableLabel}>
          <span aria-hidden="true" className={styles.stableSizer}>
            {idleLabel}
          </span>
          <span aria-hidden="true" className={styles.stableSizer}>
            {resolvedHoldingLabel}
          </span>
          <span aria-hidden="true" className={styles.stableSizer}>
            <span className={styles.holdConfirmedRow}>
              <Check aria-hidden="true" size={15} weight="bold" />
              {resolvedConfirmedLabel}
            </span>
          </span>
          <span className={styles.stableActive}>
            <span className={styles.holdConfirmedRow}>
              {phase === "confirmed" ? <Check aria-hidden="true" size={15} weight="bold" /> : null}
              {activeLabel}
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}

/* ============================================================================
 * 3. KachiReaction (くっ -> こりっ + 4 sparks + KineticCounter)
 * ============================================================================ */
export interface KachiReactionProps {
  active?: boolean;
  className?: string;
  count?: number;
  defaultActive?: boolean;
  icon?: ReactNode;
  label?: string;
  onActiveChange?: (active: boolean) => void;
}

const SPARKS = [
  { id: "tl", sx: "-14px", sy: "-12px" },
  { id: "tr", sx: "14px", sy: "-12px" },
  { id: "bl", sx: "-12px", sy: "12px" },
  { id: "br", sx: "12px", sy: "12px" },
] as const;

export function KachiReaction({
  active: controlledActive,
  defaultActive = false,
  count,
  label,
  icon,
  onActiveChange,
  className,
}: KachiReactionProps) {
  const t = useI484T();
  const resolvedLabel = label ?? t("reactionLike", "いいね");
  const resolvedAriaLabel =
    count === undefined ? resolvedLabel : `${resolvedLabel} ${String(count)}`;
  const [uncontrolled, setUncontrolled] = useState(defaultActive);
  const [sparkEpoch, setSparkEpoch] = useState(0);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const lockAnimRef = useRef<Animation | null>(null);
  const isActive = controlledActive ?? uncontrolled;

  useEffect(
    () => () => {
      lockAnimRef.current?.cancel();
    },
    [],
  );

  function toggle() {
    const next = !isActive;
    if (controlledActive === undefined) {
      setUncontrolled(next);
    }
    const button = buttonRef.current;
    const reduced = prefersReducedMotion(button);
    if (next && !reduced) {
      setSparkEpoch((n) => n + 1);
      if (button && typeof button.animate === "function") {
        lockAnimRef.current?.cancel();
        const anim = button.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(0.96)", offset: 0.35 },
            { transform: "scale(1.008)", offset: 0.7 },
            { transform: "scale(1)" },
          ],
          {
            duration: I484_DURATION.detent * 1000,
            easing: `cubic-bezier(${I484_EASE_DETENT.join(", ")})`,
          },
        );
        lockAnimRef.current = anim;
        anim.onfinish = () => {
          if (lockAnimRef.current === anim) {
            lockAnimRef.current = null;
          }
        };
      }
    }
    onActiveChange?.(next);
  }

  return (
    <button
      data-i484-surface="grain"
      aria-label={resolvedAriaLabel}
      aria-pressed={isActive}
      className={cn(styles.reactionBtn, isActive && styles.reactionBtnActive, className)}
      data-i484-focus="ring"
      data-i484-press="grain"
      onClick={toggle}
      ref={buttonRef}
      type="button"
    >
      <span className={styles.reactionIconWrap}>
        {icon ?? <Heart size={16} weight={isActive ? "fill" : "bold"} />}
        {isActive && sparkEpoch > 0
          ? SPARKS.map((sp) => (
              <span
                aria-hidden="true"
                className={styles.reactionSpark}
                key={`${sp.id}-${sparkEpoch}`}
                style={{
                  ["--sx" as string]: sp.sx,
                  ["--sy" as string]: sp.sy,
                }}
              />
            ))
          : null}
      </span>
      {count === undefined ? null : <KineticCounter value={count} />}
    </button>
  );
}

/* ============================================================================
 * 4. KororoRating (ころっ -> こりっ)
 * ============================================================================ */
export interface KororoRatingProps {
  ariaLabel?: string;
  className?: string;
  defaultValue?: number;
  max?: number;
  onValueChange?: (value: number) => void;
  value?: number;
}

export function KororoRating({
  value: controlledValue,
  defaultValue = 0,
  max = 5,
  ariaLabel,
  onValueChange,
  className,
}: KororoRatingProps) {
  const t = useI484T();
  const resolvedAriaLabel = ariaLabel ?? t("ratingLabel", "評価");
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const current = controlledValue ?? uncontrolled;

  const select = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(max, next));
      const resolved = clamped === current ? 0 : clamped;
      if (controlledValue === undefined) {
        setUncontrolled(resolved);
      }
      onValueChange?.(resolved);
    },
    [controlledValue, current, max, onValueChange],
  );

  const items = Array.from({ length: max }, (_, idx) => idx + 1);

  return (
    <fieldset
      aria-label={resolvedAriaLabel}
      className={cn(styles.ratingGroup, className)}
      style={{ border: 0, margin: 0, padding: 0 }}
    >
      {items.map((n, idx) => {
        const lit = n <= current;
        return (
          <button
            data-i484-surface="grain"
            aria-label={`${n} / ${max}`}
            aria-pressed={lit}
            className={cn(styles.ratingBtn, lit && styles.ratingBtnLit)}
            data-i484-focus="ring"
            data-i484-press="grain"
            key={n}
            onClick={() => select(n)}
            style={{ ["--i484-i" as string]: idx }}
            type="button"
          >
            <Star size={18} weight={lit ? "fill" : "bold"} />
          </button>
        );
      })}
    </fieldset>
  );
}

/* ============================================================================
 * 5. DetentSlider (1:1 drag + crisp detent notch snap, 0ms keyboard path)
 * ============================================================================ */
export interface DetentSliderProps {
  className?: string;
  defaultValue?: number;
  label?: string;
  max?: number;
  min?: number;
  onValueChange?: (value: number) => void;
  step?: number;
  unit?: string;
  value?: number;
}

export function DetentSlider({
  value: controlledValue,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 25,
  label,
  unit = "",
  onValueChange,
  className,
}: DetentSliderProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const isRtl = dir === "rtl";
  const resolvedAriaLabel = label ?? t("detentSliderLabel", "刻みスライダー");
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const thumbTrackRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const dragRectRef = useRef<DOMRect | null>(null);
  const { instant: keyboardMode, markKeyboard, markPointer } = useInputModality();
  const [dragPct, setDragPct] = useState<number>(0);
  const current = controlledValue ?? uncontrolled;

  const pct = max > min ? ((current - min) / (max - min)) * 100 : 0;
  const shownPct = dragging ? dragPct : pct;
  const tickCount = Math.min(9, Math.max(2, Math.floor((max - min) / step) + 1));
  const ticks = Array.from({ length: tickCount }, (_, i) => i);

  const commitValue = useCallback(
    (next: number) => {
      const snapped = Math.round((Math.min(max, Math.max(min, next)) - min) / step) * step + min;
      if (snapped === current) {
        return;
      }
      if (controlledValue === undefined) {
        setUncontrolled(snapped);
      }
      onValueChange?.(snapped);
    },
    [controlledValue, current, max, min, onValueChange, step],
  );

  const applyVisualPct = useCallback(
    (visualPct: number) => {
      setDragPct(visualPct);
      if (thumbTrackRef.current) {
        const physicalPct = isRtl ? 100 - visualPct : visualPct;
        thumbTrackRef.current.style.transform = `translate3d(${physicalPct}%, 0, 0)`;
      }
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${visualPct / 100})`;
      }
    },
    [isRtl],
  );

  const updateFromPointer = useCallback(
    (e: PointerEvent<HTMLDivElement>, continuous: boolean) => {
      const rect =
        (continuous ? dragRectRef.current : null) ??
        (railRef.current ?? trackRef.current)?.getBoundingClientRect();
      if (!rect || rect.width <= 0) {
        return;
      }
      if (!continuous) {
        dragRectRef.current = rect;
      }
      const physicalRatio = (e.clientX - rect.left) / rect.width;
      const ratio = Math.min(1, Math.max(0, isRtl ? 1 - physicalRatio : physicalRatio));
      applyVisualPct(ratio * 100);
      commitValue(min + ratio * (max - min));
    },
    [applyVisualPct, commitValue, isRtl, max, min],
  );

  const endDrag = useCallback(() => {
    if (!draggingRef.current) {
      return;
    }
    draggingRef.current = false;
    dragRectRef.current = null;
    setDragging(false);
    applyVisualPct(pct);
  }, [applyVisualPct, pct]);

  return (
    <div className={cn(styles.detentWrap, className)}>
      {label ? (
        <div className={styles.detentHead}>
          <span className={styles.detentLabel}>{label}</span>
          <KineticCounter suffix={unit} value={current} />
        </div>
      ) : null}
      <div
        aria-label={resolvedAriaLabel}
        aria-valuemax={max}
        aria-valuemin={min}
        aria-valuenow={current}
        className={cn(
          styles.detentTrack,
          keyboardMode && styles.detentTrackKeyboard,
          dragging && styles.detentTrackActive,
          dragging && styles.detentTrackDragging,
        )}
        data-i484-focus="inset"
        onKeyDown={(e) => {
          markKeyboard();
          let delta = 0;
          const horizontalSign = isRtl ? -1 : 1;
          if (e.key === "ArrowRight") {
            delta = step * horizontalSign;
          } else if (e.key === "ArrowLeft") {
            delta = -step * horizontalSign;
          } else if (e.key === "ArrowUp") {
            delta = step;
          } else if (e.key === "ArrowDown") {
            delta = -step;
          }
          if (delta !== 0) {
            e.preventDefault();
            commitValue(current + delta);
          }
        }}
        onPointerCancel={endDrag}
        onPointerDown={(e) => {
          markPointer();
          e.currentTarget.setPointerCapture(e.pointerId);
          draggingRef.current = true;
          setDragging(true);
          updateFromPointer(e, false);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) {
            updateFromPointer(e, true);
          }
        }}
        onPointerUp={endDrag}
        ref={trackRef}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- magnetic detent track uses custom pointer geometry with ARIA slider semantics
        role="slider"
        tabIndex={0}
      >
        <div className={styles.detentRail} ref={railRef}>
          <div
            className={styles.detentFill}
            ref={fillRef}
            style={{ transform: `scaleX(${shownPct / 100})` }}
          />
          <div className={styles.detentTicks}>
            {ticks.map((idx) => {
              const tickPct = (idx / (tickCount - 1)) * 100;
              return (
                <span
                  className={cn(styles.detentTick, tickPct <= pct + 0.5 && styles.detentTickActive)}
                  key={idx}
                />
              );
            })}
          </div>
          <div
            className={styles.detentThumbTrack}
            ref={thumbTrackRef}
            style={{
              transform: `translate3d(${isRtl ? 100 - shownPct : shownPct}%, 0, 0)`,
            }}
          >
            <div className={styles.detentThumb}>
              <span className={styles.detentFloatingVal}>
                {current}
                {unit}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 11. ConfirmSwapButton (くっ -> ぴたっ / 2-step safe confirm)
 * ============================================================================ */
export interface ConfirmSwapButtonProps {
  autoResetMs?: number;
  cancelAriaLabel?: string;
  className?: string;
  confirmLabel?: string;
  idleLabel: string;
  onConfirm: () => void;
}

export function ConfirmSwapButton({
  idleLabel,
  confirmLabel,
  cancelAriaLabel,
  autoResetMs = 4000,
  onConfirm,
  className,
}: ConfirmSwapButtonProps) {
  const t = useI484T();
  const resolvedConfirmLabel = confirmLabel ?? t("confirmSwapConfirm", "本当に実行");
  const resolvedCancelAriaLabel = cancelAriaLabel ?? t("cancel", "キャンセル");
  const [armed, setArmed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  function disarm() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setArmed(false);
  }

  function handlePrimary() {
    if (!armed) {
      setArmed(true);
      if (autoResetMs > 0) {
        timerRef.current = window.setTimeout(() => setArmed(false), autoResetMs);
      }
      return;
    }
    disarm();
    onConfirm();
  }

  const activeLabel = armed ? resolvedConfirmLabel : idleLabel;

  return (
    <div className={cn(styles.confirmSwapWrap, className)}>
      <button
        data-i484-surface="grain"
        className={cn(styles.confirmSwapBtn, armed && styles.confirmSwapArmed)}
        data-i484-focus="ring"
        data-i484-press="grain"
        onClick={handlePrimary}
        type="button"
      >
        <span className={styles.stableLabel}>
          {[idleLabel, resolvedConfirmLabel].map((text) => (
            <span aria-hidden="true" className={styles.stableSizer} key={text}>
              {text}
            </span>
          ))}
          <span className={styles.stableActive}>{activeLabel}</span>
        </span>
      </button>
      <div className={cn(styles.confirmCancelCol, armed && styles.confirmCancelColOpen)}>
        <div className={styles.confirmCancelInner}>
          <button
            aria-label={resolvedCancelAriaLabel}
            className={styles.confirmCancelBtn}
            data-i484-focus="ring"
            data-i484-press="row"
            onClick={disarm}
            tabIndex={armed ? 0 : -1}
            type="button"
          >
            <X size={16} weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 12. StatusPill (すーっ + ぴたっ / expanding dynamic status grain)
 * ============================================================================ */
export type StatusPillTone = "idle" | "active" | "done" | "error";

export interface StatusPillProps {
  className?: string;
  detail?: string;
  label: string;
  tone?: StatusPillTone;
}

export function StatusPill({ label, detail, tone = "idle", className }: StatusPillProps) {
  const expanded = Boolean(detail) && tone !== "idle";

  return (
    <output
      aria-live="polite"
      className={cn(
        styles.statusPill,
        tone === "done" && styles.statusPillDone,
        tone === "error" && styles.statusPillError,
        className,
      )}
    >
      <span aria-hidden="true" className={styles.statusDot} />
      <span>{label}</span>
      <span className={cn(styles.statusDetailCol, expanded && styles.statusDetailColOpen)}>
        <span className={styles.statusDetailInner}>{detail ? `— ${detail}` : ""}</span>
      </span>
    </output>
  );
}
