import { m } from "motion/react";
import type { ReactNode } from "react";

import { I484_SPRING_CONFIRM } from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";

import styles from "./stamp.module.css";

export type StampTone = "accent" | "neutral" | "success" | "warning" | "danger" | "ink";

export interface StampProps {
  accent?: I484AccentId;
  /** Play crisp かちっ confirm lock animation on mount/change (default: true) */
  animate?: boolean;
  children?: ReactNode;
  className?: string;
  /** Optional short index/code cell before label (e.g. "01", "OK", or a Phosphor icon) */
  code?: ReactNode;
  /** Shorthand label content (falls back to children when omitted) */
  label?: ReactNode;
  tone?: StampTone;
}

export function Stamp({
  code,
  label,
  children,
  tone = "accent",
  animate = true,
  accent,
  className,
}: StampProps) {
  const body = label ?? children;
  const bodyKey = typeof body === "string" || typeof body === "number" ? String(body) : "";
  const codeKey = typeof code === "string" || typeof code === "number" ? String(code) : "";
  const keyVal = `${tone}-${codeKey}-${bodyKey}`;

  return (
    <m.span
      animate={{ opacity: 1, scale: 1 }}
      className={cn(styles.stamp, styles[`tone_${tone}`], className)}
      data-i484-accent={accent}
      initial={animate ? { opacity: 0, scale: 0.96 } : false}
      key={animate ? keyVal : undefined}
      transition={I484_SPRING_CONFIRM}
    >
      {code ? <span className={styles.code}>{code}</span> : null}
      {body !== undefined && body !== null ? <span className={styles.label}>{body}</span> : null}
    </m.span>
  );
}
