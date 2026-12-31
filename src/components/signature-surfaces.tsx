import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { CaretLeft, CaretRight, Check, Plus, X } from "@phosphor-icons/react";
import type { PointerEvent, ReactElement, ReactNode } from "react";
import { Children, isValidElement, useCallback, useEffect, useRef, useState } from "react";

import { I484_DURATION } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import {
  computeReleaseVelocity,
  eventTimeStamp,
  GESTURE_EASE_EXIT_CSS,
  GESTURE_EASE_SETTLE_CSS,
  GESTURE_FLING_VELOCITY,
  GESTURE_SNAP_VELOCITY,
  pushPointerSample,
  type PointerSample,
  readTranslateY,
  rubberBand,
} from "../utils/gesture.ts";
import { prefersReducedMotion } from "../utils/reduced-motion.ts";
import { useI484Direction, useI484T } from "./i18n.tsx";
import { useOptionalI484Theme } from "./provider.tsx";

import styles from "./signature-grains.module.css";

/* ============================================================================
 * 6. KororoStack (すーっ -> ころっ / 下向きころっ)
 * ============================================================================ */
export interface KororoStackProps {
  children: ReactNode;
  className?: string;
  direction?: "row" | "column";
  dropping?: boolean;
  /** Increment to replay the user-triggered cascade */
  triggerKey?: number | string;
}

