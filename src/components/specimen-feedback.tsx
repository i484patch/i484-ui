import {
  ArrowCounterClockwise,
  ArrowRight,
  Check,
  Clock,
  Cursor,
  Hand,
  Lightning,
  LockSimple,
  MagnifyingGlassPlus,
  PencilSimple,
  Target,
  Warning,
} from "@phosphor-icons/react";
import type {
  CSSProperties,
  ChangeEvent as ReactChangeEvent,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useCompletionEcho } from "../utils/completion-echo.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./specimen-feedback.module.css";

/* -------------------------------------------------------------------------- */
/* Shared helpers                                                             */
/* -------------------------------------------------------------------------- */

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(Math.max(value, min), max);
}

function padNumber(value: number, length: number): string {
  return String(value).padStart(length, "0");
}

/* ============================================================================
 * 1. MechanicalFlag (#41)
 * ============================================================================ */
export type MechanicalFlagTone = "neutral" | "warning" | "success" | "danger";

export interface MechanicalFlagState {
  hint?: string;
  icon?: ReactNode;
  id: string;
  label: string;
  sublabel?: string;
  tone?: MechanicalFlagTone;
}

export interface MechanicalFlagProps {
  className?: string;
  defaultValue?: string;
  kicker?: string;
  onChange?: (id: string) => void;
  states?: readonly MechanicalFlagState[];
  value?: string;
}

function flagIconForTone(tone: MechanicalFlagTone): ReactNode {
  if (tone === "warning") {
    return <Lightning aria-hidden="true" size={20} weight="bold" />;
  }
  if (tone === "success") {
    return <Check aria-hidden="true" size={20} weight="bold" />;
  }
  if (tone === "danger") {
    return <Warning aria-hidden="true" size={20} weight="bold" />;
  }
  return <Clock aria-hidden="true" size={20} weight="bold" />;
}

function useDefaultFlagStates(t: ReturnType<typeof useI484T>): readonly MechanicalFlagState[] {
  return [
    {
      id: "idle",
      label: t("flagIdle", "IDLE"),
      sublabel: t("flagIdleSub", "待機"),
      hint: t("flagIdleHint", "待機中 — タブを押すと次の状態へ切り替わります"),
      tone: "neutral",
    },
    {
      id: "sync",
      label: t("flagSync", "SYNC"),
      sublabel: t("flagSyncSub", "同期中"),
      hint: t("flagSyncHint", "同期中 — データを送信しています"),
      tone: "warning",
    },
    {
      id: "ok",
      label: t("flagOk", "OK"),
      sublabel: t("flagOkSub", "正常"),
      hint: t("flagOkHint", "正常 — 同期が完了しました"),
      tone: "success",
    },
    {
      id: "err",
      label: t("flagErr", "ERR"),
      sublabel: t("flagErrSub", "異常"),
      hint: t("flagErrHint", "異常 — 状態を確認してください"),
      tone: "danger",
    },
  ];
}

