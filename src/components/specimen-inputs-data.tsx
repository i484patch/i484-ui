import { ArrowCounterClockwise, Check, Minus, Plus, Stamp } from "@phosphor-icons/react";
import type { CSSProperties, KeyboardEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { prefersReducedMotion } from "../utils/reduced-motion.ts";
import { useI484I18n, useI484T } from "./i18n.tsx";

import styles from "./specimen-inputs-data.module.css";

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

function usePressedKey() {
  const [pressed, setPressed] = useState<string | null>(null);

  function bind(id: string) {
    return {
      onBlur: () => {
        setPressed((current) => (current === id ? null : current));
      },
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === "Enter" || event.key === " ") {
          setPressed(id);
        }
      },
      onKeyUp: (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === "Enter" || event.key === " ") {
          setPressed((current) => (current === id ? null : current));
        }
      },
      onPointerCancel: () => {
        setPressed((current) => (current === id ? null : current));
      },
      onPointerDown: () => {
        setPressed(id);
      },
      onPointerLeave: () => {
        setPressed((current) => (current === id ? null : current));
      },
      onPointerUp: () => {
        setPressed((current) => (current === id ? null : current));
      },
    };
  }

  return { bind, pressed };
}

/* ============================================================================
 * 1. MechanicalStepper (#06)
 * ============================================================================ */
export interface MechanicalStepperProps {
  /** Optional accessible name for the stepper group */
  ariaLabel?: string;
  className?: string;
  decrementLabel?: string;
  defaultValue?: number;
  formatValue?: (value: number) => string;
  incrementLabel?: string;
  label?: string;
  max?: number;
  min?: number;
  /** Native form field name (submits a hidden input when provided) */
  name?: string;
  onChange?: (value: number) => void;
  step?: number;
  value?: number;
}

export function MechanicalStepper({
  className,
  min = 0,
  max = 20,
  step = 1,
  value,
  defaultValue,
  onChange,
  label,
  ariaLabel,
  decrementLabel,
  incrementLabel,
  formatValue = (current) => padNumber(current, 2),
  name,
}: MechanicalStepperProps) {
  const t = useI484T();
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  const safeStep = Math.max(Math.abs(step) || 1, Number.EPSILON);
  const resolvedLabel = label ?? t("stepperLabel", "カウンター");
  const resolvedAriaLabel = ariaLabel ?? t("stepperGroupAria", "数値ステッパー");
  const resolvedDecrement =
    decrementLabel ?? t("stepperDecrement", "{step} 減らす", { step: safeStep });
  const resolvedIncrement =
    incrementLabel ?? t("stepperIncrement", "{step} 増やす", { step: safeStep });

  const clampValue = (raw: number) => clampNumber(raw, low, high);
  const [internalValue, setInternalValue] = useState(() => clampValue(defaultValue ?? low));
  const current = clampValue(value ?? internalValue);

  const [recoil, setRecoil] = useState<{ dir: "min" | "max"; id: number } | null>(null);
  const recoilTimerRef = useRef<number | null>(null);
  const { bind, pressed } = usePressedKey();

  useEffect(
    () => () => {
      if (recoilTimerRef.current !== null) {
        window.clearTimeout(recoilTimerRef.current);
      }
    },
    [],
  );

  function triggerRecoil(dir: "min" | "max") {
    if (recoilTimerRef.current !== null) {
      window.clearTimeout(recoilTimerRef.current);
    }
    setRecoil((previous) => ({ dir, id: (previous?.id ?? 0) + 1 }));
    recoilTimerRef.current = window.setTimeout(() => {
      recoilTimerRef.current = null;
      setRecoil(null);
    }, 180);
  }

  function stepBy(direction: 1 | -1) {
    const rawNext = current + direction * safeStep;
    const next = clampValue(Math.round(rawNext * 1_000_000) / 1_000_000);
    if (next === current) {
      triggerRecoil(direction < 0 ? "min" : "max");
      return;
    }
    if (value === undefined) {
      setInternalValue(next);
    }
    onChange?.(next);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowUp" || event.key === "ArrowRight") {
      event.preventDefault();
      stepBy(1);
    } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
      event.preventDefault();
      stepBy(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      if (current !== low) {
        if (value === undefined) {
          setInternalValue(low);
        }
        onChange?.(low);
      } else {
        triggerRecoil("min");
      }
    } else if (event.key === "End") {
      event.preventDefault();
      if (current !== high) {
        if (value === undefined) {
          setInternalValue(high);
        }
        onChange?.(high);
      } else {
        triggerRecoil("max");
      }
    }
  }

  const { onKeyDown: handleDecKeyDown, ...decBind } = bind("dec");
  const { onKeyDown: handleIncKeyDown, ...incBind } = bind("inc");

  const tickCount =
    Number.isInteger(low) && Number.isInteger(high) && high - low <= 40 ? high - low + 1 : 0;

  return (
    <fieldset aria-label={resolvedAriaLabel} className={cn(styles.root, className)}>
      <div className={styles.stepperBody}>
        <div className={styles.stepperHead}>
          <span className={styles.eyebrow}>{resolvedLabel}</span>
          <span className={styles.stepperUnit}>
            {min}–{max}
          </span>
        </div>
        <div className={styles.stepperRow}>
          <button
            {...decBind}
            aria-label={resolvedDecrement}
            className={styles.stepperBtn}
            data-i484-focus="ring"
            data-i484-press="key"
            data-pressed={pressed === "dec" ? "true" : "false"}
            onClick={() => stepBy(-1)}
            onKeyDown={(event) => {
              handleDecKeyDown(event);
              handleKeyDown(event);
            }}
            type="button"
          >
            <Minus aria-hidden="true" size={18} weight="bold" />
          </button>
          <div
            className={styles.stepperWindow}
            data-recoil={recoil?.dir ?? "none"}
            key={recoil?.id ?? 0}
          >
            <output aria-live="polite" className={styles.stepperValue}>
              {formatValue(current)}
            </output>
            <span aria-hidden="true" className={styles.stepperMax}>
              / {formatValue(high)}
            </span>
          </div>
          <button
            {...incBind}
            aria-label={resolvedIncrement}
            className={styles.stepperBtn}
            data-i484-focus="ring"
            data-i484-press="key"
            data-pressed={pressed === "inc" ? "true" : "false"}
            onClick={() => stepBy(1)}
            onKeyDown={(event) => {
              handleIncKeyDown(event);
              handleKeyDown(event);
            }}
            type="button"
          >
            <Plus aria-hidden="true" size={18} weight="bold" />
          </button>
        </div>
        {tickCount > 0 ? (
          <>
            <div aria-hidden="true" className={styles.stepperScale}>
              {Array.from({ length: tickCount }, (_, tick) => {
                const tickValue = low + tick;
                return (
                  <span
                    className={styles.stepperTick}
                    data-active={tickValue === current ? "true" : undefined}
                    data-major={tick % 5 === 0 ? "true" : undefined}
                    key={tickValue}
                  />
                );
              })}
            </div>
            <div aria-hidden="true" className={styles.stepperRange}>
              <span>{min}</span>
              <span>{max}</span>
            </div>
          </>
        ) : null}
        {name ? <input name={name} type="hidden" value={String(current)} /> : null}
      </div>
    </fieldset>
  );
}

