#!/usr/bin/env node
/**
 * Verify the built package is publishable and all `exports` targets exist.
 * Run after `pnpm build` (CI runs `pnpm build && pnpm check:package`).
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const errors = [];

if (pkg.private === true) {
  errors.push("package.json must not be private");
}
for (const field of ["name", "version", "description", "license", "repository", "homepage"]) {
  if (!pkg[field]) {
    errors.push(`package.json is missing "${field}"`);
  }
}
const reactEntries = ["index", "core", "specimen", "structure", "portfolio"];
const cssBundles = ["i484-ui", "core", "specimen", "structure", "portfolio"];
const requiredFiles = [
  "LICENSE",
  "README.md",
  "SECURITY.md",
  ...reactEntries.flatMap((name) => [`dist/${name}.js`, `dist/${name}.d.ts`]),
  ...cssBundles.map((name) => `dist/${name}.css`),
];
for (const file of requiredFiles) {
  if (!fs.existsSync(path.join(root, file))) {
    errors.push(`missing required file: ${file}`);
  }
}
if (!Array.isArray(pkg.files) || !pkg.files.includes("SECURITY.md")) {
  errors.push('package.json "files" must include SECURITY.md so it ships in the tarball');
}
if (!pkg.exports || typeof pkg.exports !== "object") {
  errors.push("package.json has no exports map");
} else {
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    const targets = typeof target === "string" ? [target] : Object.values(target);
    for (const rel of targets) {
      if (typeof rel !== "string") {
        continue;
      }
      const abs = path.join(root, rel);
      if (!fs.existsSync(abs)) {
        errors.push(`export "${subpath}" points to missing file ${rel}`);
        continue;
      }
      if (rel.endsWith(".json") && !rel.endsWith("package.json")) {
        try {
          JSON.parse(fs.readFileSync(abs, "utf8"));
        } catch (error) {
          errors.push(`export "${subpath}" contains invalid JSON (${rel}): ${error.message}`);
        }
      }
    }
  }
}
if (!pkg.peerDependenciesMeta || Object.values(pkg.peerDependenciesMeta).some((v) => !v.optional)) {
  errors.push("all peerDependencies should be marked optional for Token-Only consumers");
}
if (pkg.sideEffects && pkg.sideEffects.some((glob) => glob.includes("src/"))) {
  errors.push("sideEffects must reference published files (dist), not src/");
}
for (const dep of Object.keys(pkg.dependencies ?? {})) {
  if (!fs.existsSync(path.join(root, "node_modules", dep))) {
    errors.push(`runtime dependency not installed locally: ${dep}`);
  }
}

const tokensPath = path.join(root, "dist/tokens.json");
if (fs.existsSync(tokensPath)) {
  const dtcg = JSON.parse(fs.readFileSync(tokensPath, "utf8"));
  const pigmentCount = Object.keys(dtcg.color?.pigment ?? {}).length;
  if (pigmentCount !== 12) {
    errors.push(`dist/tokens.json expected 12 pigments, found ${pigmentCount}`);
  }
  const figmaPath = path.join(root, "dist/tokens.figma.json");
  if (!fs.existsSync(figmaPath)) {
    errors.push("dist/tokens.figma.json is missing");
  } else {
    const figma = JSON.parse(fs.readFileSync(figmaPath, "utf8"));
    if (!figma.global) {
      errors.push("dist/tokens.figma.json has no global token set");
    }
  }
}

for (const name of reactEntries) {
  const entryPath = path.join(root, `dist/${name}.js`);
  if (!fs.existsSync(entryPath)) {
    continue;
  }
  const head = fs.readFileSync(entryPath, "utf8").slice(0, 64);
  if (!head.includes('"use client"') && !head.includes("'use client'")) {
    errors.push(`dist/${name}.js is missing the "use client" banner`);
  }
}

const cssContents = new Map();
for (const name of cssBundles) {
  const cssPath = path.join(root, `dist/${name}.css`);
  if (!fs.existsSync(cssPath)) {
    continue;
  }
  const css = fs.readFileSync(cssPath, "utf8");
  cssContents.set(name, css);
  if (css.trim().length === 0) {
    errors.push(`dist/${name}.css must not be empty`);
  }
}

for (const name of ["specimen", "structure", "portfolio"]) {
  const css = cssContents.get(name);
  if (!css) {
    continue;
  }
  if (css.includes(":root[data-i484-theme]")) {
    errors.push(`dist/${name}.css must not duplicate :root[data-i484-theme] token blocks`);
  }
  if (css.includes("@layer i484.")) {
    errors.push(`dist/${name}.css must not duplicate token @layer declarations`);
  }
}

const fullCss = cssContents.get("i484-ui");
const coreCss = cssContents.get("core");
if (fullCss && coreCss) {
  if (!coreCss.includes(":root[data-i484-theme]") || !coreCss.includes("@layer i484.catalog")) {
    errors.push("dist/core.css must own the token layer and theme blocks");
  }
  if (coreCss.length >= fullCss.length * 0.6) {
    errors.push(
      `dist/core.css (${coreCss.length} bytes) must be significantly smaller than dist/i484-ui.css (${fullCss.length} bytes)`,
    );
  }
  const combinedCss = ["core", "specimen", "structure", "portfolio"]
    .map((name) => cssContents.get(name) ?? "")
    .join("");
  if (fullCss !== combinedCss) {
    errors.push(
      "dist/i484-ui.css must equal core.css + specimen.css + structure.css + portfolio.css in cascade order",
    );
  }
}

if (errors.length > 0) {
  console.error("[i484 package] FAILED:");
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}
console.log(
  `[i484 package] PASS — ${Object.keys(pkg.exports).length} exports verified, tokens JSON valid, metadata complete`,
);
