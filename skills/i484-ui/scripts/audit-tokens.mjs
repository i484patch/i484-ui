#!/usr/bin/env node
/**
 * i484-ui Token & Hard-Ban Static Auditor (Zero-Dependency Node ESM) — Hard Nata v2
 *
 * Checks target CSS/TSX/HTML files for i484-ui hard bans:
 *   1. Forbidden `transition: all` / `transition-property: all`
 *   2. Forbidden CardMedia / ArtFrame hover zoom (`scale(` on :hover or `hover:scale-`)
 *   3. Banned strong gradients / backdrop-filter / blur / gloss (matte-only system)
 *   4. Palette allowlist: only 12 matte pigments + neutral scale + state-only semantic signals
 *   5. No legacy motion vocabulary tokens (purun / kyupon / pororon / pop aliases)
 *      and no legacy tint API (`I484TintStrength`, `data-i484-tint`, `--i484-tint-*`, etc.)
 *   6. Optional (`--strict-hex`): raw hardcoded HEX colors in component CSS outside tokens/bridges
 *
 * Usage:
 *   node skills/i484-ui/scripts/audit-tokens.mjs [dir-or-file ...] [--strict-hex]
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const IGNORED_DIRS = new Set([
  "node_modules",
  "dist",
  "dist-playground",
  ".pnpm-store",
  ".playwright-browsers",
  ".git",
  ".next",
  ".nuxt",
  ".astro",
  "build",
  "coverage",
  "playwright-report",
  "test-results",
]);

const TARGET_EXTS = new Set([
  ".css",
  ".scss",
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".html",
  ".astro",
  ".vue",
  ".svelte",
]);

const CSS_EXTS = new Set([".css", ".scss"]);
const TEST_FILE_RE = /\.(?:test|spec)\.[cm]?[jt]sx?$/i;
const TOKEN_PATH_RE = /(?:^|[/\\])(?:tokens|bridges)[/\\]|palette\.ts$/i;
const TRANSITION_ALL_RE = /\btransition(?:-property)?\s*:\s*all\b/i;
const TAILWIND_HOVER_SCALE_RE = /\b(?:group-)?hover:scale-/;
const MEDIA_HOVER_SELECTOR_RE =
  /(?:cardMedia|card-media|CardMedia|artFrame|art-frame|ArtFrame|i484-art-slot)[\s\S]{0,160}:hover|:hover[\s\S]{0,160}(?:cardMedia|card-media|CardMedia|artFrame|art-frame|ArtFrame|i484-art-slot)/i;
const SCALE_CALL_RE = /\bscale(?:3d|X|Y)?\s*\(/i;
const HEX_COLOR_RE = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
const BANNED_EFFECT_RE =
  /(?:repeating-)?(?:linear|radial|conic)-gradient\s*\(|(?:-webkit-)?backdrop-filter\s*:|\bfilter\s*:[^;]*\bblur\s*\(|(?:^|[;{\s])(?:--i484-(?:surface-)?sheen|gloss(?:y)?)\b/i;
const OLD_MOTION_RE =
  /--i484-(?:ease|dur)-(?:purun|kyupon|pop)(?:-modal)?\b|--i484-pororon-[a-z-]+|\bI484_(?:SPRING|EASE)_(?:PURUN|KYUPON|POP)\b|\bI484_PORORON\b|\bI484_KYUPON_KEYFRAMES\b|\bI484_MOTION\.(?:purun|purunCard|kyupon|kyuponKeyframes|pororon|pop)\b|\bI484_VARIANTS\.(?:popSnap|popFloat|pororonItem)\b|\b(?:pororon|kyupon|purun)\b|ぷるん|きゅぽん|ポロロン|むにっ/i;
const OLD_TINT_RE =
  /\bI484TintStrength\b|\bdata-i484-tint\b|\bsetTint\b|\bonTintChange\b|\bdefaultTint\b|\bshowTint\b|--i484-tint-[a-z-]+/i;
const REMOVED_PIGMENT_RE =
  /data-i484-accent\s*=\s*["'](?:enji|suna|nibi|tsuyukusa|toki|sango|moegi|wakatake|nando|byakugun|ebizome|fuji)["']/i;

const ALLOWED_HEX = new Set(
  [
    // 12 matte pigments
    "#C23B2B",
    "#D13267",
    "#B8542C",
    "#D6941E",
    "#DFDF24",
    "#537D25",
    "#22734E",
    "#1F7578",
    "#2C749E",
    "#255091",
    "#5F518A",
    "#6B6054",
    // paired inks + neutral light/dark scale
    "#FFFFFF",
    "#161616",
    "#121212",
    "#F7F7F7",
    "#595959",
    "#E5E5E5",
    "#D4D4D4",
    "#1C1C1C",
    "#141414",
    "#F5F5F5",
    "#A3A3A3",
    "#2E2E2E",
    "#3F3F3F",
    "#F2F2F2",
    "#F0F0F0",
    "#EFEFEF",
    "#242424",
    "#262626",
    "#1F1F1F",
    "#000000",
    // dedicated state-only semantic signals
    "#166E43",
    "#9A5B00",
    "#C8232C",
    "#5EC996",
    "#F0B94D",
    "#F0786C",
  ].map((hex) => hex.toUpperCase()),
);

function normalizeHex(hex) {
  const upper = hex.toUpperCase();
  if (upper.length === 4) {
    return `#${upper[1]}${upper[1]}${upper[2]}${upper[2]}${upper[3]}${upper[3]}`;
  }
  if (upper.length === 9) {
    return upper.slice(0, 7);
  }
  return upper;
}

function stripCssComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, " "));
}

function getLineNumber(source, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (source.charCodeAt(i) === 10) {
      line += 1;
    }
  }
  return line;
}

function collectFiles(targetPath, out = []) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    if (TARGET_EXTS.has(path.extname(targetPath))) {
      out.push(targetPath);
    }
    return out;
  }
  if (!stat.isDirectory()) {
    return out;
  }
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) {
        collectFiles(path.join(targetPath, entry.name), out);
      }
    } else if (entry.isFile() && TARGET_EXTS.has(path.extname(entry.name))) {
      out.push(path.join(targetPath, entry.name));
    }
  }
  return out;
}

function auditFile(filePath, strictHex) {
  const raw = fs.readFileSync(filePath, "utf8");
  const ext = path.extname(filePath);
  const isCss = CSS_EXTS.has(ext);
  const isTest = TEST_FILE_RE.test(filePath);
  const isTokenFile = TOKEN_PATH_RE.test(filePath);
  const clean = isCss ? stripCssComments(raw) : raw;
  const lines = clean.split("\n");

  const errors = [];
  const warnings = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!isCss && (trimmed.startsWith("//") || trimmed.startsWith("*"))) {
      continue;
    }

    if (TRANSITION_ALL_RE.test(line)) {
      errors.push({
        file: filePath,
        line: i + 1,
        rule: "no-transition-all",
        message: "Forbidden `transition: all` — list explicit properties instead.",
        snippet: trimmed,
      });
    }

    if (!isCss && TAILWIND_HOVER_SCALE_RE.test(line)) {
      errors.push({
        file: filePath,
        line: i + 1,
        rule: "no-media-hover-zoom",
        message: "Forbidden hover zoom (`hover:scale-*`) violates static CardMedia/ArtFrame rule.",
        snippet: trimmed,
      });
    }

    if (BANNED_EFFECT_RE.test(line)) {
      errors.push({
        file: filePath,
        line: i + 1,
        rule: "no-banned-effects",
        message:
          "Forbidden gradient / backdrop-filter / blur / gloss — use matte solid surfaces and neutrals.",
        snippet: trimmed,
      });
    }

    if (OLD_TINT_RE.test(line)) {
      errors.push({
        file: filePath,
        line: i + 1,
        rule: "no-legacy-tint",
        message: "Legacy tint API/token detected — v2 uses neutral surfaces only.",
        snippet: trimmed,
      });
    }

    if (OLD_MOTION_RE.test(line)) {
      errors.push({
        file: filePath,
        line: i + 1,
        rule: "no-legacy-motion",
        message:
          "Legacy motion token/vocabulary detected — use ぐにっ / すーっ / すとんっ / かちっ / ころっ tokens.",
        snippet: trimmed,
      });
    }

    if (REMOVED_PIGMENT_RE.test(line)) {
      errors.push({
        file: filePath,
        line: i + 1,
        rule: "no-removed-pigment",
        message: "Removed pigment id referenced — use one of the 12 v2 matte pigments.",
        snippet: trimmed,
      });
    }

    if (!isTest) {
      const hexMatches = line.match(HEX_COLOR_RE);
      if (hexMatches) {
        const disallowed = hexMatches.filter((hex) => !ALLOWED_HEX.has(normalizeHex(hex)));
        if (disallowed.length > 0) {
          errors.push({
            file: filePath,
            line: i + 1,
            rule: "palette-allowlist",
            message: `Disallowed color(s) ${disallowed.join(", ")} — allowed palette is 12 pigments + neutrals + semantic signals.`,
            snippet: trimmed,
          });
        }
      }
    }

    if (isCss && !isTokenFile && !line.includes("color-mix(")) {
      const hexMatches = line.match(HEX_COLOR_RE);
      if (hexMatches && strictHex) {
        errors.push({
          file: filePath,
          line: i + 1,
          rule: "no-raw-hex",
          message: `Raw hex color (${hexMatches.join(", ")}) outside tokens — prefer var(--i484-*).`,
          snippet: trimmed,
        });
      }
    }
  }

  if (isCss) {
    const blockRe = /([^{}]+)\{([^{}]*)\}/g;
    let match;
    while ((match = blockRe.exec(clean)) !== null) {
      const selector = match[1];
      const body = match[2];
      if (MEDIA_HOVER_SELECTOR_RE.test(selector) && SCALE_CALL_RE.test(body)) {
        errors.push({
          file: filePath,
          line: getLineNumber(clean, match.index),
          rule: "no-media-hover-zoom",
          message: "Forbidden CardMedia / ArtFrame hover zoom (`scale(` inside `:hover` rule).",
          snippet: selector.trim().replace(/\s+/g, " "),
        });
      }
    }
  }

  return { errors, warnings };
}

function main() {
  const args = process.argv.slice(2);
  const strictHex = args.includes("--strict-hex");
  const targets = args.filter((arg) => !arg.startsWith("--"));
  const resolvedTargets = (targets.length > 0 ? targets : ["."]).map((t) =>
    path.resolve(process.cwd(), t),
  );

  const files = [];
  for (const target of resolvedTargets) {
    if (!fs.existsSync(target)) {
      console.error(`ERROR: Target path does not exist: ${target}`);
      process.exit(1);
    }
    collectFiles(target, files);
  }

  const allErrors = [];
  const allWarnings = [];
  for (const file of files) {
    const { errors, warnings } = auditFile(file, strictHex);
    allErrors.push(...errors);
    allWarnings.push(...warnings);
  }

  const cwd = process.cwd();
  const rel = (p) => path.relative(cwd, p) || p;

  if (allWarnings.length > 0) {
    console.log(`\nWarnings (${allWarnings.length}):`);
    for (const w of allWarnings) {
      console.log(`  WARN  [${w.rule}] ${rel(w.file)}:${w.line} — ${w.message}`);
    }
  }

  if (allErrors.length > 0) {
    console.error(`\nViolations (${allErrors.length}):`);
    for (const e of allErrors) {
      console.error(`  FAIL  [${e.rule}] ${rel(e.file)}:${e.line} — ${e.message}`);
      console.error(`        ${e.snippet}`);
    }
    console.error(
      `\n[i484-ui audit] FAIL — scanned ${files.length} files, found ${allErrors.length} violation(s), ${allWarnings.length} warning(s).`,
    );
    process.exit(1);
  }

  console.log(
    `[i484-ui audit] PASS — scanned ${files.length} files, 0 violations (${allWarnings.length} warning(s)).`,
  );
  process.exit(0);
}

main();
