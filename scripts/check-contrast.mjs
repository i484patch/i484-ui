#!/usr/bin/env node
/**
 * Automated WCAG AA & Token Integrity Verification for i484-ui v2.
 * Checks:
 *  1. Exactly 12 matte pigments; every pigment's paired ink meets WCAG AA (>= 4.5:1).
 *  2. `highLightness` flag matches `ink === "#161616"`.
 *  3. Neutral light/dark ink and muted text meet WCAG AA (>= 4.5:1) on bg/surface/subtle.
 *  4. Dedicated semantic signal colors meet WCAG AA on light (#FFFFFF) and dark (#1C1C1C) surfaces.
 *  5. Neutral pure-black accent (#000000 light / #FFFFFF dark) and hover states meet WCAG AA.
 *  6. tokens.css defines all 12 pigment tokens + accent roles (including [data-i484-accent="black"]),
 *     neutral v2 tokens, and no legacy tint / removed-pigment selectors.
 *  7. Accent-UI text (45% pigment + 55% base ink) meets WCAG AA on light/dark surfaces.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const rootDir = resolve(import.meta.dirname, "..");
const paletteSrc = readFileSync(resolve(rootDir, "src/tokens/palette.ts"), "utf8");
const tokensCss = readFileSync(resolve(rootDir, "src/tokens/tokens.css"), "utf8");

const EXPECTED_IDS = [
  "shu",
  "koubai",
  "kaki",
  "oudo",
  "kihada",
  "wakakusa",
  "fukamidori",
  "seiji",
  "asagi",
  "ai",
  "fujizumi",
  "haicha",
];

function linearize(channel255) {
  const s = channel255 / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const clean = hex.replace("#", "");
  const r = linearize(Number.parseInt(clean.slice(0, 2), 16));
  const g = linearize(Number.parseInt(clean.slice(2, 4), 16));
  const b = linearize(Number.parseInt(clean.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function parseHexRgb(hex) {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
}

function mixHex(hexA, hexB, pctA) {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  const t = pctA / 100;
  return `#${a
    .map((channel, i) => Math.round(channel * t + b[i] * (1 - t)))
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}

const paletteBlock = paletteSrc.match(
  /export const I484_PALETTE[\s\S]*?=\s*\[([\s\S]*?)\]\s*as const;/,
);
if (!paletteBlock) {
  console.error("FAIL: Could not locate I484_PALETTE in src/tokens/palette.ts");
  process.exit(1);
}

const entryRegex =
  /\{\s*id:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*hex:\s*"(#[0-9A-Fa-f]{6})",\s*ink:\s*"(#[0-9A-Fa-f]{6})",\s*highLightness:\s*(true|false)/g;
const pigments = [];
for (const m of paletteBlock[1].matchAll(entryRegex)) {
  pigments.push({
    id: m[1],
    name: m[2],
    hex: m[3],
    ink: m[4],
    highLightness: m[5] === "true",
  });
}

const failures = [];

if (pigments.length !== 12) {
  failures.push(`Expected 12 pigments in I484_PALETTE, found ${pigments.length}`);
}
if (!paletteSrc.includes('export const I484_DEFAULT_ACCENT = "#000000" as const;')) {
  failures.push('I484_DEFAULT_ACCENT must be "#000000" (standalone pure-black neutral accent)');
}
const foundIds = pigments.map((p) => p.id);
for (const id of EXPECTED_IDS) {
  if (!foundIds.includes(id)) {
    failures.push(`Missing expected pigment id "${id}" in I484_PALETTE`);
  }
}
for (const id of foundIds) {
  if (!EXPECTED_IDS.includes(id)) {
    failures.push(`Unexpected pigment id "${id}" in I484_PALETTE`);
  }
}

for (const p of pigments) {
  const ratioInk = contrastRatio(p.hex, p.ink);
  const ratioWhite = contrastRatio(p.hex, "#FFFFFF");
  if (ratioInk < 4.5) {
    failures.push(
      `Pigment ${p.id} (${p.name} ${p.hex}) vs ink ${p.ink}: ${ratioInk.toFixed(2)}:1 < 4.5:1`,
    );
  }
  const hoverTarget = p.ink.toUpperCase() === "#161616" ? "#FFFFFF" : "#121212";
  const hoverBg = mixHex(p.hex, hoverTarget, 88);
  const ratioHover = contrastRatio(hoverBg, p.ink);
  if (ratioHover < 4.5) {
    failures.push(
      `Pigment ${p.id} primary hover (${hoverBg}) vs ink ${p.ink}: ${ratioHover.toFixed(2)}:1 < 4.5:1`,
    );
  }
  const expectedHL = p.ink.toUpperCase() === "#161616";
  if (p.highLightness !== expectedHL) {
    failures.push(
      `Pigment ${p.id}: highLightness=${p.highLightness}, expected ${expectedHL} (ink=${p.ink}, vs white=${ratioWhite.toFixed(2)}:1)`,
    );
  }
  for (const needle of [`--i484-pigment-${p.id}:`, `[data-i484-accent="${p.id}"]`]) {
    if (!tokensCss.includes(needle)) {
      failures.push(`tokens.css missing selector/token: ${needle}`);
    }
  }
  const accentUiLight = mixHex(p.hex, "#121212", 45);
  const accentUiDark = mixHex(p.hex, "#F5F5F5", 45);
  for (const [label, fg, bg] of [
    [`${p.id} accent-ui light bg`, accentUiLight, "#FFFFFF"],
    [`${p.id} accent-ui light subtle`, accentUiLight, "#F7F7F7"],
    [`${p.id} accent-ui dark surface`, accentUiDark, "#1C1C1C"],
    [`${p.id} accent-ui dark subtle`, accentUiDark, "#141414"],
  ]) {
    const ratio = contrastRatio(fg, bg);
    if (ratio < 4.5) {
      failures.push(`${label} (${fg} on ${bg}): ${ratio.toFixed(2)}:1 < 4.5:1`);
    }
  }
}

const neutralAccentPairs = [
  { label: "neutral accent light ink #FFFFFF on #000000", fg: "#FFFFFF", bg: "#000000" },
  { label: "neutral accent dark ink #000000 on #FFFFFF", fg: "#000000", bg: "#FFFFFF" },
  {
    label: "neutral accent light hover ink #FFFFFF on hover bg",
    fg: "#FFFFFF",
    bg: mixHex("#000000", "#FFFFFF", 88),
  },
  {
    label: "neutral accent dark hover ink #000000 on hover bg",
    fg: "#000000",
    bg: mixHex("#FFFFFF", "#000000", 88),
  },
];
for (const pair of neutralAccentPairs) {
  const ratio = contrastRatio(pair.fg, pair.bg);
  if (ratio < 4.5) {
    failures.push(`${pair.label}: ${ratio.toFixed(2)}:1 < 4.5:1`);
  }
}

const rolesLayer = tokensCss.slice(
  tokensCss.indexOf("@layer i484.roles"),
  tokensCss.indexOf("@layer i484.derived"),
);
const neutralRoleChecks = [
  {
    label: "default light neutral accent roles",
    pattern:
      /:where\(:root, \[data-i484-theme\]\)\s*\{\s*--_i484-accent-src:\s*#000000;\s*--_i484-accent-ink-src:\s*#ffffff;\s*--i484-accent-hover-target:\s*#ffffff;/,
  },
  {
    label: "dark neutral accent roles",
    pattern:
      /\[data-i484-theme="dark"\]\s*\{\s*--_i484-accent-src:\s*#ffffff;\s*--_i484-accent-ink-src:\s*#000000;\s*--i484-accent-hover-target:\s*#000000;/,
  },
  {
    label: 'black accent light role ([data-i484-accent="black"])',
    pattern:
      /\[data-i484-accent="black"\]\s*\{\s*--_i484-accent-src:\s*#000000;\s*--_i484-accent-ink-src:\s*#ffffff;\s*--i484-accent-hover-target:\s*#ffffff;/,
  },
  {
    label: 'black accent dark role ([data-i484-accent="black"] in dark theme)',
    pattern:
      /\[data-i484-theme="dark"\] \[data-i484-accent="black"\],\s*\[data-i484-theme="dark"\]\[data-i484-accent="black"\]\s*\{\s*--_i484-accent-src:\s*#ffffff;\s*--_i484-accent-ink-src:\s*#000000;\s*--i484-accent-hover-target:\s*#000000;/,
  },
];
for (const check of neutralRoleChecks) {
  if (!check.pattern.test(rolesLayer)) {
    failures.push(`tokens.css missing ${check.label}`);
  }
}

const neutralPairs = [
  { label: "light ink on bg", fg: "#121212", bg: "#FFFFFF" },
  { label: "light muted on bg", fg: "#595959", bg: "#FFFFFF" },
  { label: "light muted on subtle", fg: "#595959", bg: "#F7F7F7" },
  { label: "dark ink on bg", fg: "#F5F5F5", bg: "#121212" },
  { label: "dark ink on surface", fg: "#F5F5F5", bg: "#1C1C1C" },
  { label: "dark muted on surface", fg: "#A3A3A3", bg: "#1C1C1C" },
  { label: "dark muted on subtle", fg: "#A3A3A3", bg: "#141414" },
];
for (const pair of neutralPairs) {
  const ratio = contrastRatio(pair.fg, pair.bg);
  if (ratio < 4.5) {
    failures.push(
      `Neutral ${pair.label} (${pair.fg} on ${pair.bg}): ${ratio.toFixed(2)}:1 < 4.5:1`,
    );
  }
}

const semanticPairs = [
  { label: "light success-fg vs white", fg: "#166E43", bg: "#FFFFFF" },
  { label: "light warning-fg vs white", fg: "#9A5B00", bg: "#FFFFFF" },
  { label: "light danger-fg vs white", fg: "#C8232C", bg: "#FFFFFF" },
  { label: "dark success-fg vs dark surface", fg: "#5EC996", bg: "#1C1C1C" },
  { label: "dark warning-fg vs dark surface", fg: "#F0B94D", bg: "#1C1C1C" },
  { label: "dark danger-fg vs dark surface", fg: "#F0786C", bg: "#1C1C1C" },
];
for (const pair of semanticPairs) {
  const ratio = contrastRatio(pair.fg, pair.bg);
  if (ratio < 4.5) {
    failures.push(
      `Semantic ${pair.label} (${pair.fg} on ${pair.bg}): ${ratio.toFixed(2)}:1 < 4.5:1`,
    );
  }
}

for (const token of [
  "--i484-base-bg: #ffffff;",
  "--i484-base-surface: #ffffff;",
  "--i484-base-subtle: #f7f7f7;",
  "--i484-base-ink: #121212;",
  "--i484-base-muted: #595959;",
  "--i484-base-hairline: #e5e5e5;",
  "--i484-base-hairline-strong: #d4d4d4;",
]) {
  if (!tokensCss.includes(token)) {
    failures.push(`tokens.css missing light neutral token: ${token}`);
  }
}

const removedIds = [
  "sumi",
  "enji",
  "suna",
  "nibi",
  "tsuyukusa",
  "toki",
  "sango",
  "moegi",
  "wakatake",
  "nando",
  "byakugun",
  "ebizome",
  "fuji",
];
for (const id of removedIds) {
  for (const needle of [`--i484-pigment-${id}:`, `[data-i484-accent="${id}"]`]) {
    if (tokensCss.includes(needle)) {
      failures.push(`tokens.css still defines removed pigment selector/token: ${needle}`);
    }
  }
}
for (const legacy of [
  "data-i484-tint",
  "--i484-tint-",
  "minimal",
  "standard",
  "deep",
  "rich",
  "full",
]) {
  if (
    tokensCss.includes(legacy) &&
    (legacy === "data-i484-tint" || legacy.startsWith("--i484-tint-"))
  ) {
    failures.push(`tokens.css still contains legacy tint token: ${legacy}`);
  }
}

if (failures.length > 0) {
  console.error("Contrast & Token Verification FAILED:");
  for (const f of failures) {
    console.error(`  - ${f}`);
  }
  process.exit(1);
}

const minPigmentRatio = Math.min(...pigments.map((p) => contrastRatio(p.hex, p.ink)));
console.log(
  `PASS: ${pigments.length} pigments (min contrast ${minPigmentRatio.toFixed(2)}:1 >= 4.5:1), neutral pure-black light/dark + black accent role + hover verified, 7 neutral pairs, 6 semantic pairs, accent-ui and neutral tokens.css verified.`,
);
