import { DirectionProvider } from "@base-ui/react/direction-provider";
import { domMax, LazyMotion, MotionConfig } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";

import type { I484AccentId, I484ThemeId } from "../tokens/palette.ts";
import { I484_DEFAULT_ACCENT, isI484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import type { I484Direction, I484Messages } from "./i18n.tsx";
import { I484I18nContext, useI484I18nValue } from "./i18n.tsx";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type I484AccentValue = I484AccentId | typeof I484_DEFAULT_ACCENT;
export type I484TransitionKind = "pigment" | "base";

export interface I484TransitionOrigin {
  clientX: number;
  clientY: number;
}

export interface I484ThemeContextValue {
  accent: I484AccentValue;
  reducedMotion: boolean;
  setAccent: (accent: I484AccentValue) => void;
  setReducedMotion: (reduced: boolean) => void;
  setTheme: (theme: I484ThemeId) => void;
  startTransition: (
    kind: I484TransitionKind,
    updater: () => void,
    origin?: I484TransitionOrigin,
  ) => void;
  theme: I484ThemeId;
}

const I484ThemeContext = createContext<I484ThemeContextValue | null>(null);

export function useI484Theme(): I484ThemeContextValue {
  const ctx = useContext(I484ThemeContext);
  if (!ctx) {
    throw new Error("useI484Theme must be used within <I484Provider>");
  }
  return ctx;
}

export function useOptionalI484Theme(): I484ThemeContextValue | null {
  return useContext(I484ThemeContext);
}

export interface I484ProviderProps {
  /** Controlled 12 Matte Pigment preset id (e.g. "ai", "fukamidori", "shu") or neutral ink default */
  accent?: I484AccentValue;
  children: ReactNode;
  className?: string;
  /** Uncontrolled initial accent (default: neutral ink "#121212") */
  defaultAccent?: I484AccentValue;
  /** Uncontrolled initial theme (default: "light") */
  defaultTheme?: I484ThemeId;
  onAccentChange?: (accent: I484AccentValue) => void;
  onReducedMotionChange?: (reduced: boolean) => void;
  onThemeChange?: (theme: I484ThemeId) => void;
  /** Optional print mode ("paper-safe" forces light theme during printing) */
  printMode?: "default" | "paper-safe";
  /** Force reduced motion across CSS tokens & Motion components (default: false -> respects OS preference) */
  reducedMotion?: boolean;
  style?: CSSProperties;
  /** Mirror theme/accent onto <html> so portaled Dialog/Popover/Select inherit tokens (default: true) */
  syncDocument?: boolean;
  /** Controlled base theme preset: light | dark */
  theme?: I484ThemeId;
  /** BCP 47 locale used for Intl formatting and built-in messages (default: "ja") */
  locale?: string;
  /** Text direction: "ltr" | "rtl" | "auto" (auto resolves from locale) */
  dir?: I484Direction;
  /** Partial message overrides merged over the locale's built-in messages */
  messages?: I484Messages;
}

function runRootTransition(
  kind: I484TransitionKind,
  updater: () => void,
  reducedMotion: boolean,
  soakTimerRef: { current: number | null },
  transitionGenRef: { current: number },
  origin?: I484TransitionOrigin,
): void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    updater();
    return;
  }
  const root = document.documentElement;
  const prefersReduced =
    reducedMotion ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
    root.dataset.i484ReducedMotion === "true";

  if (prefersReduced) {
    updater();
    return;
  }

  if (soakTimerRef.current !== null) {
    window.clearTimeout(soakTimerRef.current);
    soakTimerRef.current = null;
  }
  if (kind === "base") {
    delete root.dataset.i484Soaking;
  } else {
    root.dataset.i484Soaking = "true";
    soakTimerRef.current = window.setTimeout(() => {
      delete root.dataset.i484Soaking;
      soakTimerRef.current = null;
    }, 400);
  }

  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (typeof docWithVT.startViewTransition !== "function") {
    updater();
    return;
  }

  const gen = transitionGenRef.current + 1;
  transitionGenRef.current = gen;

  const vx = origin ? origin.clientX : window.innerWidth / 2;
  const vy = origin ? origin.clientY : window.innerHeight / 2;
  const maxR = Math.hypot(
    Math.max(vx, window.innerWidth - vx),
    Math.max(vy, window.innerHeight - vy),
  );
  root.style.setProperty("--i484-vt-x", `${Math.round(vx)}px`);
  root.style.setProperty("--i484-vt-y", `${Math.round(vy)}px`);
  root.style.setProperty("--i484-vt-r", `${Math.ceil(maxR)}px`);
  root.dataset.i484Transition = kind;

  const transition = docWithVT.startViewTransition(() => {
    flushSync(updater);
  });
  transition?.finished.finally(() => {
    if (transitionGenRef.current === gen) {
      delete root.dataset.i484Transition;
    }
  });
}