/* ============================================================================
 * 2. TactileNumpad (#10)
 * ============================================================================ */
export interface TactileNumpadProps {
  className?: string;
  clearLabel?: string;
  defaultValue?: string;
  disabled?: boolean;
  digitAriaLabel?: (digit: string) => string;
  label?: string;
  maxLength?: number;
  name?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  submitLabel?: string;
  value?: string;
}

const NUMPAD_ROWS: readonly (readonly string[])[] = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["clear", "0", "submit"],
];

type NumpadNote =
  | { kind: "ready" }
  | { kind: "input" }
  | { kind: "cleared" }
  | { kind: "empty" }
  | { kind: "sent"; value: string };

function sanitizeDigits(raw: string, maxLength: number): string {
  return raw.replace(/[^0-9]/gu, "").slice(0, maxLength);
}

export function TactileNumpad({
  className,
  value,
  defaultValue = "",
  onChange,
  onSubmit,
  maxLength = 6,
  label,
  clearLabel,
  submitLabel,
  digitAriaLabel,
  disabled = false,
  name,
}: TactileNumpadProps) {
  const t = useI484T();
  const safeMax = Math.min(12, Math.max(1, Math.round(maxLength)));
  const resolvedLabel = label ?? t("numpadLabel", "入力");
  const resolvedClearLabel = clearLabel ?? t("numpadClear", "クリア");
  const resolvedSubmitLabel = submitLabel ?? t("numpadSubmit", "送信");

  const [internalValue, setInternalValue] = useState(() => sanitizeDigits(defaultValue, safeMax));
  const entry = sanitizeDigits(value ?? internalValue, safeMax);
  const [note, setNote] = useState<NumpadNote>({ kind: "ready" });
  const { bind, pressed } = usePressedKey();

  function commit(nextRaw: string) {
    const next = sanitizeDigits(nextRaw, safeMax);
    if (value === undefined) {
      setInternalValue(next);
    }
    onChange?.(next);
  }

  function pressDigit(digit: string) {
    if (disabled || entry.length >= safeMax) {
      return;
    }
    const next = sanitizeDigits(entry === "0" ? digit : `${entry}${digit}`, safeMax);
    commit(next);
    setNote({ kind: "input" });
  }

  function pressClear() {
    if (disabled) {
      return;
    }
    commit("");
    setNote({ kind: "cleared" });
  }

  function pressSubmit() {
    if (disabled) {
      return;
    }
    if (entry === "") {
      setNote({ kind: "empty" });
      return;
    }
    const submitted = entry;
    onSubmit?.(submitted);
    commit("");
    setNote({ kind: "sent", value: submitted });
  }

  function pressBackspace() {
    if (disabled || entry === "") {
      return;
    }
    commit(entry.slice(0, -1));
    setNote({ kind: "input" });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (event.key === "Backspace") {
      event.preventDefault();
      pressBackspace();
      return;
    }
    if (event.key.length === 1 && event.key >= "0" && event.key <= "9") {
      event.preventDefault();
      pressDigit(event.key);
    }
  }

  let noteText = t("numpadReady", "準備完了");
  if (note.kind === "input") {
    noteText = t("numpadInputNote", "入力");
  } else if (note.kind === "cleared") {
    noteText = t("numpadCleared", "クリア済み");
  } else if (note.kind === "empty") {
    noteText = t("numpadEmpty", "未入力");
  } else if (note.kind === "sent") {
    noteText = t("numpadSent", "{value} を送信", { value: note.value });
  }

  const display = entry === "" ? "0" : entry;

  return (
    <fieldset aria-label={resolvedLabel} className={cn(styles.root, className)}>
      <div className={styles.numReadout}>
        <div className={styles.numReadoutHead}>
          <span className={styles.eyebrow}>{resolvedLabel}</span>
          <span aria-hidden="true" className={styles.numCount}>
            {entry.length} / {safeMax}
          </span>
        </div>
        <div className={styles.numDisplay}>
          <output aria-live="polite" className={styles.numValue}>
            {display}
          </output>
          {entry.length > 0 && entry.length < safeMax ? (
            <span aria-hidden="true" className={styles.numCaret} />
          ) : null}
        </div>
        <div aria-live="polite" className={styles.numNote}>
          {noteText}
        </div>
      </div>
      <div className={styles.numGrid}>
        {NUMPAD_ROWS.map((row, rowIndex) =>
          row.map((key) => {
            const id = `num-${rowIndex}-${key}`;
            const isClear = key === "clear";
            const isSubmit = key === "submit";
            const { onKeyDown: handleBindKeyDown, ...keyBind } = bind(id);
            let ariaLabel = digitAriaLabel
              ? digitAriaLabel(key)
              : t("numpadDigit", "数字 {digit}", { digit: key });
            let visible = key;
            if (isClear) {
              ariaLabel = resolvedClearLabel;
              visible = resolvedClearLabel;
            } else if (isSubmit) {
              ariaLabel = resolvedSubmitLabel;
              visible = resolvedSubmitLabel;
            }
            return (
              <button
                {...keyBind}
                aria-label={ariaLabel}
                className={styles.numKey}
                data-i484-focus="ring"
                data-i484-press="key"
                data-kind={isClear ? "clear" : isSubmit ? "submit" : "digit"}
                data-pressed={pressed === id ? "true" : "false"}
                disabled={disabled}
                key={id}
                onClick={() => {
                  if (isClear) {
                    pressClear();
                  } else if (isSubmit) {
                    pressSubmit();
                  } else {
                    pressDigit(key);
                  }
                }}
                onKeyDown={(event) => {
                  handleBindKeyDown(event);
                  handleKeyDown(event);
                }}
                type="button"
              >
                <span aria-hidden="true" className={styles.numCap}>
                  {isClear ? <ArrowCounterClockwise size={15} weight="bold" /> : null}
                  {isSubmit ? <Check size={15} weight="bold" /> : null}
                  <span className={styles.numCapLabel}>{visible}</span>
                </span>
              </button>
            );
          }),
        )}
      </div>
      {name ? <input name={name} type="hidden" value={entry} /> : null}
    </fieldset>
  );
}

