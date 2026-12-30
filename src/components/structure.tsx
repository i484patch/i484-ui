import { Check, Info, Moon, Sun, Warning, X, XCircle } from "@phosphor-icons/react";
import { animate, AnimatePresence, m, useMotionValue } from "motion/react";
import type { Variants } from "motion/react";
import type { CSSProperties, FocusEvent, PointerEvent, ReactNode } from "react";
import {
  createContext,
  forwardRef,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { I484_SPRING_GLIDE, I484_TRANSITION_EXIT } from "../tokens/motion.ts";
import type { I484AccentId, I484ThemeId } from "../tokens/palette.ts";
import { I484_ACCENT_OPTIONS, I484_THEMES, isNeutralAccentValue } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import {
  computeReleaseVelocity,
  eventTimeStamp,
  GESTURE_FLING_VELOCITY,
  GESTURE_RUBBER_BAND,
  pushPointerSample,
  type PointerSample,
  rubberBand,
} from "../utils/gesture.ts";
import { prefersReducedMotion } from "../utils/reduced-motion.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./structure.module.css";

/* --- SectionHeader (Fixed-position P3 section heading bar) --- */
export interface SectionHeaderProps {
  accent?: I484AccentId;
  action?: ReactNode;
  className?: string;
  code?: string;
  description?: string;
  title: string;
}

export function SectionHeader({
  accent,
  action,
  className,
  code,
  description,
  title,
}: SectionHeaderProps) {
  return (
    <div className={cn(styles.secHead, className)} data-i484-accent={accent}>
      <div className={styles.secLead}>
        <span aria-hidden="true" className={styles.secMark} />
        <div className={styles.secText}>
          <h2 className={styles.secTitle}>
            {code ? <span className={styles.secCode}>{code}.</span> : null}
            <span>{title}</span>
          </h2>
          {description ? <p className={styles.secDesc}>{description}</p> : null}
        </div>
      </div>
      {action ? <div className={styles.secAction}>{action}</div> : null}
    </div>
  );
}

/* --- SpecList (P3 Product-Package Key-Value Spec Sheet) --- */
export interface SpecListItem {
  key: string;
  label: string;
  mono?: boolean;
  value: ReactNode;
}

export interface SpecListProps {
  accent?: I484AccentId;
  className?: string;
  items: SpecListItem[];
  labelWidth?: number | string;
}

export function SpecList({ accent, className, items, labelWidth = 148 }: SpecListProps) {
  const widthCss = typeof labelWidth === "number" ? `${labelWidth}px` : labelWidth;

  return (
    <dl
      className={cn(styles.specList, className)}
      data-i484-accent={accent}
      style={{ "--_spec-label-w": widthCss } as CSSProperties}
    >
      {items.map((item) => (
        <div className={styles.specRow} key={item.key}>
          <dt className={styles.specLabel}>{item.label}</dt>
          <dd className={cn(styles.specValue, item.mono && styles.specValueMono)}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* --- ToastProvider & useToast (Stacked P3 Mini-Band Notifications) --- */
export type ToastTone = "accent" | "success" | "warning" | "danger";

export interface ToastInput {
  accent?: I484AccentId;
  /** Square-cell icon, designed for a Phosphor bold icon rather than text (default: tone icon). */
  code?: ReactNode;
  duration?: number;
  message: string;
  tone?: ToastTone;
}

interface ToastRecord extends ToastInput {
  id: string;
  tone: ToastTone;
}

interface ToastContextValue {
  dismiss: (id: string) => void;
  dismissAll: () => void;
  toast: (input: ToastInput) => string;
}

const ToastContext = createContext<ToastContextValue | null>(null);

interface ToastTimerEntry {
  handle: number | null;
  remaining: number;
  startedAt: number;
}

const SWIPE_LIMIT_PX = 140;
const SWIPE_DISMISS_PX = 72;

const TOAST_VARIANTS: Variants = {
  initial: { opacity: 0, y: 12, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * 96,
    y: 6,
    scale: 0.96,
    transition: I484_TRANSITION_EXIT,
  }),
};

function renderToneIcon(tone: ToastTone): ReactNode {
  switch (tone) {
    case "success":
      return <Check aria-hidden="true" size={14} weight="bold" />;
    case "warning":
      return <Warning aria-hidden="true" size={14} weight="bold" />;
    case "danger":
      return <XCircle aria-hidden="true" size={14} weight="bold" />;
    default:
      return <Info aria-hidden="true" size={14} weight="bold" />;
  }
}

export interface ToastProviderProps {
  children: ReactNode;
  duration?: number;
  max?: number;
}

export function ToastProvider({ children, duration = 3600, max = 4 }: ToastProviderProps) {
  const t = useI484T();
  const [items, setItems] = useState<ToastRecord[]>([]);
  const timersRef = useRef<Map<string, ToastTimerEntry>>(new Map());
  const seqRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    const entry = timersRef.current.get(id);
    if (entry) {
      if (entry.handle !== null) {
        window.clearTimeout(entry.handle);
      }
      timersRef.current.delete(id);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    for (const entry of timersRef.current.values()) {
      if (entry.handle !== null) {
        window.clearTimeout(entry.handle);
      }
    }
    timersRef.current.clear();
    setItems([]);
  }, []);

  const pauseTimer = useCallback((id: string) => {
    const entry = timersRef.current.get(id);
    if (!entry || entry.handle === null) {
      return;
    }
    window.clearTimeout(entry.handle);
    entry.handle = null;
    entry.remaining = Math.max(0, entry.remaining - (Date.now() - entry.startedAt));
  }, []);

  const resumeTimer = useCallback(
    (id: string) => {
      const entry = timersRef.current.get(id);
      if (!entry || entry.handle !== null) {
        return;
      }
      if (entry.remaining <= 0) {
        timersRef.current.delete(id);
        dismiss(id);
        return;
      }
      entry.startedAt = Date.now();
      entry.handle = window.setTimeout(() => {
        timersRef.current.delete(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
      }, entry.remaining);
    },
    [dismiss],
  );

  const toast = useCallback(
    (input: ToastInput) => {
      seqRef.current += 1;
      const id = `i484-toast-${seqRef.current}`;
      const tone: ToastTone = input.tone ?? "accent";
      const record: ToastRecord = { ...input, id, tone };

      setItems((prev) => {
        const next = [...prev, record];
        if (next.length > max) {
          const overflow = next.slice(0, next.length - max);
          for (const dropped of overflow) {
            const entry = timersRef.current.get(dropped.id);
            if (entry) {
              if (entry.handle !== null) {
                window.clearTimeout(entry.handle);
              }
              timersRef.current.delete(dropped.id);
            }
          }
          return next.slice(next.length - max);
        }
        return next;
      });

      const ms = input.duration ?? duration;
      if (ms > 0) {
        const entry: ToastTimerEntry = {
          handle: null,
          remaining: ms,
          startedAt: Date.now(),
        };
        entry.handle = window.setTimeout(() => {
          timersRef.current.delete(id);
          setItems((prev) => prev.filter((item) => item.id !== id));
        }, ms);
        timersRef.current.set(id, entry);
      }

      return id;
    },
    [duration, max],
  );

  useEffect(
    () => () => {
      for (const entry of timersRef.current.values()) {
        if (entry.handle !== null) {
          window.clearTimeout(entry.handle);
        }
      }
      timersRef.current.clear();
    },
    [],
  );

  const ctx = useMemo(() => ({ toast, dismiss, dismissAll }), [toast, dismiss, dismissAll]);

  return (
    <ToastContext.Provider value={ctx}>
      {children}
      <section
        aria-label={t("notifications", "通知一覧")}
        aria-live="polite"
        className={styles.toastViewport}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item) => (
            <ToastItem
              item={item}
              key={item.id}
              onDismiss={dismiss}
              onPause={pauseTimer}
              onResume={resumeTimer}
            />
          ))}
        </AnimatePresence>
      </section>
    </ToastContext.Provider>
  );
}

interface ToastItemProps {
  item: ToastRecord;
  onDismiss: (id: string) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
}

interface ToastDragState {
  active: boolean;
  dragging: boolean;
  dx: number;
  dy: number;
  horizontal: boolean | null;
  pointerId: number | null;
  samples: PointerSample[];
  startX: number;
  startY: number;
}

const ToastItem = forwardRef<HTMLOutputElement, ToastItemProps>(function ToastItem(
  { item, onDismiss, onPause, onResume },
  ref,
) {
  const t = useI484T();
  const x = useMotionValue(0);
  const [dragging, setDragging] = useState(false);
  const [exitDir, setExitDir] = useState(0);
  const interactionRef = useRef({ drag: false, focus: false, hover: false });
  const dragRef = useRef<ToastDragState>({
    active: false,
    dragging: false,
    dx: 0,
    dy: 0,
    horizontal: null,
    pointerId: null,
    samples: [],
    startX: 0,
    startY: 0,
  });
  const snapAnimRef = useRef<ReturnType<typeof animate> | null>(null);
  const dismissTimerRef = useRef<number | null>(null);

  const syncPaused = useCallback(() => {
    const { drag, focus, hover } = interactionRef.current;
    if (drag || focus || hover) {
      onPause(item.id);
    } else {
      onResume(item.id);
    }
  }, [item.id, onPause, onResume]);

  useEffect(
    () => () => {
      snapAnimRef.current?.stop();
      if (dismissTimerRef.current !== null) {
        window.clearTimeout(dismissTimerRef.current);
      }
    },
    [],
  );

  function snapBack(element: HTMLElement | null) {
    snapAnimRef.current?.stop();
    snapAnimRef.current = null;
    if (prefersReducedMotion(element)) {
      x.set(0);
      return;
    }
    const controls = animate(x, 0, { bounce: 0.04, type: "spring", visualDuration: 0.2 });
    snapAnimRef.current = controls;
    controls.finished
      .then(() => {
        if (snapAnimRef.current === controls) {
          snapAnimRef.current = null;
        }
      })
      .catch(() => {
        if (snapAnimRef.current === controls) {
          snapAnimRef.current = null;
        }
      });
  }

  function handlePointerDown(event: PointerEvent<HTMLOutputElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    const target = event.target as Element | null;
    if (target?.closest("button") || dismissTimerRef.current !== null) {
      return;
    }
    snapAnimRef.current?.stop();
    snapAnimRef.current = null;
    x.set(0);
    dragRef.current = {
      active: true,
      dragging: false,
      dx: 0,
      dy: 0,
      horizontal: null,
      pointerId: event.pointerId,
      samples: [{ x: event.clientX, y: event.clientY, t: eventTimeStamp(event) }],
      startX: event.clientX,
      startY: event.clientY,
    };
    interactionRef.current.drag = true;
    syncPaused();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic pointer events without an active pointerId
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLOutputElement>) {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) {
      return;
    }
    pushPointerSample(drag.samples, event.clientX, event.clientY, eventTimeStamp(event));
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    drag.dx = dx;
    drag.dy = dy;
    if (drag.horizontal === null) {
      if (Math.abs(dx) < 4 && Math.abs(dy) < 4) {
        return;
      }
      drag.horizontal = Math.abs(dx) >= Math.abs(dy);
    }
    if (!drag.horizontal) {
      return;
    }
    if (!drag.dragging) {
      drag.dragging = true;
      setDragging(true);
    }
    x.set(rubberBand(dx, -SWIPE_LIMIT_PX, SWIPE_LIMIT_PX, GESTURE_RUBBER_BAND));
  }

  function finishPointer(event: PointerEvent<HTMLOutputElement>, cancelled: boolean) {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) {
      return;
    }
    drag.active = false;
    const wasDragging = drag.dragging;
    drag.dragging = false;
    drag.pointerId = null;
    setDragging(false);
    interactionRef.current.drag = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic pointer events without an active pointerId
    }
    const element = event.currentTarget;
    if (cancelled || !wasDragging) {
      if (wasDragging) {
        snapBack(element);
      }
      syncPaused();
      return;
    }
    pushPointerSample(drag.samples, event.clientX, event.clientY, eventTimeStamp(event));
    const { vx } = computeReleaseVelocity(drag.samples);
    const shouldDismiss =
      Math.abs(drag.dx) >= SWIPE_DISMISS_PX || Math.abs(vx) >= GESTURE_FLING_VELOCITY;
    if (shouldDismiss) {
      setExitDir(drag.dx >= 0 ? 1 : -1);
      dismissTimerRef.current = window.setTimeout(() => {
        dismissTimerRef.current = null;
        onDismiss(item.id);
      }, 0);
      return;
    }
    snapBack(element);
    syncPaused();
  }

  function handleFocus(event: FocusEvent<HTMLOutputElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    interactionRef.current.focus = true;
    syncPaused();
  }

  function handleBlur(event: FocusEvent<HTMLOutputElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    interactionRef.current.focus = false;
    syncPaused();
  }

  return (
    <m.output
      animate="animate"
      className={cn(styles.toastItem, dragging && styles.toastItemDragging)}
      custom={exitDir}
      data-i484-accent={item.accent}
      exit="exit"
      initial="initial"
      layout="position"
      onBlur={handleBlur}
      onFocus={handleFocus}
      onPointerCancel={(event) => finishPointer(event, true)}
      onPointerDown={handlePointerDown}
      onPointerEnter={() => {
        interactionRef.current.hover = true;
        syncPaused();
      }}
      onPointerLeave={() => {
        interactionRef.current.hover = false;
        syncPaused();
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishPointer(event, false)}
      ref={ref}
      style={{ x }}
      transition={I484_SPRING_GLIDE}
      variants={TOAST_VARIANTS}
    >
      <span aria-hidden="true" className={cn(styles.toastCell, styles[`toastCell_${item.tone}`])}>
        {item.code ?? renderToneIcon(item.tone)}
      </span>
      <span className={styles.toastBody}>{item.message}</span>
      <button
        aria-label={t("closeNotifications", "通知を閉じる")}
        className={styles.toastCloseBtn}
        onClick={() => onDismiss(item.id)}
        type="button"
      >
        <X aria-hidden="true" size={14} weight="bold" />
      </button>
    </m.output>
  );
});

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a <ToastProvider>");
  }
  return ctx;
}

