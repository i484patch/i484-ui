import { m } from "motion/react";
import type { CSSProperties } from "react";
import { useId, useMemo, useSyncExternalStore } from "react";

import { I484_TRANSITION_BASE } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import { prepareI484ArtSvg } from "../utils/svg-sanitizer.ts";

export { prepareI484ArtSvg } from "../utils/svg-sanitizer.ts";

import styles from "./art.module.css";

export interface I484ArtProps {
  /** CSS aspect-ratio (e.g. "16 / 9", "4 / 3") */
  aspectRatio?: string;
  className?: string;
  /** How the SVG fills its box (default: "cover") */
  fit?: "cover" | "contain";
  /** Accessible label for screen readers (omit for decorative art) */
  label?: string;
  /** Glide-in reveal on mount (default: false) */
  reveal?: boolean;
  style?: CSSProperties;
  /** Inline SVG markup string (sanitized & ID-namespaced automatically) */
  svg?: string;
}

const NOOP_SUBSCRIBE = () => () => {};
const CLIENT_SNAPSHOT = () => true;
const SERVER_SNAPSHOT = () => false;

export function I484Art({
  svg,
  fit = "cover",
  aspectRatio,
  reveal = false,
  label,
  className,
  style,
}: I484ArtProps) {
  const reactId = useId();
  const mounted = useSyncExternalStore(NOOP_SUBSCRIBE, CLIENT_SNAPSHOT, SERVER_SNAPSHOT);
  const safePrefix = useMemo(() => `i484art-${reactId.replace(/[^a-zA-Z0-9_-]/gu, "")}`, [reactId]);

  const sanitizedSvg = useMemo(
    () => (mounted && svg ? prepareI484ArtSvg(svg, safePrefix) : ""),
    [mounted, svg, safePrefix],
  );

  const frameStyle: CSSProperties = {
    ...style,
    aspectRatio,
  };

  return (
    <m.div
      animate={reveal ? { opacity: 1, y: 0 } : undefined}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn(
        styles.artFrame,
        fit === "contain" ? styles.fitContain : styles.fitCover,
        className,
      )}
      dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
      initial={reveal ? { opacity: 0, y: 6 } : false}
      role={label ? "img" : undefined}
      style={frameStyle}
      transition={reveal ? I484_TRANSITION_BASE : undefined}
    />
  );
}
