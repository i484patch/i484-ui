import { AnimatePresence, LayoutGroup, m } from "motion/react";
import type { CSSProperties, ReactNode, Ref } from "react";
import { createContext, useContext, useMemo } from "react";

import { I484_SPRING_GLIDE, I484_TRANSITION_EXIT, I484_TRANSITION_FAST } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";

import styles from "./grain-list.module.css";

const GRAIN_LIST_GAP: Record<"sm" | "md" | "lg", string> = {
  sm: "var(--i484-space-2)",
  md: "var(--i484-space-3)",
  lg: "var(--i484-space-4)",
};

interface GrainListContextValue {
  itemRole?: "listitem";
}

const GrainListContext = createContext<GrainListContextValue>({});

export interface GrainListProps {
  children: ReactNode;
  className?: string;
  /** Vertical gap between items (default: "sm") */
  gap?: "sm" | "md" | "lg";
  /** Container element (default: "div") */
  as?: "div" | "ul" | "ol";
  ariaLabel?: string;
}

export function GrainList({
  children,
  className,
  gap = "sm",
  as = "div",
  ariaLabel,
}: GrainListProps) {
  const listContext = useMemo<GrainListContextValue>(
    () => (as === "div" && ariaLabel ? { itemRole: "listitem" } : {}),
    [as, ariaLabel],
  );
  const Container = as;
  const listStyle = {
    "--i484-grain-list-gap": GRAIN_LIST_GAP[gap],
  } as CSSProperties;

  return (
    <GrainListContext.Provider value={listContext}>
      <LayoutGroup>
        <Container
          aria-label={ariaLabel}
          className={cn(styles.grainList, className)}
          role={listContext.itemRole ? "list" : undefined}
          style={listStyle}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {children}
          </AnimatePresence>
        </Container>
      </LayoutGroup>
    </GrainListContext.Provider>
  );
}

export interface GrainListItemProps {
  children: ReactNode;
  className?: string;
  /** Item element (default: "div") */
  as?: "div" | "li";
  /** Forwarded to the rendered element so AnimatePresence popLayout can measure and pop it. */
  ref?: Ref<HTMLDivElement | HTMLLIElement>;
}

export function GrainListItem({ children, className, as = "div", ref }: GrainListItemProps) {
  const { itemRole } = useContext(GrainListContext);

  if (as === "li") {
    return (
      <m.li
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className={cn(styles.grainListItem, className)}
        exit={{ opacity: 0, scale: 0.96, transition: I484_TRANSITION_EXIT }}
        initial={{ opacity: 0, y: -6, scale: 0.98 }}
        layout="position"
        ref={ref as Ref<HTMLLIElement>}
        transition={{
          layout: I484_SPRING_GLIDE,
          opacity: I484_TRANSITION_FAST,
          default: I484_SPRING_GLIDE,
        }}
      >
        {children}
      </m.li>
    );
  }

  return (
    <m.div
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn(styles.grainListItem, className)}
      exit={{ opacity: 0, scale: 0.96, transition: I484_TRANSITION_EXIT }}
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      layout="position"
      ref={ref as Ref<HTMLDivElement>}
      role={itemRole}
      transition={{
        layout: I484_SPRING_GLIDE,
        opacity: I484_TRANSITION_FAST,
        default: I484_SPRING_GLIDE,
      }}
    >
      {children}
    </m.div>
  );
}
