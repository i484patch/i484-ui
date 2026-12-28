import { Check } from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import type { CSSProperties } from "react";
import { useId } from "react";

import { I484_MOTION, I484_SPRING_GLIDE, I484_VARIANTS } from "../tokens/motion.ts";
import type { I484ThemeId } from "../tokens/palette.ts";
import {
  getRelativeLuminance,
  I484_DEFAULT_ACCENT,
  I484_PALETTE,
  I484_THEMES,
  isI484AccentId,
} from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";
import type { I484AccentValue } from "./provider.tsx";
import { useOptionalI484Theme } from "./provider.tsx";

import styles from "./theme-controls.module.css";

function runWithViewTransition(enabled: boolean, update: () => void) {
  if (!enabled || typeof document === "undefined" || typeof window === "undefined") {
    update();
    return;
  }
  const prefersReduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.i484ReducedMotion === "true";
  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => unknown;
  };
  if (!prefersReduced && typeof docWithVT.startViewTransition === "function") {
    docWithVT.startViewTransition(update);
    return;
  }
  update();
}

/* --- PigmentPicker (12 Japanese Matte Pigments with Glide Ring + Confirm Check 2-Beat) --- */
export interface PigmentPickerProps {
  /** Allow picking an arbitrary custom #RRGGBB color */
  allowCustom?: boolean;
  ariaLabel?: string;
  className?: string;
  /** Display as horizontal row or 6-column grid (default: "row") */
  layout?: "row" | "grid";
  onChange?: (accent: I484AccentValue, origin?: { clientX: number; clientY: number }) => void;
  value?: I484AccentValue;
}

export function PigmentPicker({
  value,
  onChange,
  layout = "row",
  allowCustom = false,
  ariaLabel,
  className,
}: PigmentPickerProps) {
  const t = useI484T();
  const ctx = useOptionalI484Theme();
  const ringId = useId();
  const activeAccent = value ?? ctx?.accent ?? I484_DEFAULT_ACCENT;
  const handleSelect = onChange ?? ctx?.setAccent;
  const isCustomActive = !isI484AccentId(activeAccent);
  let customBorderColor: string | undefined;
  if (isCustomActive) {
    customBorderColor = getRelativeLuminance(activeAccent) >= 0.42 ? "#161616" : "#ffffff";
  }

  return (
    <fieldset
      aria-label={ariaLabel ?? t("pigmentPickerAria", "和顔料アクセント選択")}
      className={cn(layout === "grid" ? styles.pigmentPickerGrid : styles.pigmentPicker, className)}
    >
      {I484_PALETTE.map((swatch) => {
        const active = activeAccent === swatch.id;
        const chipStyle: CSSProperties = {
          ["--chip-hex" as string]: swatch.hex,
          ["--chip-ink" as string]: swatch.ink,
        };
        return (
          <button
            aria-label={`${swatch.name}（${swatch.hex}）`}
            aria-pressed={active}
            className={styles.pigmentChip}
            key={swatch.id}
            onClick={(e) => {
              const origin = { clientX: e.clientX, clientY: e.clientY };
              if (onChange) {
                onChange(swatch.id, origin);
              } else if (ctx) {
                ctx.startTransition("pigment", () => ctx.setAccent(swatch.id), origin);
              }
            }}
            style={chipStyle}
            title={`${swatch.name} ${swatch.hex}`}
            type="button"
          >
            {active ? (
              <m.span
                aria-hidden="true"
                className={styles.pigmentRing}
                layoutId={`pigment-ring-${ringId}`}
                transition={I484_SPRING_GLIDE}
              />
            ) : null}
            <AnimatePresence initial={false}>
              {active ? (
                <m.span
                  animate="animate"
                  aria-hidden="true"
                  className={styles.pigmentCheck}
                  exit="exit"
                  initial="initial"
                  key={`check-${swatch.id}`}
                  transition={I484_MOTION.combo.accent()}
                  variants={I484_VARIANTS.settleSnap}
                >
                  <Check size={12} weight="bold" />
                </m.span>
              ) : null}
            </AnimatePresence>
          </button>
        );
      })}

      {allowCustom ? (
        <label
          className={styles.customChip}
          title={
            isCustomActive
              ? t("customAccentValue", "カスタム {value}", { value: activeAccent })
              : t("selectCustomColor", "カスタム色を選択")
          }
        >
          <input
            aria-label={t("customAccentInput", "カスタムアクセントカラー")}
            className={styles.customInput}
            onChange={(e) => {
              const hex = e.target.value as `#${string}`;
              if (hex.startsWith("#")) {
                handleSelect?.(hex);
              }
            }}
            type="color"
            value={isCustomActive ? activeAccent : "#255091"}
          />
          <span
            aria-hidden="true"
            className={styles.customDot}
            style={{
              backgroundColor: isCustomActive ? activeAccent : "transparent",
              borderColor: customBorderColor,
            }}
          />
          {isCustomActive ? (
            <m.span
              aria-hidden="true"
              className={styles.pigmentRing}
              layoutId={`pigment-ring-${ringId}`}
              transition={I484_SPRING_GLIDE}
            />
          ) : null}
        </label>
      ) : null}
    </fieldset>
  );
}

