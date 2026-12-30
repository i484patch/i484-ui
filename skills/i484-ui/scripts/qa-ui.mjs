#!/usr/bin/env node
/**
 * i484-ui Playwright Visual & Runtime QA Script (ESM) — Hard Nata v2
 *
 * Verifies a running i484-ui app/playground across:
 *   - Base themes: light / dark with neutral black default and pigment accents (shu / kihada)
 *   - Print media: @media print (emulated via Playwright, verifying print-hide & zero box-shadow)
 *   - Viewports: desktop (1440px) & mobile (390px) by default
 *   - Assertions: zero console errors, zero uncaught pageerrors, zero horizontal overflow,
 *     no legacy tint attributes, 12-pigment palette allowlist (+ neutral black accent), WCAG AA text contrast,
 *     4-layer neutral hierarchy tokens, and no shadow leakage in print
 *   - Optional screenshots + compact contact sheet when --out is provided
 *
 * Usage:
 *   node skills/i484-ui/scripts/qa-ui.mjs --url http://localhost:4320 [--out ./qa-shots] [--widths 1440,390]
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

function parseArgs(argv) {
  const opts = {
    url: "http://localhost:4320",
    outDir: null,
    widths: [1440, 390],
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--url" && argv[i + 1]) {
      opts.url = argv[i + 1];
      i += 1;
    } else if (arg === "--out" && argv[i + 1]) {
      opts.outDir = path.resolve(process.cwd(), argv[i + 1]);
      i += 1;
    } else if (arg === "--widths" && argv[i + 1]) {
      opts.widths = argv[i + 1]
        .split(",")
        .map((n) => Number.parseInt(n.trim(), 10))
        .filter((n) => Number.isFinite(n) && n > 0);
      i += 1;
    }
  }
  return opts;
}

const MATRIX = [
  { name: "light-default", theme: "light", accent: null, media: "screen" },
  { name: "light-shu", theme: "light", accent: "shu", media: "screen" },
  { name: "light-kihada", theme: "light", accent: "kihada", media: "screen" },
  { name: "dark-default", theme: "dark", accent: null, media: "screen" },
  { name: "dark-kihada", theme: "dark", accent: "kihada", media: "screen" },
  { name: "print-paper-safe", theme: "dark", accent: "kihada", media: "print" },
];

const EXPECTED_PIGMENTS = {
  shu: "#c23b2b",
  koubai: "#d13267",
  kaki: "#b8542c",
  oudo: "#d6941e",
  kihada: "#dfdf24",
  wakakusa: "#537d25",
  fukamidori: "#22734e",
  seiji: "#1f7578",
  asagi: "#2c749e",
  ai: "#255091",
  fujizumi: "#5f518a",
  haicha: "#6b6054",
};

function parseRgb(rgb) {
  if (!rgb) return null;
  const m = rgb.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const [r, g, b] = m[1].split(/[,\s/]+/).map((n) => Number.parseFloat(n));
    return [r, g, b];
  }
  const srgb = rgb.match(/color\(srgb\s+([^)]+)\)/);
  if (srgb) {
    const [r, g, b] = srgb[1].split(/[,\s/]+/).map((n) => Number.parseFloat(n) * 255);
    return [r, g, b];
  }
  return null;
}

function linearize(v) {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(rgb) {
  const [r, g, b] = rgb.map(linearize);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const la = luminance(parseRgb(a));
  const lb = luminance(parseRgb(b));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function sameRgb(a, b) {
  if (!a || !b) return false;
  return a.every((v, i) => Math.abs(v - b[i]) <= 1);
}

async function buildContactSheet(browser, shots, outDir) {
  if (shots.length === 0) {
    return;
  }
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  try {
    const cards = shots
      .map((shot) => {
        const data = fs.readFileSync(shot.file).toString("base64");
        return `<figure><img src="data:image/png;base64,${data}" alt="${shot.label}" /><figcaption>${shot.label}</figcaption></figure>`;
      })
      .join("");
    await page.setContent(
      `<!doctype html><html><head><style>
        body{margin:0;padding:16px;background:#F7F7F7;color:#121212;font:12px/1.4 sans-serif}
        h1{font-size:14px;margin:0 0 12px}
        .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
        figure{margin:0;background:#fff;border:1px solid #D4D4D4;border-radius:4px;overflow:hidden}
        img{display:block;width:100%;height:auto}
        figcaption{padding:4px 6px;font-weight:600;border-top:1px solid #E5E5E5}
      </style></head><body><h1>i484-ui QA contact sheet</h1><div class="grid">${cards}</div></body></html>`,
      { waitUntil: "load" },
    );
    await page.screenshot({
      path: path.join(outDir, "contact-sheet.png"),
      fullPage: true,
    });
  } finally {
    await page.close();
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  let playwright;
  try {
    playwright = await import("@playwright/test");
  } catch {
    console.error(
      "ERROR: `@playwright/test` package is not installed. Run `pnpm add -D @playwright/test` or `pnpm exec playwright install chromium`.",
    );
    process.exit(1);
  }

  if (opts.outDir) {
    fs.mkdirSync(opts.outDir, { recursive: true });
  }

  const browser = await playwright.chromium.launch({ headless: true });
  const results = [];
  const shots = [];
  let failed = false;

  try {
    for (const width of opts.widths) {
      const context = await browser.newContext({
        viewport: { width, height: width <= 480 ? 844 : 900 },
      });
      const page = await context.newPage();

      const consoleErrors = [];
      const pageErrors = [];

      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      });
      page.on("pageerror", (err) => {
        pageErrors.push(err.message);
      });

      await page.goto(opts.url, { waitUntil: "networkidle" });

      for (const scenario of MATRIX) {
        consoleErrors.length = 0;
        pageErrors.length = 0;

        await page.emulateMedia({ media: scenario.media });
        await page.evaluate(({ theme, accent, media }) => {
          const root = document.documentElement;
          root.dataset.i484Theme = theme;
          if (accent) {
            root.dataset.i484Accent = accent;
          } else {
            delete root.dataset.i484Accent;
          }
          delete root.dataset.i484Tint;
          if (media === "print") {
            root.dataset.i484Print = "paper-safe";
          } else {
            delete root.dataset.i484Print;
          }
          for (const el of document.querySelectorAll(".i484-root")) {
            el.setAttribute("data-i484-theme", theme);
            if (accent) {
              el.setAttribute("data-i484-accent", accent);
            } else {
              el.removeAttribute("data-i484-accent");
            }
            el.removeAttribute("data-i484-tint");
            if (media === "print") {
              el.setAttribute("data-i484-print", "paper-safe");
            } else {
              el.removeAttribute("data-i484-print");
            }
          }
        }, scenario);

        await page.waitForTimeout(140);

        const metrics = await page.evaluate(
          ({ media, expectedPigments }) => {
            const docEl = document.documentElement;
            const root = document.querySelector(".i484-root") ?? docEl;
            const overflowPx = Math.max(0, docEl.scrollWidth - window.innerWidth);
            const printHiddenVisible =
              media === "print"
                ? Array.from(
                    document.querySelectorAll(".i484-print-hide, .i484-screen-only"),
                  ).filter((el) => getComputedStyle(el).display !== "none").length
                : 0;
            const printShadowCount =
              media === "print"
                ? Array.from(document.querySelectorAll("*")).filter((el) => {
                    const shadow = getComputedStyle(el).boxShadow;
                    return shadow && shadow !== "none";
                  }).length
                : 0;
            const tintAttrs = document.querySelectorAll("[data-i484-tint]").length;

            function resolveColor(prop) {
              const probe = document.createElement("span");
              probe.style.color = `var(${prop})`;
              probe.style.display = "none";
              root.appendChild(probe);
              const rgb = getComputedStyle(probe).color;
              probe.remove();
              return rgb;
            }

            const paletteColors = {};
            for (const id of Object.keys(expectedPigments)) {
              paletteColors[id] = resolveColor(`--i484-pigment-${id}`);
            }

            return {
              paletteColors,
              layers: {
                bg: resolveColor("--i484-bg"),
                surface: resolveColor("--i484-surface"),
                subtle: resolveColor("--i484-subtle"),
                float: resolveColor("--i484-float"),
              },
              colors: {
                ink: resolveColor("--i484-ink"),
                muted: resolveColor("--i484-muted"),
                accentUi: resolveColor("--i484-accent-ui"),
              },
              overflowPx,
              scrollWidth: docEl.scrollWidth,
              innerWidth: window.innerWidth,
              printHiddenVisible,
              printShadowCount,
              tintAttrs,
            };
          },
          { media: scenario.media, expectedPigments: EXPECTED_PIGMENTS },
        );

        const paletteFailures = [];
        for (const [id, hex] of Object.entries(EXPECTED_PIGMENTS)) {
          const rgb = parseRgb(metrics.paletteColors[id]);
          if (!sameRgb(rgb, hexToRgb(hex))) {
            paletteFailures.push(`${id}: expected ${hex}, got ${rgb?.join(",")}`);
          }
        }
        const { bg, surface, subtle, float } = metrics.layers;
        const { ink, muted, accentUi } = metrics.colors;
        const contrastPairs = [
          ["ink/bg", contrast(ink, bg)],
          ["muted/bg", contrast(muted, bg)],
          ["muted/surface", contrast(muted, surface)],
          ["accent-ui/bg", contrast(accentUi, bg)],
          ["accent-ui/surface", contrast(accentUi, surface)],
        ];
        const contrastFailures = contrastPairs
          .filter(([, ratio]) => ratio < 4.5)
          .map(([label, ratio]) => `${label}=${ratio.toFixed(2)}`);
        const expectedLayers =
          scenario.theme === "dark" && scenario.media !== "print"
            ? {
                bg: [18, 18, 18],
                surface: [28, 28, 28],
                subtle: [20, 20, 20],
                float: [28, 28, 28],
              }
            : {
                bg: [255, 255, 255],
                surface: [255, 255, 255],
                subtle: [247, 247, 247],
                float: [255, 255, 255],
              };
        const layerFailures = [];
        for (const [key, value] of [
          ["bg", bg],
          ["surface", surface],
          ["subtle", subtle],
          ["float", float],
        ]) {
          if (!sameRgb(parseRgb(value), expectedLayers[key])) {
            layerFailures.push(`${key}: expected ${expectedLayers[key].join(",")}, got ${value}`);
          }
        }
        if (luminance(parseRgb(subtle)) > luminance(parseRgb(surface))) {
          layerFailures.push("well/subtle must not be lighter than grain/surface");
        }
        metrics.paletteFailures = paletteFailures;
        metrics.contrastFailures = contrastFailures;
        metrics.contrastMin = Math.min(...contrastPairs.map(([, ratio]) => ratio));
        metrics.layerFailures = layerFailures;
        if (opts.outDir) {
          const shotPath = path.join(opts.outDir, `${scenario.name}-${width}px.png`);
          await page.screenshot({ path: shotPath, fullPage: false });
          shots.push({ file: shotPath, label: `${scenario.name} (${width}px)` });
        }

        const ok =
          consoleErrors.length === 0 &&
          pageErrors.length === 0 &&
          metrics.overflowPx <= 1 &&
          metrics.printHiddenVisible === 0 &&
          metrics.printShadowCount === 0 &&
          metrics.tintAttrs === 0 &&
          metrics.paletteFailures.length === 0 &&
          metrics.contrastFailures.length === 0 &&
          metrics.layerFailures.length === 0;

        if (!ok) {
          failed = true;
        }

        results.push({
          scenario: `${scenario.name} (${width}px)`,
          ok,
          consoleErrors: consoleErrors.length,
          pageErrors: pageErrors.length,
          overflowPx: metrics.overflowPx,
          printHiddenVisible: metrics.printHiddenVisible,
          printShadowCount: metrics.printShadowCount,
          tintAttrs: metrics.tintAttrs,
          paletteOk: metrics.paletteFailures.length === 0,
          contrastMin: metrics.contrastMin,
          hierarchyOk: metrics.layerFailures.length === 0,
          details: [
            ...consoleErrors,
            ...pageErrors,
            ...metrics.paletteFailures,
            ...metrics.contrastFailures,
            ...metrics.layerFailures,
          ],
        });
      }

      await context.close();
    }

    if (opts.outDir) {
      await buildContactSheet(browser, shots, opts.outDir);
    }
  } finally {
    await browser.close();
  }

  console.log(`\n[i484-ui QA] Target: ${opts.url}`);
  for (const r of results) {
    const status = r.ok ? "PASS" : "FAIL";
    console.log(
      `  ${status}  ${r.scenario.padEnd(28)} overflow=${r.overflowPx}px consoleErr=${r.consoleErrors} pageErr=${r.pageErrors} printLeak=${r.printHiddenVisible} printShadow=${r.printShadowCount} tintAttr=${r.tintAttrs} palette=${r.paletteOk ? "ok" : "FAIL"} minContrast=${r.contrastMin.toFixed(2)} layers=${r.hierarchyOk ? "ok" : "FAIL"}`,
    );
    for (const detail of r.details) {
      console.error(`        ${detail}`);
    }
  }

  if (failed) {
    console.error("\n[i484-ui QA] FAIL — one or more matrix checks failed.");
    process.exit(1);
  }
  console.log(`\n[i484-ui QA] PASS — all ${results.length} matrix checks succeeded.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(`[i484-ui QA] FATAL: ${err.message}`);
  process.exit(1);
});