export function I484Provider({
  theme: controlledTheme,
  accent: controlledAccent,
  reducedMotion: controlledReducedMotion,
  defaultTheme = "light",
  defaultAccent = I484_DEFAULT_ACCENT,
  onThemeChange,
  onAccentChange,
  onReducedMotionChange,
  printMode = "default",
  syncDocument = true,
  className,
  style,
  children,
  locale = "ja",
  dir,
  messages,
}: I484ProviderProps) {
  const i18n = useI484I18nValue(locale, dir, messages);
  const [internalTheme, setInternalTheme] = useState<I484ThemeId>(defaultTheme);
  const [internalAccent, setInternalAccent] = useState<I484AccentValue>(defaultAccent);
  const [internalReducedMotion, setInternalReducedMotion] = useState(false);
  const soakTimerRef = useRef<number | null>(null);
  const transitionGenRef = useRef<number>(0);

  const theme = controlledTheme ?? internalTheme;
  const rawAccent = controlledAccent ?? internalAccent;
  const isPreset = isI484AccentId(rawAccent);
  const accent: I484AccentValue = isPreset ? rawAccent : I484_DEFAULT_ACCENT;
  const reducedMotion = controlledReducedMotion ?? internalReducedMotion;

  const setTheme = useCallback(
    (next: I484ThemeId) => {
      if (controlledTheme === undefined) {
        setInternalTheme(next);
      }
      onThemeChange?.(next);
    },
    [controlledTheme, onThemeChange],
  );

  const setAccent = useCallback(
    (next: I484AccentValue) => {
      const normalized: I484AccentValue = isI484AccentId(next) ? next : I484_DEFAULT_ACCENT;
      if (controlledAccent === undefined) {
        setInternalAccent(normalized);
      }
      onAccentChange?.(normalized);
    },
    [controlledAccent, onAccentChange],
  );

  const setReducedMotion = useCallback(
    (next: boolean) => {
      if (controlledReducedMotion === undefined) {
        setInternalReducedMotion(next);
      }
      onReducedMotionChange?.(next);
    },
    [controlledReducedMotion, onReducedMotionChange],
  );

  const startTransition = useCallback(
    (kind: I484TransitionKind, updater: () => void, origin?: I484TransitionOrigin) => {
      runRootTransition(kind, updater, reducedMotion, soakTimerRef, transitionGenRef, origin);
    },
    [reducedMotion],
  );

  useIsomorphicLayoutEffect(() => {
    if (!syncDocument || typeof document === "undefined") {
      return;
    }
    const root = document.documentElement;
    root.lang = locale;
    root.dir = i18n.dir;
    root.dataset.i484Theme = theme;
    if (printMode === "paper-safe") {
      root.dataset.i484Print = "paper-safe";
    } else {
      delete root.dataset.i484Print;
    }
    if (reducedMotion) {
      root.dataset.i484ReducedMotion = "true";
    } else {
      delete root.dataset.i484ReducedMotion;
    }
    if (isPreset) {
      root.dataset.i484Accent = accent;
    } else {
      delete root.dataset.i484Accent;
    }
    delete root.dataset.i484HighLightness;
    root.style.removeProperty("--_i484-accent-src");
    root.style.removeProperty("--_i484-accent-ink-src");
    root.style.removeProperty("--_i484-accent-hl");
  }, [syncDocument, theme, accent, printMode, reducedMotion, isPreset, locale, i18n.dir]);

  const contextValue = useMemo<I484ThemeContextValue>(
    () => ({
      theme,
      accent,
      reducedMotion,
      setTheme,
      setAccent,
      setReducedMotion,
      startTransition,
    }),
    [theme, accent, reducedMotion, setTheme, setAccent, setReducedMotion, startTransition],
  );

  return (
    <I484ThemeContext.Provider value={contextValue}>
      <I484I18nContext.Provider value={i18n}>
        <DirectionProvider direction={i18n.dir}>
          <LazyMotion features={domMax}>
            <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
              <div
                className={cn("i484-root", className)}
                data-i484-accent={!syncDocument && isPreset ? accent : undefined}
                data-i484-print={
                  !syncDocument && printMode === "paper-safe" ? "paper-safe" : undefined
                }
                data-i484-reduced-motion={!syncDocument && reducedMotion ? "true" : undefined}
                data-i484-theme={syncDocument ? undefined : theme}
                dir={i18n.dir}
                lang={locale}
                style={style}
              >
                {children}
              </div>
            </MotionConfig>
          </LazyMotion>
        </DirectionProvider>
      </I484I18nContext.Provider>
    </I484ThemeContext.Provider>
  );
}
