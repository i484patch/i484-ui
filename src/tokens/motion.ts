/**
 * i484-ui Motion Presets — 6-Vocabulary "Hard Nata de Coco / コリコリ感"
 * Matte, dense, tightly damped motion for high-density rounded grains:
 * - くっ (Press): 60ms physical 1px bottom-out + 0.985x uniform dip
 * - こりっ (Detent): crisp high-stiffness lock (120ms, near-zero overshoot)
 * - すーっ (Glide): zero-bounce smooth glide for large surfaces and layout moves
 * - ぴたっ (Settle): high-density landing with <1% overshoot
 * - ぱつっ (Exit): 110ms zero-lingering clean exit
 * - ころっ (Cascade): user-triggered grain cascade (30ms stagger, max 6 grains)
 */
export const I484_EASE_GLIDE = [0.2, 0.9, 0.3, 1] as const;
export const I484_EASE_SETTLE = [0.2, 1.01, 0.3, 1] as const;
export const I484_EASE_DETENT = [0.22, 1.04, 0.32, 1] as const;
export const I484_EASE_EXIT = [0.2, 0.9, 0.3, 1] as const;
export const I484_EASE = I484_EASE_GLIDE;

export const I484_PRESS_SCALE = 0.985 as const;
export const I484_PRESS_Y = 1 as const;

export const I484_DETENT_KEYFRAMES = {
  scale: [1, 0.96, 1.02, 1],
} as const;

export const I484_DURATION = {
  fade: 0.07,
  press: 0.06,
  exit: 0.11,
  detent: 0.12,
  fast: 0.14,
  modal: 0.19,
  settle: 0.22,
  panel: 0.26,
  camera: 0.4,
  comboDelay: 0.045,
  cascadeStep: 0.03,
  cascadeDropStep: 0.022,
} as const;

/** ぴたっ (Settle): high-density landing with <1% overshoot */
export const I484_SPRING_SETTLE = {
  type: "spring",
  visualDuration: 0.2,
  bounce: 0.04,
} as const;

/** ぴたっ・粒 (Settle Card): firm near-zero-overshoot settle for larger grains */
export const I484_SPRING_SETTLE_CARD = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0.02,
} as const;

/** こりっ (Detent): crisp high-stiffness lock for toggles, checks, saves, favorites */
export const I484_SPRING_DETENT = {
  type: "spring",
  stiffness: 560,
  damping: 34,
  mass: 0.7,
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
      ease: I484_EASE_EXIT,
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
    transition: { duration: I484_DURATION.settle, ease: I484_EASE_SETTLE },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: I484_DURATION.exit, ease: I484_EASE_EXIT },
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
  ease: I484_EASE_EXIT,
} as const;

/** Shared Motion variants for 6-Vocabulary grammar */
export const I484_VARIANTS = {
  /** Tab/page horizontal glide shift (すーっ) */
  glideShift: {
    initial: { opacity: 0, x: 8 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -8 },
  },
  /** Checkmark, badge, stamp crisp snap-in (こりっ / ぴたっ) */
  settleSnap: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.94 },
  },
  /** Toast, popover, newly added grain float-in (ぴたっ) */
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
  pressY: I484_PRESS_Y,
  glide: I484_SPRING_GLIDE,
  detent: I484_SPRING_DETENT,
  detentKeyframes: I484_DETENT_KEYFRAMES,
  settle: I484_SPRING_SETTLE,
  settleCard: I484_SPRING_SETTLE_CARD,
  exit: I484_TRANSITION_EXIT,
  cascade: I484_CASCADE,
  combo: {
    parent: I484_SPRING_GLIDE,
    accent: (delay: number = I484_DURATION.comboDelay) =>
      ({
        ...I484_SPRING_SETTLE,
        delay,
      }) as const,
  },
} as const;