/* ============================================================================
 * 3. SpecimenMeter (#15)
 * ============================================================================ */
export interface SpecimenMeterPreset {
  label: string;
  value: number;
}

export interface SpecimenMeterProps {
  ariaLabel?: string;
  bars?: number;
  className?: string;
  defaultValue?: number;
  label?: string;
  onValueChange?: (value: number) => void;
  peakHoldMs?: number;
  presets?: readonly SpecimenMeterPreset[];
  showControls?: boolean;
  unit?: string;
  value?: number;
}

const METER_TWEEN_MS = 320;

function easeGlide(progress: number): number {
  return 1 - Math.pow(1 - progress, 3);
}

export function SpecimenMeter({
  className,
  value,
  defaultValue = 0,
  onValueChange,
  bars = 20,
  peakHoldMs = 1000,
  showControls = true,
  presets,
  label,
  unit = "%",
  ariaLabel,
}: SpecimenMeterProps) {
  const t = useI484T();
  const barCount = Math.min(40, Math.max(1, Math.round(bars)));
  const resolvedLabel = label ?? t("meterLabel", "標本メータ");

  const clampMeter = (raw: number) => clampNumber(Math.round(raw), 0, 100);
  const [internalTarget, setInternalTarget] = useState(() => clampMeter(defaultValue));
  const target = clampMeter(value ?? internalTarget);
  const resolvedPresets = useMemo<readonly SpecimenMeterPreset[]>(
    () =>
      presets ?? [
        { label: t("meterPresetLow", "低"), value: 18 },
        { label: t("meterPresetMid", "中"), value: 46 },
        { label: t("meterPresetHigh", "高"), value: 72 },
        { label: t("meterPresetMax", "最大"), value: 94 },
      ],
    [presets, t],
  );

  const rootRef = useRef<HTMLDivElement | null>(null);
  const valueRef = useRef(target);
  const peakRef = useRef(target);
  const rafRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const [display, setDisplay] = useState(target);
  const [peak, setPeak] = useState(target);
  const [tweening, setTweening] = useState(false);

  useEffect(() => {
    let disposed = false;
    const cancelScheduled = () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    };
    cancelScheduled();

    const from = valueRef.current;
    const reduced = prefersReducedMotion(rootRef.current);
    const canAnimate =
      !reduced &&
      typeof window.requestAnimationFrame === "function" &&
      Math.abs(target - from) > 0.001;

    const scheduleHoldRelease = () => {
      if (target < peakRef.current && peakHoldMs > 0) {
        holdTimerRef.current = window.setTimeout(() => {
          holdTimerRef.current = null;
          peakRef.current = target;
          setPeak(target);
        }, peakHoldMs);
      }
    };

    if (!canAnimate) {
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        if (disposed) {
          return;
        }
        valueRef.current = target;
        setDisplay(target);
        setTweening(false);
        if (target >= peakRef.current) {
          peakRef.current = target;
          setPeak(target);
        } else if (peakHoldMs > 0) {
          scheduleHoldRelease();
        } else {
          peakRef.current = target;
          setPeak(target);
        }
      });
      return () => {
        disposed = true;
        cancelScheduled();
      };
    }

    scheduleHoldRelease();
    rafRef.current = window.requestAnimationFrame(() => {
      if (disposed) {
        return;
      }
      const start = performance.now();
      setTweening(true);
      const tick = (now: number) => {
        if (disposed) {
          return;
        }
        const progress = Math.min(1, (now - start) / METER_TWEEN_MS);
        const nextValue = from + (target - from) * easeGlide(progress);
        valueRef.current = nextValue;
        setDisplay(nextValue);
        if (nextValue > peakRef.current) {
          peakRef.current = nextValue;
          setPeak(nextValue);
        }
        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
          return;
        }
        rafRef.current = null;
        valueRef.current = target;
        setDisplay(target);
        setTweening(false);
        if (target > peakRef.current) {
          peakRef.current = target;
          setPeak(target);
        }
      };
      rafRef.current = window.requestAnimationFrame(tick);
    });

    return () => {
      disposed = true;
      cancelScheduled();
    };
  }, [peakHoldMs, target]);

  function requestValue(raw: number) {
    const next = clampMeter(raw);
    if (next === target) {
      return;
    }
    if (value === undefined) {
      setInternalTarget(next);
    }
    onValueChange?.(next);
  }

  const filledCount = Math.min(barCount, Math.max(0, Math.round((display / 100) * barCount)));
  const highZoneStart = Math.ceil(barCount * 0.8);
  const clampedPeak = clampNumber(peak, 0, 100);
  const displayValue = padNumber(Math.round(display), 2);
  const displayPeak = padNumber(Math.round(peak), 2);

  return (
    <div className={cn(styles.root, className)} ref={rootRef}>
      <div className={styles.meterPanel}>
        <div className={styles.meterHead}>
          <div className={styles.meterReadout}>
            <span className={styles.meterValue}>{displayValue}</span>
            <span className={styles.meterUnit}>{unit}</span>
          </div>
          <div className={styles.meterSide}>
            <span className={styles.eyebrow}>{resolvedLabel}</span>
            <output aria-live="polite" className={styles.meterPeak}>
              {t("meterPeak", "ピーク保持 {value}", { value: displayPeak })}
            </output>
          </div>
        </div>

        <div className={styles.meterBody}>
          <div aria-hidden="true" className={styles.peakRail}>
            <span className={styles.peakBaseline} />
            <span
              className={styles.peakMarker}
              data-tweening={tweening ? "true" : "false"}
              style={{ left: `${clampedPeak}%` }}
            />
          </div>
          <div aria-hidden="true" className={styles.meterBars}>
            {Array.from({ length: barCount }, (_, index) => (
              <span
                className={styles.meterBar}
                data-on={index < filledCount ? "true" : "false"}
                data-zone={index >= highZoneStart ? "high" : "normal"}
                key={`meter-bar-${String(index)}`}
              >
                <span className={styles.meterBarFill} />
              </span>
            ))}
          </div>
        </div>

        <div aria-hidden="true" className={styles.meterScale}>
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </div>

      {showControls ? (
        <>
          <div className={styles.controls}>
            <fieldset
              aria-label={t("meterPresetsAria", "メータの値プリセット")}
              className={styles.segGroup}
            >
              {resolvedPresets.map((preset) => {
                const presetValue = clampMeter(preset.value);
                return (
                  <button
                    data-i484-press="grain"
                    data-i484-focus="ring"
                    data-i484-surface="grain"
                    aria-pressed={target === presetValue ? "true" : "false"}
                    className={styles.segBtn}
                    key={`${preset.label}-${presetValue}`}
                    onClick={() => requestValue(presetValue)}
                    type="button"
                  >
                    {preset.label} {presetValue}
                  </button>
                );
              })}
            </fieldset>
            <div className={styles.meterSteps}>
              <button
                data-i484-press="grain"
                data-i484-focus="ring"
                data-i484-surface="grain"
                aria-label={t("meterDecrease", "{step} 下げる", { step: 10 })}
                className={styles.iconBtn}
                onClick={() => requestValue(target - 10)}
                type="button"
              >
                <Minus aria-hidden="true" size={15} weight="bold" />
              </button>
              <button
                data-i484-press="grain"
                data-i484-focus="ring"
                data-i484-surface="grain"
                aria-label={t("meterIncrease", "{step} 上げる", { step: 10 })}
                className={styles.iconBtn}
                onClick={() => requestValue(target + 10)}
                type="button"
              >
                <Plus aria-hidden="true" size={15} weight="bold" />
              </button>
            </div>
          </div>
          <label className={styles.meterSliderRow}>
            <span className={styles.meterSliderLabel}>{t("meterValueLabel", "値")}</span>
            <input
              aria-label={ariaLabel ?? t("meterValueAria", "標本メータの値")}
              className={styles.meterSlider}
              data-i484-focus="ring"
              max={100}
              min={0}
              onChange={(event) => requestValue(Number(event.currentTarget.value))}
              step={1}
              type="range"
              value={target}
            />
            <output className={styles.meterSliderValue}>{target}</output>
          </label>
        </>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 4. HairlineSparkline (#18)
 * ============================================================================ */
export interface HairlineSparklinePoint {
  id?: string;
  label: string;
  shortLabel?: string;
  value: number;
}

export interface HairlineSparklineProps {
  activeIndex?: number;
  ariaLabel?: string;
  className?: string;
  data: readonly HairlineSparklinePoint[];
  defaultActiveIndex?: number;
  formatValue?: (value: number) => string;
  label?: string;
  max?: number;
  onActiveIndexChange?: (index: number) => void;
  unit?: string;
}

const SPARK_GRID_LEVELS = [25, 50, 75] as const;

function niceSparkMax(values: readonly number[]): number {
  const maxValue = Math.max(1, ...values.filter((value) => Number.isFinite(value)));
  const magnitude = 10 ** Math.floor(Math.log10(maxValue));
  return Math.ceil(maxValue / magnitude) * magnitude;
}

function formatDefaultSparkValue(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}

export function HairlineSparkline({
  className,
  data,
  max,
  label,
  ariaLabel,
  unit = "",
  activeIndex,
  defaultActiveIndex,
  onActiveIndexChange,
  formatValue = formatDefaultSparkValue,
}: HairlineSparklineProps) {
  const t = useI484T();
  const resolvedLabel = label ?? t("sparkAria", "標本推移グラフ");
  const length = data.length;
  const lastIndex = Math.max(0, length - 1);
  const [internalIndex, setInternalIndex] = useState(() =>
    clampNumber(defaultActiveIndex ?? lastIndex, 0, lastIndex),
  );
  const pinnedIndex = clampNumber(activeIndex ?? internalIndex, 0, lastIndex);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (length === 0) {
    return (
      <fieldset aria-label={ariaLabel ?? resolvedLabel} className={cn(styles.root, className)}>
        <p className={styles.hint}>{t("noData", "データがありません")}</p>
      </fieldset>
    );
  }

  const resolvedMax = max && max > 0 ? max : niceSparkMax(data.map((point) => point.value));
  const safeActiveIndex = Math.min(length - 1, Math.max(0, hoverIndex ?? pinnedIndex));
  const active = data[safeActiveIndex] ?? data[0];
  if (!active) {
    return null;
  }
  const previous = safeActiveIndex > 0 ? data[safeActiveIndex - 1] : undefined;
  const diff = previous ? active.value - previous.value : null;
  const activePercent = Math.min(100, Math.max(0, (active.value / resolvedMax) * 100));
  const centerX = ((safeActiveIndex + 0.5) / length) * 100;
  const diffText = diff === null ? "—" : `${diff >= 0 ? "+" : "−"}${Math.abs(diff)}`;
  const midLabel = formatValue(resolvedMax / 2);

  function pin(index: number) {
    if (activeIndex === undefined) {
      setInternalIndex(index);
    }
    onActiveIndexChange?.(index);
  }

  return (
    <fieldset aria-label={ariaLabel ?? resolvedLabel} className={cn(styles.root, className)}>
      <div className={styles.sparkHead}>
        <div className={styles.sparkHeadTitle}>
          <span className={styles.eyebrow}>{resolvedLabel}</span>
          <p className={styles.sparkActiveLabel}>
            {t("sparkActiveLabel", "{label} の標本値", { label: active.label })}
          </p>
        </div>
        <output aria-live="polite" className={styles.sparkReadout}>
          <span className={styles.sparkValue}>{formatValue(active.value)}</span>
          {unit ? <span className={styles.sparkUnit}>{unit}</span> : null}
          <span className={styles.sparkState}>
            {hoverIndex !== null ? t("sparkStateHover", "ホバー") : t("sparkStateLock", "固定")}
          </span>
          <span className={styles.sparkDelta}>
            {t("sparkDelta", "前月比 {value}", { value: diffText })}
          </span>
        </output>
      </div>

      <div className={styles.sparkChart}>
        <div aria-hidden="true" className={styles.sparkAxis}>
          <span>{formatValue(resolvedMax)}</span>
          <span>{midLabel}</span>
          <span>0</span>
        </div>
        <div className={styles.sparkPlot}>
          <div className={styles.sparkInner}>
            {SPARK_GRID_LEVELS.map((grid) => (
              <span
                aria-hidden="true"
                className={styles.sparkGridLine}
                key={`grid-${grid}`}
                style={{ top: `${100 - grid}%` }}
              />
            ))}
            <span aria-hidden="true" className={styles.sparkBaseline} />

            <div className={styles.sparkCols}>
              {data.map((point, index) => {
                const percent = Math.min(100, Math.max(0, (point.value / resolvedMax) * 100));
                const isActive = index === safeActiveIndex;
                const pointId = point.id ?? `point-${String(index)}`;
                return (
                  <button
                    aria-label={t("sparkPointAria", "{label} {value}{unit}", {
                      label: point.label,
                      unit,
                      value: formatValue(point.value),
                    })}
                    aria-pressed={index === pinnedIndex ? "true" : "false"}
                    className={styles.sparkCol}
                    data-active={isActive ? "true" : "false"}
                    data-i484-focus="inset"
                    data-i484-press="row"
                    key={pointId}
                    onBlur={() => setHoverIndex((current) => (current === index ? null : current))}
                    onClick={() => pin(index)}
                    onFocus={() => setHoverIndex(index)}
                    onPointerEnter={() => setHoverIndex(index)}
                    onPointerLeave={() =>
                      setHoverIndex((current) => (current === index ? null : current))
                    }
                    type="button"
                  >
                    <span className={styles.sparkBar} style={{ height: `${percent}%` }} />
                    <span
                      className={styles.sparkCap}
                      style={{ bottom: `calc(${percent}% - 1px)` }}
                    />
                  </button>
                );
              })}
            </div>

            <div aria-hidden="true" className={styles.sparkSteps}>
              {data.slice(0, -1).map((point, index) => {
                const next = data[index + 1];
                if (!next) {
                  return null;
                }
                const currentPercent = Math.min(
                  100,
                  Math.max(0, (point.value / resolvedMax) * 100),
                );
                const nextPercent = Math.min(100, Math.max(0, (next.value / resolvedMax) * 100));
                const top = 100 - Math.max(currentPercent, nextPercent);
                const height = Math.abs(currentPercent - nextPercent);
                return (
                  <span
                    className={styles.sparkStep}
                    key={`step-${point.id ?? String(index)}`}
                    style={{
                      height: `${height}%`,
                      left: `${((index + 1) / length) * 100}%`,
                      top: `${top}%`,
                    }}
                  />
                );
              })}
            </div>

            <div aria-hidden="true" className={styles.sparkCross}>
              <span className={styles.sparkCrossV} style={{ left: `${centerX}%` }} />
              <span className={styles.sparkCrossH} style={{ top: `${100 - activePercent}%` }} />
              <span
                className={styles.sparkCrossDot}
                style={{ left: `${centerX}%`, top: `${100 - activePercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className={styles.sparkLabels}>
        <span className={styles.sparkAxisSpacer} />
        <div className={styles.sparkLabelRow}>
          {data.map((point, index) => (
            <span
              className={styles.sparkLabel}
              data-active={index === safeActiveIndex ? "true" : "false"}
              key={point.id ?? `label-${String(index)}`}
            >
              {point.shortLabel ?? point.label}
            </span>
          ))}
        </div>
      </div>
    </fieldset>
  );
}

/* ============================================================================
 * 5. HeatGrainStrip (#19)
 * ============================================================================ */
export interface HeatGrainStripRow {
  id?: string;
  label: string;
  values: readonly number[];
}

export interface HeatGrainStripProps {
  className?: string;
  columns?: readonly string[];
  cornerLabel?: string;
  interactive?: boolean;
  label?: string;
  legendHigh?: string;
  legendLow?: string;
  maxLevel?: number;
  onChange?: (levels: number[][]) => void;
  rows: readonly HeatGrainStripRow[];
  totalHeadLabel?: string;
  totalLabel?: string;
  value?: readonly (readonly number[])[];
}

function weekdayColumns(locale: string): string[] {
  const fallback = ["月", "火", "水", "木", "金", "土", "日"];
  try {
    const formatter = new Intl.DateTimeFormat(locale || "ja", { weekday: "short" });
    return Array.from({ length: 7 }, (_, index) => {
      const dayIndex = (index + 1) % 7;
      return formatter.format(new Date(2024, 0, 7 + dayIndex));
    });
  } catch {
    return fallback;
  }
}

export function HeatGrainStrip({
  className,
  rows,
  columns,
  maxLevel = 4,
  value,
  onChange,
  interactive = true,
  label,
  totalLabel,
  cornerLabel,
  totalHeadLabel,
  legendLow,
  legendHigh,
}: HeatGrainStripProps) {
  const t = useI484T();
  const { locale } = useI484I18n();
  const safeMaxLevel = Math.min(8, Math.max(1, Math.round(maxLevel)));
  const resolvedColumns = useMemo(
    () => (columns && columns.length > 0 ? [...columns] : weekdayColumns(locale)),
    [columns, locale],
  );
  const width = resolvedColumns.length;
  const resolvedLabel = label ?? t("heatLabel", "墨濃度");
  const resolvedTotalLabel = totalLabel ?? t("heatTotal", "総計");
  const resolvedCorner = cornerLabel ?? t("heatCorner", "区分");
  const resolvedTotalHead = totalHeadLabel ?? t("heatTotalHead", "計");
  const resolvedLegendLow = legendLow ?? t("heatLegendLow", "淡");
  const resolvedLegendHigh = legendHigh ?? t("heatLegendHigh", "濃");

  const [internalLevels, setInternalLevels] = useState<number[][]>(() =>
    rows.map((row) =>
      Array.from({ length: width }, (_, column) =>
        Math.min(safeMaxLevel, Math.max(0, Math.round(row.values[column] ?? 0))),
      ),
    ),
  );

  const source = value ?? internalLevels;
  const levels = rows.map((_row, rowIndex) =>
    Array.from({ length: width }, (_column, columnIndex) =>
      Math.min(safeMaxLevel, Math.max(0, Math.round(source[rowIndex]?.[columnIndex] ?? 0))),
    ),
  );
  const rowTotals = levels.map((row) => row.reduce((sum, level) => sum + level, 0));
  const grandTotal = rowTotals.reduce((sum, total) => sum + total, 0);
  const rowMax = width * safeMaxLevel;
  const grandMax = rows.length * rowMax;

  function cycleCell(rowIndex: number, columnIndex: number) {
    if (!interactive) {
      return;
    }
    const next = levels.map((row, r) =>
      row.map((level, c) =>
        r === rowIndex && c === columnIndex ? (level + 1) % (safeMaxLevel + 1) : level,
      ),
    );
    if (value === undefined) {
      setInternalLevels(next);
    }
    onChange?.(next);
  }

  return (
    <div className={cn(styles.root, className)}>
      <div className={styles.metaRow}>
        <div className={styles.heatHeading}>
          <span className={styles.eyebrow}>{resolvedLabel}</span>
        </div>
        <output aria-live="polite" className={styles.heatTotal}>
          <span className={styles.heatTotalLabel}>{resolvedTotalLabel}</span>
          <span className={styles.heatTotalValue}>{grandTotal}</span>
          <span className={styles.heatTotalMax}>/ {grandMax}</span>
        </output>
      </div>

      <div className={styles.heatBoard} style={{ "--heat-cols": String(width) } as CSSProperties}>
        <div aria-hidden="true" className={styles.heatHeadRow}>
          <span className={styles.heatCorner}>{resolvedCorner}</span>
          {resolvedColumns.map((column, index) => (
            <span className={styles.heatDay} key={`${column}-${String(index)}`}>
              {column}
            </span>
          ))}
          <span className={styles.heatTotalHead}>{resolvedTotalHead}</span>
        </div>

        {rows.map((rowDef, rowIndex) => (
          <div className={styles.heatRow} key={rowDef.id ?? `${rowDef.label}-${String(rowIndex)}`}>
            <span className={styles.heatRowLabel}>{rowDef.label}</span>
            {resolvedColumns.map((column, columnIndex) => {
              const level = levels[rowIndex]?.[columnIndex] ?? 0;
              return (
                <button
                  aria-label={t("heatCellAria", "{row} {column} 墨濃度 {level} / {max}", {
                    column,
                    level,
                    max: safeMaxLevel,
                    row: rowDef.label,
                  })}
                  className={styles.heatCell}
                  data-i484-focus="ring"
                  data-i484-press="grain"
                  data-level={level}
                  disabled={!interactive}
                  key={`${rowDef.id ?? rowIndex}-${column}-${String(columnIndex)}`}
                  onClick={() => cycleCell(rowIndex, columnIndex)}
                  type="button"
                >
                  <span aria-hidden="true" className={styles.heatCellNum}>
                    {level}
                  </span>
                </button>
              );
            })}
            <output className={styles.heatRowTotal}>
              {rowTotals[rowIndex] ?? 0}
              <span>/{rowMax}</span>
            </output>
          </div>
        ))}
      </div>

      <div className={styles.metaRow}>
        <div aria-hidden="true" className={styles.heatLegend}>
          <span className={styles.heatLegendLabel}>{resolvedLegendLow}</span>
          {Array.from({ length: safeMaxLevel + 1 }, (_, level) => (
            <span
              className={styles.heatLegendCell}
              data-level={level}
              key={`legend-${String(level)}`}
            />
          ))}
          <span className={styles.heatLegendLabel}>{resolvedLegendHigh}</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. TypographicStampClock (#20)
 * ============================================================================ */
export interface TypographicStampClockProps {
  className?: string;
  hint?: string;
  label?: string;
  live?: boolean;
  now?: Date;
  onStamp?: (timestamp: Date) => void;
  showSnapshot?: boolean;
  stampLabel?: string;
}

interface StampParts {
  dateText: string;
  hh: string;
  mi: string;
  ss: string;
  weekday: string;
}

interface StampSnapshot {
  parts: StampParts;
  serial: number;
}

const STAMP_WEEKDAY_FALLBACK = ["日", "月", "火", "水", "木", "金", "土"] as const;

export function TypographicStampClock({
  className,
  now,
  live = true,
  label,
  stampLabel,
  hint,
  showSnapshot = true,
  onStamp,
}: TypographicStampClockProps) {
  const t = useI484T();
  const { formatDate } = useI484I18n();
  const resolvedLabel = label ?? t("clockLabel", "標本時計");
  const resolvedStampLabel = stampLabel ?? t("clockStamp", "現在時刻を刻印");

  const [tickNow, setTickNow] = useState(() => new Date());
  const [stamp, setStamp] = useState<StampSnapshot | null>(null);

  useEffect(() => {
    if (now || !live) {
      return;
    }
    let intervalId: number | null = null;
    const alignId = window.setTimeout(
      () => {
        setTickNow(new Date());
        intervalId = window.setInterval(() => setTickNow(new Date()), 1000);
      },
      1000 - (Date.now() % 1000),
    );
    return () => {
      window.clearTimeout(alignId);
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, [live, now]);

  const currentDate = now ?? tickNow;

  function formatParts(date: Date): StampParts {
    const weekday =
      formatDate(date, { weekday: "short" }) || STAMP_WEEKDAY_FALLBACK[date.getDay()] || "";
    return {
      dateText: `${date.getFullYear()}.${padNumber(date.getMonth() + 1, 2)}.${padNumber(date.getDate(), 2)}`,
      hh: padNumber(date.getHours(), 2),
      mi: padNumber(date.getMinutes(), 2),
      ss: padNumber(date.getSeconds(), 2),
      weekday,
    };
  }

  function handleStamp() {
    const capturedDate = currentDate;
    const parts = formatParts(capturedDate);
    setStamp((previous) => ({
      parts,
      serial: (previous?.serial ?? 0) + 1,
    }));
    onStamp?.(capturedDate);
  }

  const parts = formatParts(currentDate);
  const isLive = live && !now;

  return (
    <div className={cn(styles.root, className)}>
      <div className={styles.metaRow}>
        <span className={styles.eyebrow}>{resolvedLabel}</span>
        {isLive ? (
          <span className={styles.stampLive}>
            <span aria-hidden="true" className={styles.stampLiveDot} />
            {t("clockLive", "ライブ")}
          </span>
        ) : null}
      </div>

      <div className={styles.stampClock}>
        <div className={styles.stampDateRow}>
          <span className={styles.stampDate}>{parts.dateText}</span>
          <span className={styles.stampWeekday}>{parts.weekday}</span>
        </div>
        <fieldset
          aria-label={t("clockTimeAria", "現在時刻 {time}", {
            time: `${parts.hh}:${parts.mi}:${parts.ss}`,
          })}
          className={styles.stampTimeRow}
        >
          <div className={styles.stampUnit}>
            <span className={styles.stampUnitLabel}>{t("clockHour", "時")}</span>
            <span className={styles.stampDigits}>{parts.hh}</span>
          </div>
          <span aria-hidden="true" className={styles.stampColon}>
            :
          </span>
          <div className={styles.stampUnit}>
            <span className={styles.stampUnitLabel}>{t("clockMinute", "分")}</span>
            <span className={styles.stampDigits}>{parts.mi}</span>
          </div>
          <span aria-hidden="true" className={styles.stampColon}>
            :
          </span>
          <div className={`${styles.stampUnit} ${styles.stampUnitSec}`}>
            <span className={styles.stampUnitLabel}>{t("clockSecond", "秒")}</span>
            <span className={styles.stampDigits}>
              <span className={styles.stampSecGlyph} key={parts.ss}>
                {parts.ss}
              </span>
            </span>
          </div>
        </fieldset>
      </div>

      <div className={styles.stampActions}>
        <button
          className={styles.actionBtn}
          data-i484-focus="ring"
          data-i484-press="grain"
          onClick={handleStamp}
          type="button"
        >
          <Stamp aria-hidden="true" size={15} weight="bold" />
          {resolvedStampLabel}
        </button>
        {hint ? (
          <p className={styles.hint} data-i484-hint="">
            {hint}
          </p>
        ) : null}
      </div>

      {showSnapshot ? (
        <div aria-live="polite" className={styles.stampSlot}>
          {stamp ? (
            <div className={styles.stampCard} key={stamp.serial}>
              <div className={styles.stampCardTop}>
                <span className={styles.stampCardLabel}>{t("clockStamped", "刻印済み")}</span>
                <span className={styles.stampCardSerial}>No. {padNumber(stamp.serial, 3)}</span>
              </div>
              <div className={styles.stampCardMain}>
                <Stamp aria-hidden="true" size={18} weight="bold" />
                <span className={styles.stampCardTime}>
                  {stamp.parts.dateText} {stamp.parts.hh}:{stamp.parts.mi}:{stamp.parts.ss}
                </span>
              </div>
              <div className={styles.stampCardSub}>
                {t("clockSnapshotSub", "{weekday} ・ 標本記録済み", {
                  weekday: stamp.parts.weekday,
                })}
              </div>
            </div>
          ) : (
            <div className={styles.stampEmpty}>
              <span aria-hidden="true" className={styles.stampEmptyMark} />
              <span>{t("clockUnstamped", "未刻印 — ボタンを押すと現在時刻を固定します")}</span>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
