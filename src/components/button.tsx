import { Check } from "@phosphor-icons/react";
import type { Transition } from "motion/react";
import { AnimatePresence, m } from "motion/react";
import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { useEffect, useRef } from "react";

import {
  I484_SPRING_DETENT,
  I484_SPRING_SETTLE,
  I484_TRANSITION_EXIT,
  I484_TRANSITION_FAST,
} from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import { useCompletionEcho } from "../utils/completion-echo.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./button.module.css";

export type ButtonVariant = "primary" | "secondary" | "soft" | "ghost" | "danger" | "ink-wipe";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>;
  size?: ButtonSize;
  variant?: ButtonVariant;
}

export function Button({
  variant = "secondary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  const resolvedVariant = variant === "ink-wipe" ? "primary" : variant;

  return (
    <button
      className={cn(styles.btn, styles[resolvedVariant], styles[size], className)}
      data-i484-focus="ring"
      data-i484-press="grain"
      data-i484-surface="grain"
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
  ref?: Ref<HTMLButtonElement>;
  size?: ButtonSize;
  variant?: Exclude<ButtonVariant, "ink-wipe">;
}

export function IconButton({
  variant = "secondary",
  size = "md",
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      className={cn(styles.btn, styles.iconOnly, styles[variant], styles[size], className)}
      data-i484-focus="ring"
      data-i484-press="grain"
      data-i484-surface="grain"
      type={type}
      {...props}
    />
  );
}

export type KororoLoaderState = "idle" | "running" | "done";

export interface KororoLoaderProps {
  className?: string;
  label?: string;
  size?: "sm" | "md" | "lg";
  state?: KororoLoaderState;
}

/**
 * 3 rounded-cube grains cascading in a crisp ころっ wave (replaces generic spinners).
 * - idle: calm static 3 rigid cubes
 * - running: 30ms ころっ 3-cube step-drop (default)
 * - done: 3 cubes lock solid in accent (こりっ)
 */
export function KororoLoader({
  size = "md",
  label,
  className,
  state = "running",
}: KororoLoaderProps) {
  const loaderClass = cn(
    styles.kororoLoader,
    size === "sm" && styles.kororoLoaderSm,
    size === "lg" && styles.kororoLoaderLg,
    className,
  );
  const grains = (
    <>
      <span className={styles.kororoGrain} style={{ ["--i484-i" as string]: 0 }} />
      <span className={styles.kororoGrain} style={{ ["--i484-i" as string]: 1 }} />
      <span className={styles.kororoGrain} style={{ ["--i484-i" as string]: 2 }} />
    </>
  );

  if (label) {
    return (
      <output aria-label={label} className={loaderClass} data-state={state}>
        {grains}
      </output>
    );
  }

  return (
    <span aria-hidden="true" className={loaderClass} data-state={state}>
      {grains}
    </span>
  );
}

export type StatusButtonState = "idle" | "loading" | "done";

export interface StatusButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  doneLabel?: ReactNode;
  idleLabel: ReactNode;
  loadingLabel?: ReactNode;
  size?: ButtonSize;
  status: StatusButtonState;
  variant?: Exclude<ButtonVariant, "ink-wipe">;
}

/**
 * Fixed-width Status Button:
 * Width stays locked to the widest label; state flips cleanly with dense elasticity on done.
 */
export function StatusButton({
  status,
  idleLabel,
  loadingLabel,
  doneLabel,
  variant = "primary",
  size = "md",
  className,
  type = "button",
  disabled,
  ...props
}: StatusButtonProps) {
  const t = useI484T();
  const resolvedLoadingLabel = loadingLabel ?? t("loading", "処理中...");
  const resolvedDoneLabel = doneLabel ?? t("done", "完了");
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const {
    active: echoActive,
    pulse: echoPulse,
    trigger: triggerEcho,
  } = useCompletionEcho(buttonRef);
  const previousStatusRef = useRef(status);

  useEffect(() => {
    const previousStatus = previousStatusRef.current;
    previousStatusRef.current = status;
    if (status !== "done" || previousStatus === "done") {
      return;
    }
    triggerEcho();
  }, [status, triggerEcho]);

  let activeContent: ReactNode = idleLabel;
  if (status === "loading") {
    activeContent = (
      <span className={styles.statusInner}>
        <KororoLoader size="sm" />
        {resolvedLoadingLabel}
      </span>
    );
  } else if (status === "done") {
    activeContent = (
      <span className={styles.statusInner}>
        <m.span
          animate={{ opacity: 1, scale: 1 }}
          aria-hidden="true"
          className={styles.checkWrap}
          initial={{ opacity: 0, scale: 0.92 }}
          transition={I484_SPRING_DETENT}
        >
          <Check size={14} weight="bold" />
        </m.span>
        {resolvedDoneLabel}
      </span>
    );
  }

  let statusTransition: Transition = I484_TRANSITION_FAST;
  if (status === "done") {
    statusTransition = I484_SPRING_DETENT;
  } else if (status === "idle") {
    statusTransition = I484_SPRING_SETTLE;
  }

  return (
    <button
      className={cn(
        styles.btn,
        styles.statusBtn,
        styles[variant],
        styles[size],
        status === "done" && styles.statusDoneActive,
        status === "loading" && styles.statusBtnLoading,
        className,
      )}
      data-i484-focus="ring"
      data-i484-press="grain"
      data-i484-surface="grain"
      disabled={disabled || status === "loading"}
      ref={buttonRef}
      type={type}
      {...props}
      aria-busy={status === "loading" ? true : props["aria-busy"]}
    >
      {status === "done" && echoActive ? (
        <span
          aria-hidden="true"
          className={styles.statusEcho}
          data-i484-echo=""
          data-i484-echo-tone={variant === "danger" ? "danger" : "accent"}
          key={`status-echo-${echoPulse}`}
        />
      ) : null}
      <span className={styles.statusSlot}>
        <span aria-hidden="true" className={styles.statusSizer}>
          {idleLabel}
        </span>
        <span aria-hidden="true" className={styles.statusSizer}>
          <span className={styles.statusInner}>
            <KororoLoader size="sm" />
            {resolvedLoadingLabel}
          </span>
        </span>
        <span aria-hidden="true" className={styles.statusSizer}>
          <span className={styles.statusInner}>
            <span className={styles.checkSpacer} />
            {resolvedDoneLabel}
          </span>
        </span>
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            animate={{ opacity: 1, scale: 1 }}
            className={styles.statusLabel}
            exit={{ opacity: 0, scale: 0.9, transition: I484_TRANSITION_EXIT }}
            initial={{ opacity: 0, scale: 0.92 }}
            key={status}
            transition={statusTransition}
          >
            {activeContent}
          </m.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
