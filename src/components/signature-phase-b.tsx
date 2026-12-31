import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  ArrowCounterClockwise,
  ArrowsInSimple,
  ArrowsLeftRight,
  ArrowsOutSimple,
  X,
} from "@phosphor-icons/react";
import type { PointerEvent, ReactElement, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { I484_DURATION } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import {
  computeReleaseVelocity,
  eventTimeStamp,
  GESTURE_EASE_EXIT_CSS,
  GESTURE_EASE_SETTLE_CSS,
  GESTURE_SNAP_VELOCITY,
  pushPointerSample,
  type PointerSample,
  readTranslateY,
  rubberBand,
} from "../utils/gesture.ts";
import { prefersReducedMotion } from "../utils/reduced-motion.ts";
import { useI484Direction, useI484T } from "./i18n.tsx";
import { useOptionalI484Theme } from "./provider.tsx";
import { KineticCounter } from "./signature-controls.tsx";

import styles from "./signature-phase-b.module.css";

const UNDO_EXIT_MS = 110;

/* ============================================================================
 * 1. UndoToastGrain (ぴたっ + すーっ WAAPI gauge -> くっ -> こりっ)
 * ============================================================================ */
export interface UndoToastGrainProps {
  className?: string;
  durationMs?: number;
  /** Render inline inside a container instead of fixed bottom viewport */
  inline?: boolean;
  message: string;
  onDismiss: () => void;
  onUndo: () => void;
  open: boolean;
  undoLabel?: string;
}

export function UndoToastGrain({
  open,
  message,
  undoLabel,
  durationMs = 4000,
  inline = false,
  onUndo,
  onDismiss,
  className,
}: UndoToastGrainProps) {
  const t = useI484T();
  const resolvedUndoLabel = undoLabel ?? t("undo", "元に戻す");
  const gaugeRef = useRef<HTMLSpanElement | null>(null);
  const animRef = useRef<Animation | null>(null);
  const onDismissRef = useRef(onDismiss);
  const [rendered, setRendered] = useState(open);
  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (open) {
      if (rendered) {
        return;
      }
      const openTimer = window.setTimeout(() => setRendered(true), 0);
      return () => window.clearTimeout(openTimer);
    }
    if (!rendered) {
      return;
    }
    const timer = window.setTimeout(() => setRendered(false), UNDO_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open, rendered]);

  useEffect(() => {
    if (!open || typeof message !== "string") {
      animRef.current?.cancel();
      animRef.current = null;
      return;
    }
    const el = gaugeRef.current;

    if (!el || typeof el.animate !== "function") {
      const id = window.setTimeout(() => onDismissRef.current(), durationMs);
      return () => {
        window.clearTimeout(id);
      };
    }
    const anim = el.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], {
      duration: durationMs,
      easing: "linear",
      fill: "forwards",
    });
    animRef.current = anim;
    anim.onfinish = () => {
      onDismissRef.current();
    };
    return () => {
      anim.onfinish = null;
      anim.cancel();
      animRef.current = null;
    };
  }, [durationMs, message, open]);

  if (!rendered) {
    return null;
  }

  const exiting = !open;

  return (
    <output
      aria-live="polite"
      className={cn(
        styles.undoToast,
        !inline && styles.undoToastFixed,
        exiting && styles.undoToastExiting,
        className,
      )}
    >
      <span className={styles.undoToastMsg}>{message}</span>
      <button
        className={styles.undoToastBtn}
        data-i484-focus="ring"
        data-i484-press="grain"
        onClick={() => {
          animRef.current?.cancel();
          onUndo();
        }}
        type="button"
      >
        <ArrowCounterClockwise aria-hidden="true" size={14} weight="bold" />
        {resolvedUndoLabel}
      </button>
      <span aria-hidden="true" className={styles.undoToastGauge} ref={gaugeRef} />
    </output>
  );
}

/* ============================================================================
 * 2. CompareCurtain (すーっ + くっ -> ぴたっ + 0ms arrow keys)
 * ============================================================================ */