/* --- AccentPicker (Neutral Black + 12 Japanese Matte Pigments Selector) --- */
export interface AccentPickerProps {
  className?: string;
  compact?: boolean;
  onValueChange: (accent: I484AccentId) => void;
  showHex?: boolean;
  value: I484AccentId;
}

export function AccentPicker({
  value,
  onValueChange,
  showHex = false,
  compact = false,
  className,
}: AccentPickerProps) {
  const t = useI484T();
  const accentDefs = I484_ACCENT_OPTIONS;
  return (
    <fieldset
      aria-label={t("pigmentsAria", "和顔料アクセント")}
      className={cn(styles.accentGrid, compact && styles.accentGridCompact, className)}
    >
      {accentDefs.map((item) => {
        const active = item.id === value;
        const isNeutral = isNeutralAccentValue(item.id);
        return (
          <Fragment key={item.id}>
            <button
              aria-pressed={active}
              className={cn(
                styles.accentBtn,
                active && styles.accentBtnActive,
                compact && styles.accentBtnCompact,
              )}
              data-i484-accent={item.id}
              onClick={() => onValueChange(item.id)}
              title={`${item.name} (${item.hex})`}
              type="button"
            >
              <span
                aria-hidden="true"
                className={cn(styles.accentSwatch, isNeutral && styles.accentSwatchNeutral)}
                style={isNeutral ? undefined : { backgroundColor: item.hex }}
              />
              <span className={styles.accentName}>{item.name}</span>
              {showHex ? <span className={styles.accentHex}>{item.hex}</span> : null}
            </button>
            {isNeutral ? <span aria-hidden="true" className={styles.accentDivider} /> : null}
          </Fragment>
        );
      })}
    </fieldset>
  );
}