export function MechanicalFlag({
  className,
  states,
  value,
  defaultValue,
  onChange,
  kicker,
}: MechanicalFlagProps) {
  const t = useI484T();
  const defaultStates = useDefaultFlagStates(t);
  const resolvedStates = states && states.length > 0 ? states : defaultStates;
  const [internalValue, setInternalValue] = useState(defaultValue ?? resolvedStates[0]?.id ?? "");
  const effectiveValue = value ?? internalValue;
  const currentIndex = Math.max(
    0,
    resolvedStates.findIndex((state) => state.id === effectiveValue),
  );
  const current = resolvedStates[currentIndex] ?? resolvedStates[0];
  const tone = current?.tone ?? "neutral";

  function select(id: string) {
    if (value === undefined) {
      setInternalValue(id);
    }
    onChange?.(id);
  }

  function cycle() {
    if (!current) {
      return;
    }
    const next = resolvedStates[(currentIndex + 1) % resolvedStates.length];
    if (next) {
      select(next.id);
    }
  }

  const sublabel = current?.sublabel ?? current?.label ?? "";

  return (
    <div className={cn(styles.root, styles.flagRoot, className)}>
      <div className={styles.fbHead}>
        <span className={styles.fbTag}>
          <Target aria-hidden="true" size={13} weight="bold" />
          {kicker ?? "MECHANICAL FLAG"}
        </span>
        <span className={styles.fbReadout}>
          {current?.label ?? "—"} / {padNumber(resolvedStates.length, 2)}
        </span>
      </div>

      {current ? (
        <button
          data-i484-press="row"
          data-i484-focus="ring"
          aria-label={t("flagButtonAria", "現在の状態は {label}（{sublabel}）。押して次の状態へ", {
            label: current.label,
            sublabel,
          })}
          className={styles.flagViewport}
          data-state={current.id}
          data-tone={tone}
          onClick={cycle}
          type="button"
        >
          <span aria-hidden="true" className={styles.flagRivetLeft} />
          <span aria-hidden="true" className={styles.flagRivetRight} />
          <span className={styles.flagPlate} key={current.id}>
            <span className={styles.flagIcon}>{current.icon ?? flagIconForTone(tone)}</span>
            <span className={styles.flagText}>
              <span className={styles.flagLabel}>{current.label}</span>
              {sublabel ? <span className={styles.flagJp}>{sublabel}</span> : null}
            </span>
          </span>
        </button>
      ) : null}

      <fieldset aria-label={t("flagStatesAria", "状態切替")} className={styles.flagButtons}>
        {resolvedStates.map((state) => {
          const active = state.id === current?.id;
          return (
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-pressed={active}
              className={styles.flagBtn}
              data-active={active ? "true" : "false"}
              data-state={state.id}
              data-tone={state.tone ?? "neutral"}
              key={state.id}
              onClick={() => select(state.id)}
              type="button"
            >
              <span aria-hidden="true" className={styles.flagLed} />
              {state.label}
            </button>
          );
        })}
      </fieldset>

      <p aria-live="polite" className={styles.fbHint}>
        {current?.hint ?? ""}
      </p>
    </div>
  );
}

/* ============================================================================
 * 2. FocusBracketTracker (#42)
 * ============================================================================ */
export interface FocusBracketTrackerItem {
  icon?: ReactNode;
  id: string;
  label: string;
}

export interface FocusBracketTrackerProps {
  ariaLabel?: string;
  className?: string;
  defaultSelectedIndex?: number;
  hint?: string;
  items?: readonly FocusBracketTrackerItem[];
  kicker?: string;
  onSelectedChange?: (index: number) => void;
  selectedIndex?: number;
}

const RETICLE_PAD = 3;

interface ReticleRect {
  height: number;
  left: number;
  top: number;
  width: number;
}

function useDefaultFocusItems(t: ReturnType<typeof useI484T>): readonly FocusBracketTrackerItem[] {
  return [
    {
      id: "select",
      label: t("focusToolSelect", "選択"),
      icon: <Cursor aria-hidden="true" size={18} weight="bold" />,
    },
    {
      id: "draw",
      label: t("focusToolDraw", "描画"),
      icon: <PencilSimple aria-hidden="true" size={18} weight="bold" />,
    },
    {
      id: "zoom",
      label: t("focusToolZoom", "拡大"),
      icon: <MagnifyingGlassPlus aria-hidden="true" size={18} weight="bold" />,
    },
    {
      id: "pan",
      label: t("focusToolPan", "移動"),
      icon: <Hand aria-hidden="true" size={18} weight="bold" />,
    },
  ];
}