export interface CompareCurtainProps {
  after: ReactNode;
  afterLabel?: string;
  ariaLabel?: string;
  before: ReactNode;
  beforeLabel?: string;
  className?: string;
  defaultSplit?: number;
  onSplitChange?: (split: number) => void;
  split?: number;
}

export function CompareCurtain({
  before,
  after,
  beforeLabel,
  afterLabel,
  split: controlledSplit,
  defaultSplit = 50,
  ariaLabel,
  onSplitChange,
  className,
}: CompareCurtainProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const isRtl = dir === "rtl";
  const resolvedAriaLabel = ariaLabel ?? t("compareCurtainAria", "2面比較スライダー");
  const [uncontrolled, setUncontrolled] = useState(defaultSplit);
  const [dragging, setDragging] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const dragRectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingXRef = useRef<number | null>(null);
  const current = controlledSplit ?? uncontrolled;

  useEffect(
    () => () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    },
    [],
  );

  const commit = useCallback(
    (next: number) => {
      const clamped = Math.round(Math.min(96, Math.max(4, next)));
      if (controlledSplit === undefined) {
        setUncontrolled(clamped);
      }
      onSplitChange?.(clamped);
    },
    [controlledSplit, onSplitChange],
  );

  const applyClientX = useCallback(
    (clientX: number, rectOverride?: DOMRect | null) => {
      const rect = rectOverride ?? wrapRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) {
        return;
      }
      const physicalRatio = (clientX - rect.left) / rect.width;
      commit((isRtl ? 1 - physicalRatio : physicalRatio) * 100);
    },
    [commit, isRtl],
  );

  const updateFromPointer = useCallback(
    (e: PointerEvent<HTMLElement>, immediate = false) => {
      if (immediate) {
        const rect = wrapRef.current?.getBoundingClientRect() ?? null;
        dragRectRef.current = rect;
        applyClientX(e.clientX, rect);
        return;
      }
      pendingXRef.current = e.clientX;
      if (rafRef.current !== null) {
        return;
      }
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        if (pendingXRef.current !== null) {
          applyClientX(pendingXRef.current, dragRectRef.current);
          pendingXRef.current = null;
        }
      });
    },
    [applyClientX],
  );

  return (
    <div
      className={cn(styles.curtainWrap, className)}
      ref={wrapRef}
      style={{ ["--split" as string]: `${current}%` }}
    >
      <div className={styles.curtainBase}>{after}</div>
      <div aria-hidden="true" className={styles.curtainTop}>
        {before}
      </div>
      {beforeLabel ? <span className={styles.curtainLabelLeft}>{beforeLabel}</span> : null}
      {afterLabel ? <span className={styles.curtainLabelRight}>{afterLabel}</span> : null}
      <div aria-hidden="true" className={styles.curtainLine} />
      <div
        aria-label={resolvedAriaLabel}
        aria-valuemax={96}
        aria-valuemin={4}
        aria-valuenow={current}
        className={cn(styles.curtainKnob, dragging && styles.curtainKnobDragging)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            const horizontalSign = isRtl ? -1 : 1;
            const delta = (e.key === "ArrowRight" ? 1 : -1) * horizontalSign * 5;
            commit(current + delta);
          } else if (e.key === "Home") {
            e.preventDefault();
            commit(10);
          } else if (e.key === "End") {
            e.preventDefault();
            commit(90);
          }
        }}
        onPointerCancel={() => {
          dragRectRef.current = null;
          setDragging(false);
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          updateFromPointer(e, true);
        }}
        onPointerMove={(e) => {
          if (dragging) {
            updateFromPointer(e, false);
          }
        }}
        onPointerUp={() => {
          dragRectRef.current = null;
          setDragging(false);
        }}
        data-i484-focus="ring"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- custom pointer-capture compare curtain handle requires ARIA slider semantics
        role="slider"
        tabIndex={0}
      >
        <ArrowsLeftRight aria-hidden="true" size={16} weight="bold" />
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. ElasticOtpInput (くっ -> こりっ -> ころっ 6粒完了)
 * ============================================================================ */