/* --- ThemeControls (2 Base Themes + Neutral Black + 12 Pigments) --- */
export interface ThemeControlsProps {
  accent: I484AccentId;
  className?: string;
  onAccentChange: (accent: I484AccentId) => void;
  onThemeChange: (theme: I484ThemeId) => void;
  showHex?: boolean;
  theme: I484ThemeId;
}

export function ThemeControls({
  theme,
  onThemeChange,
  accent,
  onAccentChange,
  showHex = false,
  className,
}: ThemeControlsProps) {
  const t = useI484T();
  return (
    <div className={cn(styles.themeControls, className)}>
      <div className={styles.themeBarRow}>
        <fieldset aria-label={t("themeBaseAria", "土台テーマ")} className={styles.railGroup}>
          {I484_THEMES.map((item) => {
            const active = item.id === theme;
            return (
              <button
                aria-label={item.name}
                aria-pressed={active}
                className={cn(styles.railBtn, active && styles.railBtnActive)}
                key={item.id}
                onClick={() => onThemeChange(item.id)}
                title={item.name}
                type="button"
              >
                {item.id === "light" ? (
                  <Sun aria-hidden="true" size={14} weight="bold" />
                ) : (
                  <Moon aria-hidden="true" size={14} weight="bold" />
                )}
              </button>
            );
          })}
        </fieldset>
      </div>

      <AccentPicker onValueChange={onAccentChange} showHex={showHex} value={accent} />
    </div>
  );
}
