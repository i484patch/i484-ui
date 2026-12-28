/**
 * i484-ui Motion Presets — 5-Vocabulary "Hard Nata de Coco"
 * Matte, dense, tightly damped motion for high-density rounded grains:
 * - ぐにっ (Press): zero-delay 0.98x uniform dip on contact (80ms)
 * - すーっ (Glide): zero-bounce smooth glide for large surfaces, panels, and fast exits
 * - すとんっ (Settle): single small settle for everyday returns (bounce 0.07–0.14 max)
 * - かちっ (Confirm): crisp lock without strong bounce (bounce <= 0.14)
 * - ころっ (Cascade): user-triggered grain cascade (30ms stagger, max 6 grains)
 */
export const I484_EASE_GLIDE = [0.2, 0.9, 0.3, 1] as const;
export const I484_EASE_SETTLE = [0.22, 1.12, 0.36, 1] as const;
export const I484_EASE_CONFIRM = [0.25, 1.06, 0.35, 1] as const;
export const I484_EASE = I484_EASE_GLIDE;

export const I484_PRESS_SCALE = 0.98 as const;

export const I484_CONFIRM_KEYFRAMES = {
  scale: [1, 0.96, 1.02, 1],
} as const;

export const I484_DURATION = {
  fade: 0.07,
  press: 0.08,
  exit: 0.11,
  fast: 0.14,
  confirm: 0.16,
  modal: 0.19,
  settle: 0.22,
  panel: 0.26,
  camera: 0.4,
  comboDelay: 0.045,
  cascadeStep: 0.03,
  cascadeDropStep: 0.022,
} as const;

/** すとんっ (Settle): single small settle for buttons, chips, toasts, drops */
export const I484_SPRING_SETTLE = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0.14,
} as const;

/** すとんっ・粒 (Settle Card): tighter bounce for larger grain surfaces (cards) */
export const I484_SPRING_SETTLE_CARD = {
  type: "spring",
  visualDuration: 0.24,
  bounce: 0.07,
} as const;

/** かちっ (Confirm): crisp lock for toggles, checks, saves, favorites */
export const I484_SPRING_CONFIRM = {
  type: "spring",
  visualDuration: 0.18,
  bounce: 0.08,
} as const;

/** すーっ (Glide): zero-bounce spring for large surfaces, dialogs, drawers, layout shifts */
export const I484_SPRING_GLIDE = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0,
} as const;

/** Backwards-compatible alias */
export const I484_SPRING = I484_SPRING_GLIDE;

/** ころっ (Cascade): user-triggered grain cascade (enter) & drop (exit), max 6 grains */
const CASCADE_MAX_INDEX = 5;

export const I484_CASCADE = {
  step: I484_DURATION.cascadeStep,
  dropStep: I484_DURATION.cascadeDropStep,
  maxIndex: CASCADE_MAX_INDEX,
  delay: (index: number) =>
    Math.min(Math.max(0, index), CASCADE_MAX_INDEX) * I484_DURATION.cascadeStep,
  dropDelay: (index: number) =>
    Math.min(Math.max(0, index), CASCADE_MAX_INDEX) * I484_DURATION.cascadeDropStep,
  enterTransition: (index: number) =>
    ({
      ...I484_SPRING_SETTLE,
      delay: Math.min(Math.max(0, index), CASCADE_MAX_INDEX) * I484_DURATION.cascadeStep,
    }) as const,
  exitTransition: (index: number) =>
    ({
      duration: I484_DURATION.exit,
      ease: I484_EASE_GLIDE,
      delay: Math.min(Math.max(0, index), CASCADE_MAX_INDEX) * I484_DURATION.cascadeDropStep,
    }) as const,
} as const;

export const I484_REORDER_LAYOUT = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0,
} as const;

export const I484_REORDER_DROP = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0.12,
} as const;

export const I484_PAGE_TRANSITION = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: I484_EASE_GLIDE },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.11, ease: I484_EASE_GLIDE },
  },
} as const;

export const I484_TRANSITION_FAST = {
  duration: I484_DURATION.fast,
  ease: I484_EASE_GLIDE,
} as const;

export const I484_TRANSITION_BASE = {
  duration: I484_DURATION.settle,
  ease: I484_EASE_GLIDE,
} as const;

export const I484_TRANSITION_PANEL = {
  duration: I484_DURATION.panel,
  ease: I484_EASE_GLIDE,
} as const;

export const I484_TRANSITION_EXIT = {
  duration: I484_DURATION.exit,
  ease: I484_EASE_GLIDE,
} as const;

/** Shared Motion variants for 5-Vocabulary grammar */
export const I484_VARIANTS = {
  /** Tab/page horizontal glide shift (すーっ) */
  glideShift: {
    initial: { opacity: 0, x: 8 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -8 },
  },
  /** Checkmark, badge, stamp crisp snap-in (かちっ / すとんっ) */
  settleSnap: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.94 },
  },
  /** Toast, popover, newly added grain float-in (すとんっ) */
  settleFloat: {
    initial: { opacity: 0, y: 8, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 4, scale: 0.97 },
  },
  /** User-triggered grain cascade item (ころっ) */
  cascadeItem: {
    initial: { opacity: 0, y: -6, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 8, scale: 0.94 },
  },
} as const;

/** High-level motion grammar helpers */
export const I484_MOTION = {
  pressScale: I484_PRESS_SCALE,
  glide: I484_SPRING_GLIDE,
  settle: I484_SPRING_SETTLE,
  settleCard: I484_SPRING_SETTLE_CARD,
  confirm: I484_SPRING_CONFIRM,
  confirmKeyframes: I484_CONFIRM_KEYFRAMES,
  cascade: I484_CASCADE,
  exit: I484_TRANSITION_EXIT,
  combo: {
    parent: I484_SPRING_GLIDE,
    accent: (delay: number = I484_DURATION.comboDelay) =>
      ({
        ...I484_SPRING_SETTLE,
        delay,
      }) as const,
  },
} as const;