export interface ElasticOtpInputProps {
  ariaLabel?: string;
  className?: string;
  error?: boolean;
  length?: number;
  onComplete?: (code: string) => void;
  onValueChange?: (value: string) => void;
  value?: string;
}

const FULLWIDTH_DIGIT_RE = /[０-９]/gu;
const NON_DIGIT_RE = /\D+/gu;

function normalizeOtpDigits(raw: string, maxLen: number): string {
  return raw
    .replace(FULLWIDTH_DIGIT_RE, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfe_e0))
    .replace(NON_DIGIT_RE, "")
    .slice(0, maxLen);
}

export function ElasticOtpInput({
  value: controlledValue,
  length = 6,
  error = false,
  ariaLabel,
  onValueChange,
  onComplete,
  className,
}: ElasticOtpInputProps) {
  const t = useI484T();
  const resolvedAriaLabel = ariaLabel ?? t("otpAriaLabel", "認証コード");
  const [uncontrolled, setUncontrolled] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const current = controlledValue ?? uncontrolled;
  const maxLen = Math.max(4, Math.min(6, length));
  const complete = current.length === maxLen && !error;

  function handleChange(raw: string) {
    const cleaned = normalizeOtpDigits(raw, maxLen);
    if (controlledValue === undefined) {
      setUncontrolled(cleaned);
    }
    onValueChange?.(cleaned);
    if (cleaned.length === maxLen) {
      onComplete?.(cleaned);
    }
  }

  const slots = Array.from({ length: maxLen }, (_, idx) => idx);

  return (
    <label className={cn(styles.otpWrap, error && styles.otpWrapError, className)}>
      <input
        aria-label={resolvedAriaLabel}
        autoComplete="one-time-code"
        className={styles.otpHiddenInput}
        inputMode="numeric"
        maxLength={maxLen}
        onBlur={() => setFocused(false)}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={(e) => {
          setFocused(true);
          const len = e.currentTarget.value.length;
          e.currentTarget.setSelectionRange(len, len);
        }}
        ref={inputRef}
        type="text"
        value={current}
      />
      {slots.map((idx) => {
        const char = current[idx] ?? "";
        const isCurrent =
          focused && (idx === current.length || (idx === maxLen - 1 && current.length === maxLen));
        let cellContent: ReactNode = null;
        if (char !== "") {
          cellContent = char;
        } else if (isCurrent) {
          cellContent = <span className={styles.otpCaret} />;
        }
        return (
          <span
            aria-hidden="true"
            className={cn(
              styles.otpCell,
              isCurrent && styles.otpCellFocused,
              char !== "" && !complete && styles.otpCellFilled,
              complete && styles.otpCellComplete,
              error && styles.otpCellError,
            )}
            key={`otp-${idx}-${char}-${complete ? "c" : "p"}`}
            style={{ ["--i484-i" as string]: idx }}
          >
            {cellContent}
          </span>
        );
      })}
    </label>
  );
}

/* ============================================================================
 * 4. BatchActionTray (こりっ -> ころっ -> くっ -> すーっ)
 * ============================================================================ */
export interface BatchActionItem {
  danger?: boolean;
  icon?: ReactNode;
  id: string;
  label: string;
  onSelect: () => void;
}

export interface BatchActionTrayProps {
  actions: readonly BatchActionItem[];
  className?: string;
  count: number;
  countSuffix?: string;
  /** Render inline inside a container instead of fixed bottom viewport */
  inline?: boolean;
  onClear?: () => void;
}