export function FocusBracketTracker({
  className,
  items,
  selectedIndex,
  defaultSelectedIndex = 0,
  onSelectedChange,
  kicker,
  hint,
  ariaLabel,
}: FocusBracketTrackerProps) {
  const t = useI484T();
  const defaultItems = useDefaultFocusItems(t);
  const resolvedItems = items ?? defaultItems;
  const maxIndex = Math.max(resolvedItems.length - 1, 0);
  const [internalSelected, setInternalSelected] = useState(() =>
    clampNumber(defaultSelectedIndex, 0, maxIndex),
  );
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [rect, setRect] = useState<ReticleRect | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selected =
    resolvedItems.length > 0 ? clampNumber(selectedIndex ?? internalSelected, 0, maxIndex) : 0;
  const active = clampNumber(hovered ?? focused ?? selected, 0, maxIndex);
  const activeTool = resolvedItems[active];
  const selectedTool = resolvedItems[selected];

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const tile = tileRefs.current[active];
    if (!frame || !tile || !activeTool) {
      return undefined;
    }
    const measure = () => {
      const frameRect = frame.getBoundingClientRect();
      const tileRect = tile.getBoundingClientRect();
      const next: ReticleRect = {
        left: tileRect.left - frameRect.left - frame.clientLeft - RETICLE_PAD,
        top: tileRect.top - frameRect.top - frame.clientTop - RETICLE_PAD,
        width: tileRect.width + RETICLE_PAD * 2,
        height: tileRect.height + RETICLE_PAD * 2,
      };
      setRect((previous) => {
        if (
          previous &&
          previous.left === next.left &&
          previous.top === next.top &&
          previous.width === next.width &&
          previous.height === next.height
        ) {
          return previous;
        }
        return next;
      });
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      return undefined;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(tile);
    return () => observer.disconnect();
  }, [active, activeTool]);

  function select(index: number) {
    if (selectedIndex === undefined) {
      setInternalSelected(index);
    }
    onSelectedChange?.(index);
  }

  const hintText =
    hint ??
    t("focusHint", "ホバー / フォーカスで 1px コーナー枠が追従（{label}）— クリックで選択を固定", {
      label: activeTool?.label ?? "",
    });

  return (
    <div className={cn(styles.root, styles.focusRoot, className)}>
      <div className={styles.fbHead}>
        <span className={styles.fbTag}>
          <MagnifyingGlassPlus aria-hidden="true" size={13} weight="bold" />
          {kicker ?? "FOCUS BRACKET"}
        </span>
        <span className={styles.fbReadout}>
          {t("focusSelected", "選択: {label}", { label: selectedTool?.label ?? "" })}
        </span>
      </div>

      <div className={styles.focusFrame} ref={frameRef}>
        <fieldset
          aria-label={ariaLabel ?? t("focusGroupAria", "ツール")}
          className={styles.focusGrid}
        >
          {resolvedItems.map((tool, index) => (
            <button
              data-i484-press="row"
              data-i484-focus="ring"
              aria-pressed={selected === index}
              className={styles.focusTile}
              key={tool.id}
              onBlur={() => setFocused((previous) => (previous === index ? null : previous))}
              onClick={() => select(index)}
              onFocus={() => setFocused(index)}
              onPointerEnter={() => setHovered(index)}
              onPointerLeave={() =>
                setHovered((previous) => (previous === index ? null : previous))
              }
              ref={(node) => {
                tileRefs.current[index] = node;
              }}
              type="button"
            >
              <span className={styles.focusTileIcon}>
                {tool.icon ?? <span aria-hidden="true">{tool.label.slice(0, 1)}</span>}
              </span>
              <span className={styles.focusTileLabel}>{tool.label}</span>
            </button>
          ))}
        </fieldset>

        {rect ? (
          <div
            aria-hidden="true"
            className={styles.focusReticle}
            style={{ height: rect.height, left: rect.left, top: rect.top, width: rect.width }}
          >
            <span className={cn(styles.focusCorner, styles.focusCornerTL)} />
            <span className={cn(styles.focusCorner, styles.focusCornerTR)} />
            <span className={cn(styles.focusCorner, styles.focusCornerBL)} />
            <span className={cn(styles.focusCorner, styles.focusCornerBR)} />
          </div>
        ) : null}
      </div>

      <p className={styles.fbHint} data-i484-hint="">
        {hintText}
      </p>
    </div>
  );
}

/* ============================================================================
 * 3. SlideUnlockBar (#44)
 * ============================================================================ */
export interface SlideUnlockBarProps {
  ariaLabel?: string;
  className?: string;
  defaultLocked?: boolean;
  hint?: string;
  kicker?: string;
  locked?: boolean;
  lockedLabel?: string;
  onConfirm?: () => void;
  onLockedChange?: (locked: boolean) => void;
  onReset?: () => void;
  resetLabel?: string;
  step?: number;
  threshold?: number;
}

const SLIDE_DETENT = 86;

