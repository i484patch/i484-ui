import { m } from "motion/react";
import type { KeyboardEvent, MouseEvent } from "react";
import { Fragment, useId, useMemo, useRef } from "react";

import { I484_SPRING_GLIDE } from "../tokens/motion.ts";
import type { I484AccentDef, I484AccentId } from "../tokens/palette.ts";
import {
  I484_ACCENT_OPTIONS,
  I484_NEUTRAL_ACCENT,
  isNeutralAccentValue,
} from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./swatch-strip.module.css";

export interface SwatchStripProps {
  accents?: readonly I484AccentId[];
  ariaLabel?: string;
  className?: string;
  onValueChange: (accent: I484AccentId, event?: MouseEvent<HTMLButtonElement>) => void;
  showActiveName?: boolean;
  size?: "sm" | "md";
  value: I484AccentId;
}

export function SwatchStrip({
  value,
  onValueChange,
  accents,
  showActiveName = true,
  size = "md",
  ariaLabel,
  className,
}: SwatchStripProps) {
  const t = useI484T();
  const stripId = useId();
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const items = useMemo<readonly I484AccentDef[]>(() => {
    if (!accents || accents.length === 0) {
      return I484_ACCENT_OPTIONS;
    }
    const map = new Map(I484_ACCENT_OPTIONS.map((def) => [def.id, def]));
    const picked: I484AccentDef[] = [];
    for (const id of accents) {
      const found = map.get(id);
      if (found) {
        picked.push(found);
      }
    }
    const neutralIndex = picked.findIndex((item) => isNeutralAccentValue(item.id));
    if (neutralIndex > 0) {
      const [neutral] = picked.splice(neutralIndex, 1);
      if (neutral) {
        picked.unshift(neutral);
      }
    }
    return picked;
  }, [accents]);

  const activeDef =
    items.find((item) => item.id === value) ??
    I484_ACCENT_OPTIONS.find((item) => item.id === value) ??
    items[0];

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (items.length === 0) {
      return;
    }
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      nextIndex = (index + 1) % items.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      nextIndex = (index - 1 + items.length) % items.length;
    }
    if (nextIndex !== null) {
      const nextItem = items[nextIndex];
      if (nextItem) {
        onValueChange(nextItem.id);
        btnRefs.current[nextIndex]?.focus();
      }
    }
  }

  return (
    <div className={cn(styles.wrap, size === "sm" ? styles.sizeSm : styles.sizeMd, className)}>
      <fieldset
        aria-label={ariaLabel ?? t("swatchStripAria", "和顔料パレット")}
        className={styles.strip}
      >
        {items.map((item, idx) => {
          const isActive = item.id === value;
          const isNeutral = isNeutralAccentValue(item.id);
          const showDivider = isNeutral && idx < items.length - 1;
          return (
            <Fragment key={item.id}>
              <button
                aria-label={`${item.name} (${item.hex})`}
                aria-pressed={isActive}
                className={cn(
                  styles.swatch,
                  isNeutral && styles.neutralSwatch,
                  isActive && styles.swatchActive,
                )}
                data-i484-accent={isNeutral ? I484_NEUTRAL_ACCENT.id : undefined}
                onClick={(event) => onValueChange(item.id, event)}
                onKeyDown={(event) => handleKeyDown(event, idx)}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                style={
                  isNeutral
                    ? undefined
                    : {
                        backgroundColor: item.hex,
                        color: item.ink,
                      }
                }
                tabIndex={isActive ? 0 : -1}
                title={`${item.name} ${item.hex}`}
                type="button"
              >
                {isActive ? (
                  <m.span
                    aria-hidden="true"
                    className={styles.activeRing}
                    layoutId={`i484-swatch-ring-${stripId}`}
                    transition={I484_SPRING_GLIDE}
                  />
                ) : null}
              </button>
              {showDivider ? <span aria-hidden="true" className={styles.divider} /> : null}
            </Fragment>
          );
        })}
      </fieldset>
      {showActiveName && activeDef ? (
        <div className={styles.infoCell}>
          <span
            aria-hidden="true"
            className={cn(
              styles.infoChip,
              isNeutralAccentValue(activeDef.id) && styles.infoChipNeutral,
            )}
            data-i484-accent={
              isNeutralAccentValue(activeDef.id) ? I484_NEUTRAL_ACCENT.id : undefined
            }
            style={
              isNeutralAccentValue(activeDef.id) ? undefined : { backgroundColor: activeDef.hex }
            }
          />
          <span className={styles.infoName}>{activeDef.name}</span>
          <span className={styles.infoHex}>{activeDef.hex}</span>
        </div>
      ) : null}
    </div>
  );
}