export function BatchActionTray({
  count,
  countSuffix,
  actions,
  inline = false,
  onClear,
  className,
}: BatchActionTrayProps) {
  const t = useI484T();
  const resolvedCountSuffix = countSuffix ?? t("batchCountSuffix", "件選択中");
  const open = count > 0;

  return (
    <div
      aria-hidden={!open}
      className={cn(
        styles.batchTrayShell,
        open && styles.batchTrayOpen,
        !inline && styles.batchTrayFixed,
        className,
      )}
    >
      <div className={styles.batchTrayInner}>
        <div
          aria-label={t("batchTrayAria", "一括操作")}
          className={styles.batchTrayBar}
          data-i484-surface="float"
          role="toolbar"
        >
          <span className={styles.batchTrayCount}>
            <KineticCounter suffix={resolvedCountSuffix} value={count} />
          </span>
          <div className={styles.batchTrayActions}>
            {actions.map((action, idx) => (
              <button
                className={cn(
                  styles.batchTrayActionBtn,
                  action.danger && styles.batchTrayActionDanger,
                )}
                data-i484-focus="ring"
                data-i484-press="grain"
                key={action.id}
                onClick={action.onSelect}
                style={{ ["--i484-i" as string]: Math.min(idx, 5) }}
                tabIndex={open ? 0 : -1}
                type="button"
              >
                {action.icon}
                {action.label}
              </button>
            ))}
            {onClear ? (
              <button
                aria-label={t("clearSelection", "選択を解除")}
                className={styles.batchTrayActionBtn}
                data-i484-focus="ring"
                data-i484-press="grain"
                onClick={onClear}
                style={{ ["--i484-i" as string]: Math.min(actions.length, 5) }}
                tabIndex={open ? 0 : -1}
                type="button"
              >
                <X aria-hidden="true" size={14} weight="bold" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. ThumbSnapSheet (すーっ -> ぴたっ 2-detent half/full -> ころっ)
 * ============================================================================ */
export type SnapDetent = "half" | "full";

export interface ThumbSnapSheetProps {
  children: ReactNode;
  /** Extra content revealed with ころっ only when snapped to "full" */
  fullContent?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title: string;
  trigger?: ReactElement;
}

export function ThumbSnapSheet({
  trigger,
  open: controlledOpen,
  onOpenChange,
  title,
  children,
  fullContent,
}: ThumbSnapSheetProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const providerReducedMotion = Boolean(useOptionalI484Theme()?.reducedMotion);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [detent, setDetent] = useState<SnapDetent>("half");
  const popupRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const startYRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const rawDeltaRef = useRef(0);
  const liveOffsetRef = useRef<number | null>(null);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const samplesRef = useRef<PointerSample[]>([]);
  const animRef = useRef<Animation | null>(null);
  const rafRef = useRef<number | null>(null);

  const isOpen = controlledOpen ?? uncontrolledOpen;
  const isExpanded = detent === "full";
  const snapToggleLabel = isExpanded
    ? t("snapSheetCollapse", "半開き")
    : t("snapSheetExpand", "全画面");

  const baseOffsetFor = useCallback((target: SnapDetent) => {
    if (typeof window === "undefined") {
      return 0;
    }
    return target === "full" ? 0 : window.innerHeight * 0.4;
  }, []);

  const stopDragLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const clearInlineTransform = useCallback(() => {
    stopDragLoop();
    draggingRef.current = false;
    rawDeltaRef.current = 0;
    liveOffsetRef.current = null;
    const popup = popupRef.current;
    if (popup) {
      popup.style.transition = "";
      popup.style.transform = "";
    }
  }, [stopDragLoop]);

  useEffect(
    () => () => {
      stopDragLoop();
      animRef.current?.cancel();
      animRef.current = null;
    },
    [stopDragLoop],
  );

  function setOpen(next: boolean, options?: { preserveInlineTransform?: boolean }) {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(next);
    }
    if (!next) {
      if (options?.preserveInlineTransform) {
        stopDragLoop();
        draggingRef.current = false;
        rawDeltaRef.current = 0;
        liveOffsetRef.current = null;
      } else {
        clearInlineTransform();
      }
      setDetent("half");
    } else if (popupRef.current && liveOffsetRef.current === null) {
      popupRef.current.style.transition = "";
      popupRef.current.style.transform = "";
    }
    onOpenChange?.(next);
  }

  function scheduleLiveOffset(offset: number) {
    liveOffsetRef.current = offset;
    if (rafRef.current !== null) {
      return;
    }
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const popup = popupRef.current;
      if (!(popup && draggingRef.current)) {
        return;
      }
      popup.style.transition = "none";
      popup.style.transform = `translate3d(0, ${liveOffsetRef.current ?? offset}px, 0)`;
    });
  }

  function animateFromLiveToOffset(targetOffset: number, nextDetent?: SnapDetent) {
    const popup = popupRef.current;
    const from = liveOffsetRef.current;
    if (nextDetent) {
      setDetent(nextDetent);
    }
    if (from === null || Math.abs(from - targetOffset) < 0.5) {
      clearInlineTransform();
      return;
    }
    if (
      !popup ||
      typeof popup.animate !== "function" ||
      prefersReducedMotion(popup) ||
      providerReducedMotion
    ) {
      clearInlineTransform();
      return;
    }
    stopDragLoop();
    animRef.current?.cancel();
    popup.style.transition = "none";
    popup.style.transform = `translate3d(0, ${from}px, 0)`;
    const anim = popup.animate(
      [
        { transform: `translate3d(0, ${from}px, 0)` },
        { transform: `translate3d(0, ${targetOffset}px, 0)` },
      ],
      {
        duration: I484_DURATION.settle * 1000,
        easing: GESTURE_EASE_SETTLE_CSS,
        fill: "forwards",
      },
    );
    animRef.current = anim;
    anim.finished
      .then(() => {
        if (animRef.current === anim) {
          animRef.current = null;
        }
        const el = popupRef.current;
        if (el) {
          el.style.transition = "";
          el.style.transform = "";
        }
        liveOffsetRef.current = null;
        anim.cancel();
      })
      .catch(() => {
        if (animRef.current === anim) {
          animRef.current = null;
        }
      });
  }

  function dismissFromLive() {
    const popup = popupRef.current;
    const from = liveOffsetRef.current;
    if (
      !popup ||
      from === null ||
      typeof popup.animate !== "function" ||
      prefersReducedMotion(popup) ||
      providerReducedMotion
    ) {
      clearInlineTransform();
      setOpen(false);
      return;
    }
    stopDragLoop();
    animRef.current?.cancel();
    popup.style.transition = "none";
    popup.style.transform = `translate3d(0, ${from}px, 0)`;
    const anim = popup.animate(
      [{ transform: `translate3d(0, ${from}px, 0)` }, { transform: "translate3d(0, 100%, 0)" }],
      {
        duration: I484_DURATION.exit * 1000,
        easing: GESTURE_EASE_EXIT_CSS,
        fill: "forwards",
      },
    );
    animRef.current = anim;
    anim.finished
      .then(() => {
        if (animRef.current === anim) {
          animRef.current = null;
        }
        const el = popupRef.current;
        if (el) {
          el.style.transition = "none";
          el.style.transform = "translate3d(0, 100%, 0)";
          liveOffsetRef.current = null;
          anim.cancel();
          setOpen(false, { preserveInlineTransform: true });
          return;
        }
        liveOffsetRef.current = null;
        anim.cancel();
        setOpen(false);
      })
      .catch(() => {
        if (animRef.current === anim) {
          animRef.current = null;
        }
      });
  }

  function releaseDrag(velocityY: number) {
    const dy = rawDeltaRef.current;
    stopDragLoop();
    draggingRef.current = false;
    if (detent === "full") {
      if (velocityY > GESTURE_SNAP_VELOCITY || dy > 90) {
        dismissFromLive();
        return;
      }
      animateFromLiveToOffset(baseOffsetFor("full"));
      return;
    }
    let intent: "full" | "close" | null = null;
    if (Math.abs(velocityY) > GESTURE_SNAP_VELOCITY) {
      intent = velocityY < 0 ? "full" : "close";
    } else if (dy < -60) {
      intent = "full";
    } else if (dy > 90) {
      intent = "close";
    }
    if (intent === "full") {
      animateFromLiveToOffset(baseOffsetFor("full"), "full");
      return;
    }
    if (intent === "close") {
      dismissFromLive();
      return;
    }
    animateFromLiveToOffset(baseOffsetFor("half"));
  }

  return (
    <BaseDialog.Root onOpenChange={(next) => setOpen(next)} open={isOpen}>
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.snapBackdrop} dir={dir} />
        <BaseDialog.Popup
          className={cn(styles.snapPopup, detent === "full" && styles.snapPopupFull)}
          data-i484-surface="float"
          dir={dir}
          ref={popupRef}
        >
          <div
            className={styles.snapHandleArea}
            onPointerCancel={() => {
              if (!draggingRef.current) {
                return;
              }
              draggingRef.current = false;
              animateFromLiveToOffset(baseOffsetFor(detent));
            }}
            onPointerDown={(e) => {
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore synthetic pointer events without an active pointerId
              }
              stopDragLoop();
              animRef.current?.cancel();
              animRef.current = null;
              const popup = popupRef.current;
              const currentOffset = readTranslateY(popup, baseOffsetFor(detent));
              dragStartOffsetRef.current = currentOffset;
              liveOffsetRef.current = currentOffset;
              if (popup) {
                popup.style.transition = "none";
                popup.style.transform = `translate3d(0, ${currentOffset}px, 0)`;
              }
              startYRef.current = e.clientY;
              rawDeltaRef.current = 0;
              lastPointerRef.current = { x: e.clientX, y: e.clientY };
              samplesRef.current = [{ x: e.clientX, y: e.clientY, t: eventTimeStamp(e) }];
              draggingRef.current = true;
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) {
                return;
              }
              lastPointerRef.current = { x: e.clientX, y: e.clientY };
              pushPointerSample(samplesRef.current, e.clientX, e.clientY, eventTimeStamp(e));
              const dy = e.clientY - startYRef.current;
              rawDeltaRef.current = dy;
              const rawOffset = dragStartOffsetRef.current + dy;
              const maxOffset = typeof window === "undefined" ? 0 : window.innerHeight;
              scheduleLiveOffset(rubberBand(rawOffset, 0, maxOffset));
            }}
            onPointerUp={(e) => {
              if (!draggingRef.current) {
                return;
              }
              const last = lastPointerRef.current;
              pushPointerSample(samplesRef.current, last.x, last.y, eventTimeStamp(e));
              const { vy } = computeReleaseVelocity(samplesRef.current);
              releaseDrag(vy);
            }}
          >
            <span aria-hidden="true" className={styles.snapHandleBar} />
          </div>
          <div className={styles.snapHeader}>
            <BaseDialog.Title className={styles.snapTitle}>{title}</BaseDialog.Title>
            <div className={styles.snapHeaderActions}>
              <button
                aria-label={snapToggleLabel}
                className={styles.snapBtn}
                data-i484-focus="ring"
                data-i484-press="grain"
                onClick={() => setDetent((prev) => (prev === "half" ? "full" : "half"))}
                title={snapToggleLabel}
                type="button"
              >
                {isExpanded ? (
                  <ArrowsInSimple aria-hidden="true" size={16} weight="bold" />
                ) : (
                  <ArrowsOutSimple aria-hidden="true" size={16} weight="bold" />
                )}
              </button>
              <BaseDialog.Close
                render={
                  <button
                    aria-label={t("close", "閉じる")}
                    className={styles.snapBtn}
                    data-i484-focus="ring"
                    data-i484-press="grain"
                    type="button"
                  >
                    <X aria-hidden="true" size={16} weight="bold" />
                  </button>
                }
              />
            </div>
          </div>
          <div className={styles.snapBody}>
            {children}
            {detent === "full" && fullContent ? (
              <div className={styles.snapExtraSection}>{fullContent}</div>
            ) : null}
          </div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
