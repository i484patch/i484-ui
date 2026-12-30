export type I484ThemeId = "light" | "dark";
export type I484PigmentGroup = "warm" | "earth" | "green" | "blue" | "purple" | "neutral";
export type I484SemanticProximity = "danger" | "warning" | "success";

export type I484PigmentId =
  | "shu"
  | "koubai"
  | "kaki"
  | "oudo"
  | "kihada"
  | "wakakusa"
  | "fukamidori"
  | "seiji"
  | "asagi"
  | "ai"
  | "fujizumi"
  | "haicha";

export type I484NeutralAccentId = "black";

export type I484AccentId = I484NeutralAccentId | I484PigmentId;

export interface I484AccentDef {
  group: I484PigmentGroup;
  hex: string;
  /** True for pigments with ink === "#161616" (contrast vs white < 4.5:1) */
  highLightness: boolean;
  id: I484AccentId;
  ink: "#FFFFFF" | "#161616";
  name: string;
  semanticProximity?: I484SemanticProximity;
}

export interface I484ThemeDef {
  id: I484ThemeId;
  mode: "light" | "dark";
  name: string;
}

/** Default accent is the standalone pure-black neutral accent (dark: pure white). */
export const I484_DEFAULT_ACCENT = "#000000" as const;

export const I484_NEUTRAL_ACCENT: I484AccentDef = {
  id: "black",
  name: "黒",
  hex: "#000000",
  ink: "#FFFFFF",
  highLightness: false,
  group: "neutral",
} as const;

export const I484_THEMES: readonly I484ThemeDef[] = [
  { id: "light", name: "ライト", mode: "light" },
  { id: "dark", name: "ダーク", mode: "dark" },
] as const;

export const I484_PIGMENT_GROUPS: readonly {
  id: I484PigmentGroup;
  label: string;
}[] = [
  { id: "neutral", label: "無彩寄り" },
  { id: "warm", label: "赤・暖色" },
  { id: "earth", label: "土・黄" },
  { id: "green", label: "緑・草木" },
  { id: "blue", label: "青・水辺" },
  { id: "purple", label: "紫・夕暮れ" },
] as const;

/**
 * 12 Japanese matte pigments.
 * Every pigment meets WCAG AA (>= 4.5:1) against its paired `ink`.
 */
export const I484_PALETTE: readonly I484AccentDef[] = [
  {
    id: "shu",
    name: "朱",
    hex: "#C23B2B",
    ink: "#FFFFFF",
    highLightness: false,
    group: "warm",
    semanticProximity: "danger",
  },
  {
    id: "koubai",
    name: "紅梅",
    hex: "#D13267",
    ink: "#FFFFFF",
    highLightness: false,
    group: "warm",
  },
  {
    id: "kaki",
    name: "柿",
    hex: "#B8542C",
    ink: "#FFFFFF",
    highLightness: false,
    group: "warm",
  },
  {
    id: "oudo",
    name: "黄土",
    hex: "#D6941E",
    ink: "#161616",
    highLightness: true,
    group: "earth",
    semanticProximity: "warning",
  },
  {
    id: "kihada",
    name: "黄蘗",
    hex: "#DFDF24",
    ink: "#161616",
    highLightness: true,
    group: "earth",
  },
  {
    id: "wakakusa",
    name: "若草",
    hex: "#537D25",
    ink: "#FFFFFF",
    highLightness: false,
    group: "green",
  },
  {
    id: "fukamidori",
    name: "深緑",
    hex: "#22734E",
    ink: "#FFFFFF",
    highLightness: false,
    group: "green",
    semanticProximity: "success",
  },
  {
    id: "seiji",
    name: "青磁",
    hex: "#1F7578",
    ink: "#FFFFFF",
    highLightness: false,
    group: "blue",
  },
  {
    id: "asagi",
    name: "浅葱",
    hex: "#2C749E",
    ink: "#FFFFFF",
    highLightness: false,
    group: "blue",
  },
  {
    id: "ai",
    name: "藍",
    hex: "#255091",
    ink: "#FFFFFF",
    highLightness: false,
    group: "blue",
  },
  {
    id: "fujizumi",
    name: "藤墨",
    hex: "#5F518A",
    ink: "#FFFFFF",
    highLightness: false,
    group: "purple",
  },
  {
    id: "haicha",
    name: "灰茶",
    hex: "#6B6054",
    ink: "#FFFFFF",
    highLightness: false,
    group: "neutral",
  },
] as const;

/** Neutral black followed by the 12 matte pigments, in picker display order. */
export const I484_ACCENT_OPTIONS: readonly I484AccentDef[] = [I484_NEUTRAL_ACCENT, ...I484_PALETTE];

const PIGMENT_MAP = new Map<string, I484AccentDef>(I484_PALETTE.map((item) => [item.id, item]));
const ACCENT_MAP = new Map<string, I484AccentDef>([
  [I484_NEUTRAL_ACCENT.id, I484_NEUTRAL_ACCENT],
  ...PIGMENT_MAP,
]);
const FALLBACK_ACCENT_DEF: I484AccentDef = I484_PALETTE[0] as I484AccentDef;

export function isI484PigmentId(value: string): value is I484PigmentId {
  return PIGMENT_MAP.has(value);
}

export function isI484AccentId(value: string): value is I484AccentId {
  return ACCENT_MAP.has(value);
}

/** True for both neutral black representations: the "black" id and the "#000000" default value. */
export function isNeutralAccentValue(value: string): boolean {
  return value === I484_NEUTRAL_ACCENT.id || value === I484_DEFAULT_ACCENT;
}

export function getI484AccentDef(id: I484AccentId): I484AccentDef {
  return ACCENT_MAP.get(id) ?? FALLBACK_ACCENT_DEF;
}

function linearize(channel255: number): number {
  const s = channel255 / 255;
  return s <= 0.040_45 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function getRelativeLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) {
    return 0.2;
  }
  const r = linearize(Number.parseInt(clean.slice(0, 2), 16));
  const g = linearize(Number.parseInt(clean.slice(2, 4), 16));
  const b = linearize(Number.parseInt(clean.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}