export function SlideUnlockBar({
  className,
  threshold = SLIDE_DETENT,
  step = 12,
  locked,
  defaultLocked = false,
  onLockedChange,
  onConfirm,
  onReset,
  ariaLabel,
  hint,
  resetLabel,
  kicker,
  lockedLabel,
}: SlideUnlockBarProps) {
  const t = useI484T();
  const [value, setValue] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [internalLocked, setInternalLocked] = useState(defaultLocked);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { active: echoActive, pulse: echoPulse, trigger: triggerEcho } = useCompletionEcho(rootRef);
  const isLocked = locked ?? internalLocked;
  const lockedRef = useRef(isLocked);
  const previousLockedRef = useRef(isLocked);
  const safeThreshold = clampNumber(threshold, 1, 100);
  const safeStep = Math.max(1, Math.abs(step));

  useEffect(() => {
    lockedRef.current = isLocked;
  }, [isLocked]);

  useEffect(() => {
    const wasLocked = previousLockedRef.current;
    previousLockedRef.current = isLocked;
    if (!isLocked || wasLocked) {
      return;
    }
    triggerEcho();
  }, [isLocked, triggerEcho]);

  function lockSlide() {
    if (lockedRef.current) {
      return;
    }
    setDragging(false);
    setValue(100);
    if (locked === undefined) {
      lockedRef.current = true;
      setInternalLocked(true);
    } else {
      lockedRef.current = locked;
    }
    onLockedChange?.(true);
    onConfirm?.();
  }

  function handleReset() {
    setDragging(false);
    setValue(0);
    if (locked === undefined) {
      lockedRef.current = false;
      setInternalLocked(false);
    } else {
      lockedRef.current = locked;
    }
    onLockedChange?.(false);
    onReset?.();
  }

  function handleRangeChange(event: ReactChangeEvent<HTMLInputElement>) {
    if (lockedRef.current) {
      return;
    }
    const next = Number(event.target.value);
    if (next >= safeThreshold) {
      lockSlide();
      return;
    }
    setValue(next);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLInputElement>) {
    if (lockedRef.current) {
      return;
    }
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLInputElement>) {
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    }
    if (lockedRef.current) {
      return;
    }
    setDragging(false);
    setValue(0);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (lockedRef.current) {
      return;
    }
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = value + safeStep;
      if (next >= safeThreshold) {
        lockSlide();
        return;
      }
      setValue(next);
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      setValue(Math.max(0, value - safeStep));
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      lockSlide();
      return;
    }
    if (event.key === "Home" || event.key === "Escape") {
      event.preventDefault();
      setValue(0);
    }
  }

  return (
    <div className={cn(styles.root, styles.slideRoot, className)} ref={rootRef}>
      <div className={styles.fbHead}>
        <span className={styles.fbTag}>
          <LockSimple aria-hidden="true" size={13} weight="bold" />
          {kicker ?? "SLIDE UNLOCK"}
        </span>
        <span className={styles.fbReadout}>
          {isLocked ? (lockedLabel ?? "LOCKED") : `${value}%`}
        </span>
      </div>

      <div
        className={styles.slideShell}
        style={{ "--slide-ratio": String(value / 100) } as CSSProperties}
      >
        <input
          aria-label={ariaLabel ?? t("slideAria", "右へスライドして確定")}
          aria-valuetext={
            isLocked
              ? t("slideLockedValue", "確定済み")
              : t("slideValue", "スライド {value}%", { value })
          }
          className={styles.slideInput}
          disabled={isLocked}
          max={100}
          min={0}
          onChange={handleRangeChange}
          onKeyDown={handleKeyDown}
          onPointerCancel={handlePointerEnd}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerEnd}
          step={1}
          type="range"
          value={value}
        />
        <div
          aria-hidden="true"
          className={styles.slideTrack}
          data-dragging={dragging ? "true" : "false"}
          data-locked={isLocked ? "true" : "false"}
        >
          <span className={styles.slideFill} />
          <span className={styles.slideDetent} />
          <span className={styles.slideThumb}>
            {isLocked ? <Check size={18} weight="bold" /> : <ArrowRight size={18} weight="bold" />}
          </span>
        </div>
        {isLocked && echoActive ? (
          <span
            aria-hidden="true"
            className={styles.slideEcho}
            data-i484-echo=""
            data-i484-echo-tone="accent"
            key={`slide-echo-${echoPulse}`}
          />
        ) : null}
      </div>

      <div className={styles.slideFoot}>
        <span
          aria-live="polite"
          className={styles.slideStatus}
          data-locked={isLocked ? "true" : "false"}
        >
          {isLocked ? (
            <>
              <Check aria-hidden="true" size={13} weight="bold" />
              {t("slideLockedStatus", "確定済み — ロックしました")}
            </>
          ) : (
            (hint ?? t("slideHint", "右端までドラッグ / End キーで確定"))
          )}
        </span>
        <button
          data-i484-surface="grain"
          className={styles.fbReset}
          data-i484-focus="ring"
          data-i484-press="grain"
          disabled={!isLocked}
          onClick={handleReset}
          type="button"
        >
          <ArrowCounterClockwise aria-hidden="true" size={13} weight="bold" />
          {resetLabel ?? t("slideReset", "リセット")}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. ComboClickCounter (#45)
 * ============================================================================ */
export interface ComboClickCounterState {
  filled: number;
  locked: boolean;
  streak: number;
  total: number;
}

export interface ComboClickCounterProps {
  className?: string;
  cubes?: number;
  kicker?: string;
  onStateChange?: (state: ComboClickCounterState) => void;
  resetMs?: number;
  target?: number;
}

const COMBO_TARGET = 5;
const COMBO_RESET_MS = 1600;

export function ComboClickCounter({
  className,
  target = COMBO_TARGET,
  resetMs = COMBO_RESET_MS,
  cubes,
  kicker,
  onStateChange,
}: ComboClickCounterProps) {
  const t = useI484T();
  const safeTarget = Math.min(12, Math.max(1, Math.round(target)));
  const safeCubes = Math.min(12, Math.max(1, Math.round(cubes ?? safeTarget)));
  const safeResetMs = Math.max(0, resetMs);
  const [streak, setStreak] = useState(0);
  const [total, setTotal] = useState(0);
  const [locked, setLocked] = useState(false);
  const streakRef = useRef(0);
  const totalRef = useRef(0);
  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  function clearResetTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function emit(streakNext: number, totalNext: number, lockedNext: boolean) {
    onStateChange?.({
      streak: streakNext,
      total: totalNext,
      locked: lockedNext,
      filled: Math.min(streakNext, safeTarget),
    });
  }

  function scheduleReset() {
    clearResetTimer();
    if (safeResetMs <= 0) {
      return;
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      streakRef.current = 0;
      setStreak(0);
      emit(0, totalRef.current, lockedRef.current);
    }, safeResetMs);
  }

  function handleTap() {
    const nextStreak = streakRef.current + 1;
    const nextTotal = totalRef.current + 1;
    streakRef.current = nextStreak;
    totalRef.current = nextTotal;
    setStreak(nextStreak);
    setTotal(nextTotal);
    if (nextStreak >= safeTarget) {
      lockedRef.current = true;
      setLocked(true);
      clearResetTimer();
      emit(nextStreak, nextTotal, true);
      return;
    }
    if (!lockedRef.current) {
      scheduleReset();
    }
    emit(nextStreak, nextTotal, lockedRef.current);
  }

  function handleReset() {
    clearResetTimer();
    streakRef.current = 0;
    totalRef.current = 0;
    lockedRef.current = false;
    setStreak(0);
    setTotal(0);
    setLocked(false);
    emit(0, 0, false);
  }

  const filled = Math.min(streak, safeTarget);
  const cubeList = Array.from({ length: safeCubes }, (_, index) => index);
  const seconds = Number((safeResetMs / 1000).toFixed(1));

  return (
    <div
      className={cn(styles.root, styles.comboRoot, className)}
      data-locked={locked ? "true" : "false"}
    >
      <div className={styles.fbHead}>
        <span className={styles.fbTag}>
          <Lightning aria-hidden="true" size={13} weight="bold" />
          {kicker ?? "COMBO COUNTER"}
        </span>
        <span className={styles.comboBadge} data-locked={locked ? "true" : "false"}>
          {locked ? (
            <LockSimple aria-hidden="true" size={12} weight="bold" />
          ) : (
            <Lightning aria-hidden="true" size={12} weight="bold" />
          )}
          {locked
            ? t("comboLockedBadge", "{target}+ LOCKED", { target: safeTarget })
            : t("comboStreakBadge", "STREAK {filled}/{target}", {
                filled,
                target: safeTarget,
              })}
        </span>
      </div>

      <div className={styles.comboPanel}>
        <button
          data-i484-press="key"
          data-i484-focus="ring"
          aria-label={`${streak} TAP COMBO — ${t("comboTapAria", "タップしてコンボを数える")}`}
          className={styles.comboTarget}
          onClick={handleTap}
          type="button"
        >
          <span aria-hidden="true" className={styles.comboTargetIcon}>
            <Lightning size={20} weight="bold" />
          </span>
          <span className={styles.comboReadout}>
            <span className={styles.comboCount}>{streak}</span>{" "}
            <span className={styles.comboUnit}>TAP COMBO</span>
          </span>
        </button>

        <div className={styles.comboMeterRow}>
          <span className={styles.comboMeterLabel}>STREAK</span>
          <div aria-hidden="true" className={styles.comboCubes}>
            {cubeList.map((cube) => (
              <span
                className={styles.comboCube}
                data-filled={cube < filled ? "true" : "false"}
                key={cube}
              />
            ))}
          </div>
          <span className={styles.comboMeterValue}>
            {filled}/{safeTarget}
          </span>
        </div>

        <div className={styles.comboFoot}>
          <span className={styles.comboFootText}>
            {t("comboFoot", "累計 {total} 回 / {seconds} 秒でリセット", {
              total,
              seconds,
            })}
          </span>
          <button
            data-i484-press="grain"
            data-i484-focus="ring"
            data-i484-surface="grain"
            className={styles.fbReset}
            disabled={streak === 0 && total === 0}
            onClick={handleReset}
            type="button"
          >
            <ArrowCounterClockwise aria-hidden="true" size={12} weight="bold" />
            {t("comboReset", "リセット")}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. CornerPulseFrame (#47)
 * ============================================================================ */
export interface CornerPulseFrameProps {
  actionLabel?: string;
  ariaLabel?: string;
  children?: ReactNode;
  className?: string;
  hint?: string;
  kicker?: string;
  onPulse?: (count: number) => void;
}

export function CornerPulseFrame({
  className,
  children,
  actionLabel,
  ariaLabel,
  hint,
  kicker,
  onPulse,
}: CornerPulseFrameProps) {
  const t = useI484T();
  const [pings, setPings] = useState(0);
  const pingsRef = useRef(0);
  const actionRef = useRef<HTMLButtonElement | null>(null);
  const echo = useCompletionEcho(actionRef, { maxEchoes: 3 });
  const visibleLabel = actionLabel ?? "PING";
  const actionAria = ariaLabel ?? t("pulseActionAria", "アクションを実行");

  function handlePing() {
    echo.trigger();
    pingsRef.current += 1;
    setPings(pingsRef.current);
    onPulse?.(pingsRef.current);
  }

  return (
    <div className={cn(styles.root, styles.pulseRoot, className)}>
      <div className={styles.fbHead}>
        <span className={styles.fbTag}>
          <Target aria-hidden="true" size={13} weight="bold" />
          {kicker ?? "CORNER PULSE"}
        </span>
        <output aria-live="polite" className={styles.fbReadout}>
          {t("pulseReadout", "PING {count}", { count: padNumber(pings, 2) })}
        </output>
      </div>

      <div className={styles.cornerStage}>
        <div className={styles.cornerWrap}>
          {echo.echoes.map((id) => (
            <span
              aria-hidden="true"
              className={styles.echoFrame}
              data-i484-echo=""
              data-i484-echo-tone="accent"
              key={id}
              onAnimationEnd={() => echo.handleAnimationEnd(id)}
            />
          ))}
          <button
            aria-label={children ? ariaLabel : `${visibleLabel} — ${actionAria}`}
            className={styles.actionCube}
            data-i484-focus="ring"
            data-i484-press="key"
            onClick={handlePing}
            ref={actionRef}
            type="button"
          >
            {children ?? (
              <>
                <Target aria-hidden="true" size={22} weight="bold" />
                <span className={styles.actionCubeLabel}>{visibleLabel}</span>
              </>
            )}
          </button>
        </div>
      </div>

      <p className={styles.fbHint} data-i484-hint="">
        {hint ?? t("pulseHint", "クリックで 1px エコー枠が +6px 拡張 — 140ms で消滅")}
      </p>
    </div>
  );
}