/* --- ThemeBar (Compact Single-Bar Theme + Pigment Controller with View Transitions) --- */
export interface ThemeBarProps {
  accent?: I484AccentValue;
  allowCustomAccent?: boolean;
  /** Accessible name for the control landmark (defaults to the localized fallback). */
  ariaLabel?: string;
  className?: string;
  onAccentChange?: (accent: I484AccentValue) => void;
  onThemeChange?: (theme: I484ThemeId) => void;
  theme?: I484ThemeId;
  /** Use document.startViewTransition() when supported (default: true) */
  useViewTransition?: boolean;
}

export function ThemeBar({
  theme,
  accent,
  ariaLabel,
  onThemeChange,
  onAccentChange,
  allowCustomAccent = false,
  useViewTransition = true,
  className,
}: ThemeBarProps) {
  const t = useI484T();
  const ctx = useOptionalI484Theme();
  const railId = useId();

  const currentTheme = theme ?? ctx?.theme ?? "light";
  const currentAccent = accent ?? ctx?.accent ?? I484_DEFAULT_ACCENT;

  const applyTheme = (next: I484ThemeId, origin?: { clientX: number; clientY: number }) => {
    const update = () => (onThemeChange ?? ctx?.setTheme)?.(next);
    if (useViewTransition && ctx) {
      ctx.startTransition("base", update, origin);
      return;
    }
    runWithViewTransition(useViewTransition, update);
  };

  const applyAccent = (next: I484AccentValue, origin?: { clientX: number; clientY: number }) => {
    const update = () => (onAccentChange ?? ctx?.setAccent)?.(next);
    if (useViewTransition && ctx) {
      ctx.startTransition("pigment", update, origin);
      return;
    }
    runWithViewTransition(useViewTransition, update);
  };

  return (
    <section
      aria-label={ariaLabel ?? t("themeBarAria", "i484 テーマ・和顔料コントロール")}
      className={cn(styles.themeBar, "i484-print-hide", className)}
    >
      <div className={styles.barGroup}>
        <span className={styles.barLabel}>{t("themeBase", "土台")}</span>
        <fieldset aria-label={t("themeBaseAria", "土台テーマ")} className={styles.segmentRail}>
          {I484_THEMES.map((item) => {
            const active = currentTheme === item.id;
            return (
              <button
                aria-pressed={active}
                className={cn(styles.segmentBtn, active && styles.segmentBtnActive)}
                key={item.id}
                onClick={(e) =>
                  applyTheme(item.id, {
                    clientX: e.clientX,
                    clientY: e.clientY,
                  })
                }
                type="button"
              >
                {active ? (
                  <m.span
                    aria-hidden="true"
                    className={styles.segmentBg}
                    layoutId={`theme-rail-${railId}`}
                    transition={I484_SPRING_GLIDE}
                  />
                ) : null}
                <span className={styles.segmentLabel}>{item.name}</span>
              </button>
            );
          })}
        </fieldset>
      </div>

      <span aria-hidden="true" className={styles.barDivider} />

      <div className={styles.barGroup}>
        <span className={styles.barLabel}>{t("pigments", "和顔料")}</span>
        <PigmentPicker
          allowCustom={allowCustomAccent}
          onChange={applyAccent}
          value={currentAccent}
        />
      </div>
    </section>
  );
}