export function KororoStack({
  children,
  direction = "row",
  dropping = false,
  triggerKey = 0,
  className,
}: KororoStackProps) {
  const nodes = Children.toArray(children);

  return (
    <div
      className={cn(
        styles.kororoStack,
        direction === "column" && styles.kororoStackColumn,
        className,
      )}
      key={triggerKey}
    >
      {nodes.map((child, idx) => {
        const itemKey =
          isValidElement(child) && child.key !== null ? String(child.key) : `slot-${String(child)}`;
        return (
          <div
            className={dropping ? styles.kororoStackDropping : styles.kororoStackItem}
            key={itemKey}
            style={{
              ["--i484-i" as string]: dropping
                ? Math.min(nodes.length - 1 - idx, 5)
                : Math.min(idx, 5),
            }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 7. FlipGrainCard (くっ -> くるん -> ぴたっ)
 * ============================================================================ */
export interface FlipGrainCardProps {
  ariaLabel?: string;
  back: ReactNode;
  className?: string;
  defaultFlipped?: boolean;
  flipped?: boolean;
  front: ReactNode;
  onFlippedChange?: (flipped: boolean) => void;
}

export function FlipGrainCard({
  front,
  back,
  flipped: controlledFlipped,
  defaultFlipped = false,
  ariaLabel,
  onFlippedChange,
  className,
}: FlipGrainCardProps) {
  const t = useI484T();
  const resolvedAriaLabel = ariaLabel ?? t("flipCardAria", "カードを表裏反転");
  const [uncontrolled, setUncontrolled] = useState(defaultFlipped);
  const isFlipped = controlledFlipped ?? uncontrolled;

  function toggle() {
    const next = !isFlipped;
    if (controlledFlipped === undefined) {
      setUncontrolled(next);
    }
    onFlippedChange?.(next);
  }

  return (
    <div className={cn(styles.flipScene, className)}>
      <button
        aria-pressed={isFlipped}
        className={cn(styles.flipCardBtn, isFlipped && styles.flipCardFlipped)}
        data-i484-focus="ring"
        data-i484-press="grain"
        onClick={toggle}
        type="button"
      >
        <span className={styles.srOnly}>{resolvedAriaLabel}</span>
        <span
          aria-hidden={isFlipped}
          className={cn(styles.flipFace, isFlipped && styles.flipFaceHidden)}
        >
          {front}
        </span>
        <span
          aria-hidden={!isFlipped}
          className={cn(styles.flipFace, styles.flipFaceBack, !isFlipped && styles.flipFaceHidden)}
        >
          {back}
        </span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 8. SwipeDismissCard (くっ -> すーっ -> こりっ -> すーっ / キャンセル: ぴたっ)
 * ============================================================================ */
export interface SwipeDismissCardProps {
  children: ReactNode;
  className?: string;
  dismissLabel?: string;
  /** Hand off layout collapse to a parent <GrainList> (skips the manual height/margin WAAPI phase) */
  managedLayout?: boolean;
  onDismiss: () => void;
  thresholdPx?: number;
}

const SWIPE_RIGHT_RUBBER = 0.16;
const SWIPE_OVER_RUBBER = 0.28;
const SWIPE_DEADZONE_PX = 4;
const SWIPE_DISTANCE_PX = 76;

function mapSwipeOffset(rawDx: number, thresholdPx: number): number {
  if (rawDx > 0) {
    return rawDx * SWIPE_RIGHT_RUBBER;
  }
  const abs = -rawDx;
  if (abs <= thresholdPx) {
    return rawDx;
  }
  return -(thresholdPx + (abs - thresholdPx) * SWIPE_OVER_RUBBER);
}

interface SwipeDragState {
  active: boolean;
  armed: boolean;
  engaged: boolean;
  offsetX: number;
  pointerId: number;
  startX: number;
  startY: number;
}

export function SwipeDismissCard({
  children,
  dismissLabel,
  managedLayout = false,
  thresholdPx = SWIPE_DISTANCE_PX,
  onDismiss,
  className,
}: SwipeDismissCardProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const directionFactor = dir === "rtl" ? -1 : 1;
  const resolvedDismissLabel = dismissLabel ?? t("done", "完了");
  const [armed, setArmed] = useState(false);
  const slotRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const samplesRef = useRef<PointerSample[]>([]);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const dragRef = useRef<SwipeDragState>({
    active: false,
    engaged: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    offsetX: 0,
    armed: false,
  });
  const dismissedRef = useRef<boolean>(false);
  const settleAnimRef = useRef<Animation | null>(null);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      settleAnimRef.current?.cancel();
    };
  }, []);

  const syncVisual = useCallback(
    (x: number, pressing: boolean) => {
      const cardEl = cardRef.current;
      if (cardEl) {
        const scale = pressing ? 0.985 : 1;
        cardEl.style.transform = `translate3d(${x}px, 0, 0) scale(${scale})`;
      }
      const pillEl = pillRef.current;
      if (pillEl) {
        const progress = Math.min(1, Math.max(0, (-x * directionFactor) / thresholdPx));
        pillEl.style.opacity = String(progress);
        if (progress < 1) {
          pillEl.style.transform = `scale(${0.82 + 0.18 * progress})`;
        } else {
          pillEl.style.transform = "";
        }
      }
    },
    [directionFactor, thresholdPx],
  );

  const settleBack = useCallback((fromX: number) => {
    const cardEl = cardRef.current;
    const pillEl = pillRef.current;
    if (pillEl) {
      pillEl.style.opacity = "0";
      pillEl.style.transform = "scale(0.82)";
    }
    if (!cardEl) {
      return;
    }
    settleAnimRef.current?.cancel();
    if (prefersReducedMotion(cardEl) || Math.abs(fromX) < 1) {
      cardEl.style.transform = "translate3d(0, 0, 0) scale(1)";
      return;
    }
    const anim = cardEl.animate(
      [
        { transform: `translate3d(${fromX}px, 0, 0) scale(0.985)` },
        { transform: "translate3d(0, 0, 0) scale(1)" },
      ],
      {
        duration: I484_DURATION.settle * 1000,
        easing: GESTURE_EASE_SETTLE_CSS,
      },
    );
    settleAnimRef.current = anim;
    anim.onfinish = () => {
      cardEl.style.transform = "translate3d(0, 0, 0) scale(1)";
      if (settleAnimRef.current === anim) {
        settleAnimRef.current = null;
      }
    };
  }, []);

  const runDismiss = useCallback(
    async (via: "swipe" | "button") => {
      if (dismissedRef.current) {
        return;
      }
      dismissedRef.current = true;
      settleAnimRef.current?.cancel();

      const slotEl = slotRef.current;
      const cardEl = cardRef.current;
      const pillEl = pillRef.current;

      if (!(slotEl && cardEl) || prefersReducedMotion(cardEl)) {
        onDismiss();
        return;
      }

      const startX = dragRef.current.offsetX;
      const exitX = via === "swipe" ? startX - 44 * directionFactor : 0;

      // Phase 1: ぱつっ (110ms clean exit) — 粒が静かに抜ける
      const phaseOne = cardEl.animate(
        [
          {
            transform: `translate3d(${startX}px, 0, 0) scale(${via === "swipe" ? 0.985 : 1})`,
            opacity: 1,
          },
          {
            transform: `translate3d(${exitX}px, 0, 0) scale(0.94)`,
            opacity: 0,
          },
        ],
        {
          duration: I484_DURATION.exit * 1000,
          easing: GESTURE_EASE_EXIT_CSS,
          fill: "forwards",
        },
      );

      if (pillEl && via === "swipe") {
        pillEl.animate(
          [
            { transform: "scale(1.08)", opacity: 1 },
            { transform: "scale(0.86)", opacity: 0 },
          ],
          {
            duration: I484_DURATION.exit * 1000,
            easing: GESTURE_EASE_EXIT_CSS,
            fill: "forwards",
          },
        );
      }

      if (managedLayout) {
        slotEl.style.pointerEvents = "none";
        try {
          await phaseOne.finished;
        } catch {
          // Animation cancelled on unmount
          return;
        }
        if (mountedRef.current) {
          onDismiss();
        }
        return;
      }

      // Phase 2: すーっ (実測高さ + 余白を1本のWAAPIで完全に0pxへ詰め、終了後にアンマウント)
      const rect = slotEl.getBoundingClientRect();
      const marginBottom = Number.parseFloat(window.getComputedStyle(slotEl).marginBottom || "0");

      slotEl.style.overflow = "hidden";
      slotEl.style.pointerEvents = "none";

      const collapseAnim = slotEl.animate(
        [
          {
            height: `${rect.height}px`,
            marginBottom: `${marginBottom}px`,
            opacity: 1,
          },
          {
            height: "0px",
            marginBottom: "0px",
            opacity: 0,
          },
        ],
        {
          delay: 65,
          duration: 210,
          easing: GESTURE_EASE_SETTLE_CSS,
          fill: "forwards",
        },
      );

      try {
        await collapseAnim.finished;
      } catch {
        // Animation cancelled on unmount
        return;
      }
      if (mountedRef.current) {
        onDismiss();
      }
    },
    [directionFactor, managedLayout, onDismiss],
  );

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (dismissedRef.current || e.button > 0) {
      return;
    }
    settleAnimRef.current?.cancel();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      engaged: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: 0,
      armed: false,
    };
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    samplesRef.current = [{ x: e.clientX, y: e.clientY, t: eventTimeStamp(e) }];
    syncVisual(0, true);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) {
      return;
    }
    const rawDx = e.clientX - d.startX;
    const rawDy = e.clientY - d.startY;
    if (!d.engaged) {
      if (Math.abs(rawDx) < SWIPE_DEADZONE_PX && Math.abs(rawDy) < SWIPE_DEADZONE_PX) {
        return;
      }
      if (Math.abs(rawDy) > Math.abs(rawDx)) {
        d.active = false;
        syncVisual(0, false);
        return;
      }
      d.engaged = true;
    }
    const logicalDx = rawDx * directionFactor;
    const nextX = mapSwipeOffset(logicalDx, thresholdPx) * directionFactor;
    d.offsetX = nextX;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    pushPointerSample(samplesRef.current, e.clientX, e.clientY, eventTimeStamp(e));
    syncVisual(nextX, true);

    const nextArmed = -logicalDx >= thresholdPx;
    if (nextArmed !== d.armed) {
      d.armed = nextArmed;
      setArmed(nextArmed);
    }
  }

  function finishPointer(e: PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) {
      return;
    }
    d.active = false;
    const last = lastPointerRef.current;
    pushPointerSample(samplesRef.current, last.x, last.y, eventTimeStamp(e));
    const { vx } = computeReleaseVelocity(samplesRef.current);
    const logicalVelocityX = vx * directionFactor;
    if (d.armed || (d.engaged && logicalVelocityX < -GESTURE_FLING_VELOCITY)) {
      runDismiss("swipe");
    } else {
      const fromX = d.offsetX;
      d.offsetX = 0;
      setArmed(false);
      settleBack(fromX);
    }
  }

  return (
    <div
      className={cn(styles.swipeSlot, managedLayout && styles.swipeSlotManaged, className)}
      ref={slotRef}
    >
      <div className={styles.swipeShell}>
        <div aria-hidden="true" className={styles.swipeTrack}>
          <span
            className={cn(styles.swipeConfirmPill, armed && styles.swipeConfirmPillArmed)}
            ref={pillRef}
          >
            <Check size={12} weight="bold" />
            <span>{resolvedDismissLabel}</span>
          </span>
        </div>
        <div
          className={styles.swipeCard}
          data-i484-surface="grain"
          onPointerCancel={finishPointer}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishPointer}
          ref={cardRef}
        >
          <div className={styles.swipeBody}>{children}</div>
          <button
            aria-label={resolvedDismissLabel}
            className={styles.swipeDismissBtn}
            data-i484-focus="ring"
            data-i484-press="grain"
            onClick={(e) => {
              e.stopPropagation();
              runDismiss("button");
            }}
            onPointerDown={(e) => e.stopPropagation()}
            type="button"
          >
            <X size={14} weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. ThumbBloomAction (くっ -> ころっ・ころっ -> ぴたっ / ぱつっ)
 * ============================================================================ */
export interface ThumbBloomItem {
  icon: ReactNode;
  id: string;
  label: string;
  onSelect: () => void;
}

export interface ThumbBloomActionProps {
  ariaLabel?: string;
  className?: string;
  items: readonly ThumbBloomItem[];
}

type BloomPhase = "closed" | "open" | "closing";

interface BloomOrigin {
  reduced: boolean;
  rtl: boolean;
  x: number;
  y: number;
}

const BLOOM_FALLBACK_ORIGIN: BloomOrigin = { reduced: false, rtl: false, x: 0, y: 8 };

export function ThumbBloomAction({ items, ariaLabel, className }: ThumbBloomActionProps) {
  const t = useI484T();
  const resolvedAriaLabel = ariaLabel ?? t("bloomActionAria", "アクションを展開");
  const [phase, setPhase] = useState<BloomPhase>("closed");
  const [origin, setOrigin] = useState<BloomOrigin>(BLOOM_FALLBACK_ORIGIN);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const open = phase === "open";

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const count = Math.max(1, items.length);
  const spreadDeg = count <= 3 ? 110 : 136;
  const startDeg = -90 - spreadDeg / 2;
  const radius = 64;

  function clearCloseTimer() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function measureOrigin(): BloomOrigin {
    const anchor = anchorRef.current;
    const trigger = triggerRef.current;
    const reduced = prefersReducedMotion(anchor);
    if (!anchor || !trigger) {
      return { ...BLOOM_FALLBACK_ORIGIN, reduced };
    }
    const anchorRect = anchor.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();
    const rtl = window.getComputedStyle(anchor).direction === "rtl";
    if (anchorRect.width === 0 && anchorRect.height === 0) {
      return { ...BLOOM_FALLBACK_ORIGIN, reduced, rtl };
    }
    const baseCenterX = anchorRect.left + anchorRect.width / 2;
    // Petal base slot is centered horizontally and sits 18px above the anchor bottom.
    const baseCenterY = anchorRect.bottom - 40;
    return {
      reduced,
      rtl,
      x: triggerRect.left + triggerRect.width / 2 - baseCenterX,
      y: triggerRect.top + triggerRect.height / 2 - baseCenterY,
    };
  }

  function openMenu() {
    clearCloseTimer();
    setOrigin(measureOrigin());
    setPhase("open");
  }

  function closeMenu(returnFocus = true) {
    if (returnFocus) {
      triggerRef.current?.focus();
    }
    if (phase === "closed") {
      return;
    }
    if (phase === "closing") {
      return;
    }
    if (origin.reduced || prefersReducedMotion(anchorRef.current)) {
      clearCloseTimer();
      setPhase("closed");
      return;
    }
    setPhase("closing");
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setPhase("closed");
    }, I484_DURATION.exit * 1000);
  }

  function handleMenuKeyDown(e: {
    key: string;
    preventDefault: () => void;
    stopPropagation: () => void;
  }) {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      closeMenu();
    }
  }

  return (
    <div className={cn(styles.bloomAnchor, className)} ref={anchorRef}>
      <button
        aria-expanded={open}
        aria-label={resolvedAriaLabel}
        className={cn(styles.bloomTrigger, open && styles.bloomTriggerOpen)}
        data-i484-focus="ring"
        data-i484-press="grain"
        onClick={() => {
          if (open) {
            closeMenu(false);
          } else {
            openMenu();
          }
        }}
        onKeyDown={handleMenuKeyDown}
        ref={triggerRef}
        type="button"
      >
        <span className={styles.bloomTriggerIcon}>
          <Plus size={20} weight="bold" />
        </span>
      </button>

      {phase !== "closed"
        ? items.map((item, idx) => {
            const angleDeg = count === 1 ? -90 : startDeg + (spreadDeg / (count - 1)) * idx;
            const rad = (angleDeg * Math.PI) / 180;
            const logicalBx = Math.round(Math.cos(rad) * radius);
            const by = Math.round(Math.sin(rad) * radius);
            const directionFactor = origin.rtl ? -1 : 1;
            const physicalBx = logicalBx * directionFactor;
            // A cube rolling toward the inline-end starts tilted -90deg; toward the start +90deg.
            const rollStartDeg = physicalBx >= 0 ? -90 : 90;
            const originX = origin.x - physicalBx;
            const originY = origin.y - by;
            const closing = phase === "closing";
            return (
              <button
                aria-hidden={closing || undefined}
                aria-label={item.label}
                className={cn(
                  styles.bloomPetal,
                  closing && styles.bloomPetalClosing,
                  origin.reduced && styles.bloomPetalReduced,
                )}
                data-i484-focus="ring"
                data-i484-press="row"
                disabled={closing}
                key={item.id}
                onClick={() => {
                  item.onSelect();
                  closeMenu();
                }}
                onKeyDown={handleMenuKeyDown}
                style={{
                  ["--bloom-lift" as string]: `${-by}px`,
                  ["--bloom-ox" as string]: `${originX}px`,
                  ["--bloom-oy" as string]: `${originY}px`,
                  ["--bloom-roll-start" as string]: `${rollStartDeg}deg`,
                  ["--bx" as string]: `${logicalBx}px`,
                  ["--by" as string]: `${by}px`,
                  ["--i484-i" as string]: idx,
                }}
                tabIndex={closing ? -1 : undefined}
                title={item.label}
                type="button"
              >
                {item.icon}
              </button>
            );
          })
        : null}
    </div>
  );
}

