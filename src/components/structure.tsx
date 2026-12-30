import { Check, Info, Moon, Sun, Warning, X, XCircle } from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import {
  createContext,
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
  const timersRef = useRef<Map<string, number>>(new Map());
  const seqRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    for (const timer of timersRef.current.values()) {
      window.clearTimeout(timer);
    }
    timersRef.current.clear();
    setItems([]);
  }, []);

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
            const timerHandle = timersRef.current.get(dropped.id);
            if (timerHandle !== undefined) {
              window.clearTimeout(timerHandle);
              timersRef.current.delete(dropped.id);
            }
          }
          return next.slice(next.length - max);
        }
        return next;
      });

      const ms = input.duration ?? duration;
      if (ms > 0) {
        const handle = window.setTimeout(() => {
          timersRef.current.delete(id);
          setItems((prev) => prev.filter((item) => item.id !== id));
        }, ms);
        timersRef.current.set(id, handle);
      }

      return id;
    },
    [duration, max],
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

  const ctx = useMemo(() => ({ toast, dismiss, dismissAll }), [toast, dismiss, dismissAll]);

  return (
    <ToastContext.Provider value={ctx}>
      {children}
      <section
        aria-label={t("notifications", "通知一覧")}
        aria-live="polite"
        className={styles.toastViewport}
      >
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <m.output
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={styles.toastItem}
              data-i484-accent={item.accent}
              exit={{
                opacity: 0,
                y: 6,
                scale: 0.97,
                transition: I484_TRANSITION_EXIT,
              }}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              key={item.id}
              layout
              transition={I484_SPRING_GLIDE}
            >
              <span
                aria-hidden="true"
                className={cn(styles.toastCell, styles[`toastCell_${item.tone}`])}
              >
                {item.code ?? renderToneIcon(item.tone)}
              </span>
              <span className={styles.toastBody}>{item.message}</span>
              <button
                aria-label={t("closeNotifications", "通知を閉じる")}
                className={styles.toastCloseBtn}
                onClick={() => dismiss(item.id)}
                type="button"
              >
                <X aria-hidden="true" size={14} weight="bold" />
              </button>
            </m.output>
          ))}
        </AnimatePresence>
      </section>
    </ToastContext.Provider>
  );
}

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
