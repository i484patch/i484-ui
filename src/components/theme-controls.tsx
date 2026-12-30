import { Check, Moon, Sun } from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import type { CSSProperties, MouseEvent } from "react";
import { useId, useRef } from "react";

import { I484_MOTION, I484_SPRING_GLIDE, I484_VARIANTS } from "../tokens/motion.ts";
import type { I484ThemeId } from "../tokens/palette.ts";
import {
  I484_DEFAULT_ACCENT,
  I484_PALETTE,
  I484_THEMES,
  isI484AccentId,
  isNeutralAccentValue,
} from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { runRootTransition } from "../utils/view-transition.ts";
import { useI484T } from "./i18n.tsx";
import type { I484AccentValue } from "./provider.tsx";
import { useOptionalI484Theme } from "./provider.tsx";

import styles from "./theme-controls.module.css";

/* --- PigmentPicker (Standalone Neutral Black + 12 Japanese Matte Pigments with Glide Ring + Confirm Check 2-Beat) --- */
export interface PigmentPickerProps {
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
  ariaLabel,
  className,
}: PigmentPickerProps) {
  const t = useI484T();
  const ctx = useOptionalI484Theme();
  const ringId = useId();
  const activeAccent = value ?? ctx?.accent ?? I484_DEFAULT_ACCENT;
  const neutralActive = isNeutralAccentValue(activeAccent) || !isI484AccentId(activeAccent);
  const neutralAria = t("pigmentNeutralAria", "黒（無彩）（{value}）", {
    value: I484_DEFAULT_ACCENT,
  });
  const neutralTitle = t("pigmentNeutralTitle", "黒（無彩） {value}（ダーク時 #FFFFFF）", {
    value: I484_DEFAULT_ACCENT,
  });

  const selectAccent = (next: I484AccentValue, event: MouseEvent<HTMLButtonElement>) => {
    const origin = { clientX: event.clientX, clientY: event.clientY };
    if (onChange) {
      onChange(next, origin);
    } else if (ctx) {
      ctx.startTransition("pigment", () => ctx.setAccent(next), origin);
    }
  };

  return (
    <fieldset
      aria-label={ariaLabel ?? t("pigmentPickerAria", "和顔料アクセント選択")}
      className={cn(layout === "grid" ? styles.pigmentPickerGrid : styles.pigmentPicker, className)}
    >
      <button
        aria-label={neutralAria}
        aria-pressed={neutralActive}
        className={cn(styles.pigmentChip, styles.neutralChip)}
        onClick={(event) => selectAccent(I484_DEFAULT_ACCENT, event)}
        title={neutralTitle}
        type="button"
      >
        {neutralActive ? (
          <m.span
            aria-hidden="true"
            className={styles.pigmentRing}
            layoutId={`pigment-ring-${ringId}`}
            transition={I484_SPRING_GLIDE}
          />
        ) : null}
        <AnimatePresence initial={false}>
          {neutralActive ? (
            <m.span
              animate="animate"
              aria-hidden="true"
              className={styles.pigmentCheck}
              exit="exit"
              initial="initial"
              key="check-neutral"
              transition={I484_MOTION.combo.accent()}
              variants={I484_VARIANTS.settleSnap}
            >
              <Check size={12} weight="bold" />
            </m.span>
          ) : null}
        </AnimatePresence>
      </button>
      <span aria-hidden="true" className={styles.pigmentDivider} />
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
            onClick={(event) => selectAccent(swatch.id, event)}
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
    </fieldset>
  );
}

/* --- ThemeBar (Compact Single-Bar Theme + Pigment Controller with View Transitions) --- */
export interface ThemeBarProps {
  accent?: I484AccentValue;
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
  useViewTransition = true,
  className,
}: ThemeBarProps) {
  const t = useI484T();
  const ctx = useOptionalI484Theme();
  const railId = useId();
  const soakTimerRef = useRef<number | null>(null);
  const transitionGenRef = useRef(0);

  const currentTheme = theme ?? ctx?.theme ?? "light";
  const currentAccent = accent ?? ctx?.accent ?? I484_DEFAULT_ACCENT;

  const applyTheme = (next: I484ThemeId, origin?: { clientX: number; clientY: number }) => {
    const update = () => (onThemeChange ?? ctx?.setTheme)?.(next);
    if (!useViewTransition) {
      update();
      return;
    }
    if (ctx) {
      ctx.startTransition("base", update, origin);
      return;
    }
    runRootTransition("base", update, false, soakTimerRef, transitionGenRef, origin);
  };

  const applyAccent = (next: I484AccentValue, origin?: { clientX: number; clientY: number }) => {
    const update = () => (onAccentChange ?? ctx?.setAccent)?.(next);
    if (!useViewTransition) {
      update();
      return;
    }
    if (ctx) {
      ctx.startTransition("pigment", update, origin);
      return;
    }
    runRootTransition("pigment", update, false, soakTimerRef, transitionGenRef, origin);
  };

  return (
    <section
      aria-label={ariaLabel ?? t("themeBarAria", "i484 テーマ・和顔料コントロール")}
      className={cn(styles.themeBar, "i484-print-hide", className)}
    >
      <div className={styles.barGroup}>
        <fieldset aria-label={t("themeBaseAria", "土台テーマ")} className={styles.segmentRail}>
          {I484_THEMES.map((item) => {
            const active = currentTheme === item.id;
            return (
              <button
                aria-label={item.name}
                aria-pressed={active}
                className={cn(styles.segmentBtn, active && styles.segmentBtnActive)}
                key={item.id}
                onClick={(e) =>
                  applyTheme(item.id, {
                    clientX: e.clientX,
                    clientY: e.clientY,
                  })
                }
                title={item.name}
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

      <span aria-hidden="true" className={styles.barDivider} />

      <div className={styles.barGroup}>
        <PigmentPicker onChange={applyAccent} value={currentAccent} />
      </div>
    </section>
  );
}