/* ============================================================================
 * 10. PeelRevealCard (くっ -> すーっ -> ぴたっ / rigid slide-cover slab)
 * ============================================================================ */
export interface PeelRevealCardProps {
  className?: string;
  cover: ReactNode;
  defaultPeeled?: boolean;
  onPeeledChange?: (peeled: boolean) => void;
  peeled?: boolean;
  reveal: ReactNode;
  tabLabel?: string;
}

export function PeelRevealCard({
  cover,
  reveal,
  tabLabel,
  peeled: controlledPeeled,
  defaultPeeled = false,
  onPeeledChange,
  className,
}: PeelRevealCardProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const isRtl = dir === "rtl";
  const resolvedTabLabel = tabLabel ?? t("peelTabLabel", "カバーを開閉");
  const [uncontrolled, setUncontrolled] = useState(defaultPeeled);
  const isPeeled = controlledPeeled ?? uncontrolled;
  const startX = useRef<number | null>(null);
  const suppressClickRef = useRef(false);

  function setNext(next: boolean) {
    if (controlledPeeled === undefined) {
      setUncontrolled(next);
    }
    onPeeledChange?.(next);
  }

  return (
    <div className={cn(styles.peelCard, className)}>
      <div className={styles.peelUnder}>{reveal}</div>
      <button
        aria-expanded={isPeeled}
        className={cn(styles.peelCover, isPeeled && styles.peelCoverPeeled)}
        data-i484-focus="inset"
        data-i484-press="row"
        onClick={() => {
          if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
          }
          setNext(!isPeeled);
        }}
        onPointerCancel={() => {
          startX.current = null;
          suppressClickRef.current = false;
        }}
        onKeyDown={() => {
          suppressClickRef.current = false;
        }}
        onPointerDown={(e) => {
          startX.current = e.clientX;
          suppressClickRef.current = false;
        }}
        onPointerUp={(e) => {
          if (startX.current === null) {
            return;
          }
          const dx = (e.clientX - startX.current) * (isRtl ? -1 : 1);
          startX.current = null;
          if (dx < -36 && !isPeeled) {
            suppressClickRef.current = true;
            setNext(true);
          } else if (dx > 36 && isPeeled) {
            suppressClickRef.current = true;
            setNext(false);
          }
        }}
        type="button"
      >
        <div>{cover}</div>
        <span
          aria-label={resolvedTabLabel}
          className={styles.peelCornerTab}
          title={resolvedTabLabel}
        >
          {isRtl ? (
            <CaretRight aria-hidden="true" size={14} weight="bold" />
          ) : (
            <CaretLeft aria-hidden="true" size={14} weight="bold" />
          )}
        </span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 13. CollapseGrain (すーっ / CSS Grid 0fr <-> 1fr zero-jump container)
 * ============================================================================ */
export interface CollapseGrainProps {
  children: ReactNode;
  className?: string;
  open: boolean;
}

export function CollapseGrain({ open, children, className }: CollapseGrainProps) {
  return (
    <div
      aria-hidden={!open}
      className={cn(styles.collapseGrid, open && styles.collapseGridOpen, className)}
    >
      <div className={styles.collapseInner}>{children}</div>
    </div>
  );
}

/* ============================================================================
 * 14. BottomSheet (すーっ / mobile-first swipe-to-dismiss sheet)
 * ============================================================================ */
export interface BottomSheetProps {
  children: ReactNode;
  closeAriaLabel?: string;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title: string;
  trigger?: ReactElement;
}

export function BottomSheet({
  trigger,
  open: controlledOpen,
  onOpenChange,
  title,
  closeAriaLabel,
  children,
}: BottomSheetProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const providerReducedMotion = Boolean(useOptionalI484Theme()?.reducedMotion);
  const resolvedCloseAriaLabel = closeAriaLabel ?? t("close", "閉じる");
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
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

  const stopDragLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const resetPopupTransform = useCallback(() => {
    stopDragLoop();
    rawDeltaRef.current = 0;
    liveOffsetRef.current = null;
    draggingRef.current = false;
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
        rawDeltaRef.current = 0;
        liveOffsetRef.current = null;
        draggingRef.current = false;
      } else {
        resetPopupTransform();
      }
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
      if (popup && draggingRef.current) {
        popup.style.transition = "none";
        popup.style.transform = `translate3d(0, ${liveOffsetRef.current ?? offset}px, 0)`;
      }
    });
  }

  function animateToRest() {
    const popup = popupRef.current;
    const from = liveOffsetRef.current;
    if (from === null || Math.abs(from) < 0.5) {
      resetPopupTransform();
      return;
    }
    if (
      !popup ||
      typeof popup.animate !== "function" ||
      prefersReducedMotion(popup) ||
      providerReducedMotion
    ) {
      resetPopupTransform();
      return;
    }
    stopDragLoop();
    animRef.current?.cancel();
    popup.style.transition = "none";
    popup.style.transform = `translate3d(0, ${from}px, 0)`;
    const anim = popup.animate(
      [{ transform: `translate3d(0, ${from}px, 0)` }, { transform: "translate3d(0, 0, 0)" }],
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
      resetPopupTransform();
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
    if (velocityY > GESTURE_SNAP_VELOCITY || dy > 72) {
      dismissFromLive();
      return;
    }
    animateToRest();
  }

  return (
    <BaseDialog.Root onOpenChange={(next) => setOpen(next)} open={isOpen}>
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.sheetBackdrop} dir={dir} />
        <BaseDialog.Popup
          className={styles.sheetPopup}
          data-i484-surface="float"
          dir={dir}
          ref={popupRef}
        >
          <div
            className={styles.sheetHandleArea}
            onPointerCancel={() => {
              if (!draggingRef.current) {
                return;
              }
              draggingRef.current = false;
              animateToRest();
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
              const currentOffset = readTranslateY(popup, 0);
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
            <span aria-hidden="true" className={styles.sheetHandleBar} />
          </div>
          <div className={styles.sheetHeader}>
            <BaseDialog.Title className={styles.sheetTitle}>{title}</BaseDialog.Title>
            <BaseDialog.Close
              render={
                <button
                  aria-label={resolvedCloseAriaLabel}
                  className={styles.sheetCloseBtn}
                  data-i484-focus="ring"
                  data-i484-press="grain"
                  type="button"
                >
                  <X aria-hidden="true" size={16} weight="bold" />
                </button>
              }
            />
          </div>
          <div className={styles.sheetBody}>{children}</div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/* ============================================================================
 * 15. AutoHeightGrain (すーっ / ResizeObserver smooth height container)
 * ============================================================================ */
export interface AutoHeightGrainProps {
  children: ReactNode;
  className?: string;
  /** Skip the height transition (keyboard-origin instant updates) */
  instant?: boolean;
}

export function AutoHeightGrain({ children, className, instant = false }: AutoHeightGrainProps) {
  const innerRef = useRef<HTMLDivElement | null>(null);
  const lastHeightRef = useRef<number | null>(null);
  const lastInlineSizeRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const instantRef = useRef(instant);
  const [height, setHeight] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    instantRef.current = instant;
  }, [instant]);

  useEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === "undefined") {
      return;
    }

    let measuredOnce = false;
    let rafId: number | null = null;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      const inlineSize =
        entry?.contentRect.width ?? el.getBoundingClientRect().width ?? el.clientWidth;
      const widthChanged =
        lastInlineSizeRef.current !== null &&
        Math.abs(lastInlineSizeRef.current - inlineSize) >= 0.5;
      if (lastInlineSizeRef.current === null || widthChanged) {
        lastInlineSizeRef.current = inlineSize;
      }
      const next = Math.ceil(el.getBoundingClientRect().height);
      if (!measuredOnce) {
        measuredOnce = true;
        lastHeightRef.current = next;
        setHeight(next);
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          setReady(true);
        });
        return;
      }
      if (lastHeightRef.current !== null && Math.abs(lastHeightRef.current - next) < 1) {
        lastHeightRef.current = next;
        return;
      }
      lastHeightRef.current = next;
      setHeight(next);
      if (!instantRef.current && !widthChanged && !prefersReducedMotion(el)) {
        setAnimating(true);
        if (fallbackTimerRef.current !== null) {
          window.clearTimeout(fallbackTimerRef.current);
        }
        fallbackTimerRef.current = window.setTimeout(() => {
          fallbackTimerRef.current = null;
          setAnimating(false);
        }, 320);
      } else {
        setAnimating(false);
        if (fallbackTimerRef.current !== null) {
          window.clearTimeout(fallbackTimerRef.current);
          fallbackTimerRef.current = null;
        }
      }
    });

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };
  }, []);

  const clearAnimating = useCallback((propertyName: string) => {
    if (propertyName === "height") {
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      setAnimating(false);
    }
  }, []);

  return (
    <div
      className={cn(
        styles.autoHeightWrap,
        (!ready || instant) && styles.autoHeightNoTransition,
        animating && styles.autoHeightClip,
        className,
      )}
      onTransitionCancel={(e) => clearAnimating(e.propertyName)}
      onTransitionEnd={(e) => clearAnimating(e.propertyName)}
      style={height === null ? undefined : { height: `${height}px` }}
    >
      <div className={styles.autoHeightInner} ref={innerRef}>
        {children}
      </div>
    </div>
  );
}
