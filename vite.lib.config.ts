import fs from "node:fs";
import path from "node:path";

import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import dts from "vite-plugin-dts";

const rootDir = __dirname;
const srcDir = path.resolve(rootDir, "src");
const cssMarkerPrefix = "/*!i484-css:";
const cssMarkerSuffix = "*/";

type CssGroupName = "core" | "specimen" | "structure" | "portfolio";

const CSS_GROUPS: readonly { name: CssGroupName; entry: string }[] = [
  { name: "core", entry: path.resolve(srcDir, "core.ts") },
  { name: "specimen", entry: path.resolve(srcDir, "specimen.ts") },
  { name: "structure", entry: path.resolve(srcDir, "structure.ts") },
  { name: "portfolio", entry: path.resolve(srcDir, "portfolio.ts") },
];

const toRelativeKey = (file: string): string =>
  path.relative(rootDir, file).split(path.sep).join("/");

function stringHash(value: string): number {
  let hash = 5381;
  let index = value.length;
  while (index) {
    hash = (hash * 33) ^ value.charCodeAt(--index);
  }
  return hash >>> 0;
}

function generateScopedName(name: string, filename: string, css: string): string {
  let source = css;
  try {
    source = fs.readFileSync(path.resolve(rootDir, filename), "utf8");
  } catch {
    // Fall back to Vite's transformed CSS for virtual or non-file modules.
  }
  const classIndex = source.indexOf(`.${name}`);
  const prefix = classIndex === -1 ? "" : source.slice(0, classIndex);
  const lineNumber = prefix.split(/[\r\n]/).length;
  const hash = stringHash(source).toString(36).slice(0, 5);
  return `_${name}_${hash}_${lineNumber}`;
}

function resolveModuleSpecifier(specifier: string, importer: string): string | null {
  if (!specifier.startsWith(".")) {
    return null;
  }
  const candidate = path.resolve(path.dirname(importer), specifier);
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }
  for (const suffix of [".ts", ".tsx", ".css"]) {
    const withSuffix = `${candidate}${suffix}`;
    if (fs.existsSync(withSuffix) && fs.statSync(withSuffix).isFile()) {
      return withSuffix;
    }
  }
  return null;
}

function collectCssFiles(entry: string): string[] {
  const ordered: string[] = [];
  const visited = new Set<string>();
  const visit = (file: string): void => {
    if (visited.has(file)) {
      return;
    }
    visited.add(file);
    if (file.endsWith(".css")) {
      ordered.push(file);
      return;
    }
    if (!/\.tsx?$/.test(file)) {
      return;
    }
    const code = fs.readFileSync(file, "utf8");
    const importPattern =
      /^\s*(?:import|export)\s+(?:type\s+)?(?:[^;"']*?\sfrom\s+)?["']([^"']+)["'];?/gm;
    for (const match of code.matchAll(importPattern)) {
      const specifier = match[1];
      if (!specifier) {
        continue;
      }
      const resolved = resolveModuleSpecifier(specifier, file);
      if (resolved) {
        visit(resolved);
      }
    }
  };
  visit(entry);
  return ordered;
}

function getCssOwnership(): Record<CssGroupName, string[]> {
  const owned: Record<CssGroupName, string[]> = {
    core: [],
    specimen: [],
    structure: [],
    portfolio: [],
  };
  const claimed = new Set<string>();
  for (const group of CSS_GROUPS) {
    for (const file of collectCssFiles(group.entry)) {
      if (claimed.has(file)) {
        continue;
      }
      claimed.add(file);
      owned[group.name].push(file);
    }
  }
  return owned;
}

function cssMarkerPlugin(): Plugin {
  return {
    name: "i484-css-markers",
    enforce: "pre",
    transform(code, id) {
      if (!id.endsWith(".css")) {
        return null;
      }
      const relative = toRelativeKey(id);
      if (!relative.startsWith("src/")) {
        return null;
      }
      return {
        code: `${cssMarkerPrefix}${relative}${cssMarkerSuffix}\n${code}`,
        map: null,
      };
    },
  };
}

function cssSplitPlugin(): Plugin {
  return {
    name: "i484-css-split",
    enforce: "post",
    generateBundle(_options, bundle) {
      const ownership = getCssOwnership();
      const fragments = new Map<string, string>();
      const markerPattern = /\/\*!i484-css:([^*]+)\*\//g;
      const cssAssets = Object.entries(bundle).filter(
        ([fileName, output]) => output.type === "asset" && fileName.endsWith(".css"),
      );

      for (const [fileName, output] of cssAssets) {
        if (output.type !== "asset") {
          continue;
        }
        const raw =
          typeof output.source === "string"
            ? output.source
            : Buffer.from(output.source).toString("utf8");
        const matches = [...raw.matchAll(markerPattern)];
        const leading = raw.slice(0, matches[0]?.index ?? raw.length).trim();
        if (matches.length === 0 || leading.length > 0) {
          throw new Error(`Unassigned CSS asset ${fileName} has no i484 source marker`);
        }
        for (let index = 0; index < matches.length; index += 1) {
          const match = matches[index];
          const relative = match?.[1];
          if (!match || !relative) {
            continue;
          }
          const start = (match.index ?? 0) + match[0].length;
          const end = matches[index + 1]?.index ?? raw.length;
          if (fragments.has(relative)) {
            throw new Error(`Duplicate CSS rules for ${relative}`);
          }
          fragments.set(relative, raw.slice(start, end).trim());
        }
        delete bundle[fileName];
      }

      const cssByGroup: Record<CssGroupName, string> = {
        core: "",
        specimen: "",
        structure: "",
        portfolio: "",
      };
      const emittedFragments = new Set<string>();
      for (const group of CSS_GROUPS) {
        const parts = ownership[group.name].map((file) => {
          const relative = toRelativeKey(file);
          const fragment = fragments.get(relative);
          if (fragment === undefined) {
            throw new Error(`Missing CSS rules for ${relative} in ${group.name}.css`);
          }
          emittedFragments.add(relative);
          return fragment;
        });
        cssByGroup[group.name] = parts.join("\n");
      }
      for (const relative of fragments.keys()) {
        if (!emittedFragments.has(relative)) {
          throw new Error(`CSS file ${relative} is not owned by any library entrypoint`);
        }
      }

      const fullCss = CSS_GROUPS.map((group) => cssByGroup[group.name]).join("\n");
      this.emitFile({
        type: "asset",
        fileName: "i484-ui.css",
        source: `${fullCss}\n`,
      });
      for (const group of CSS_GROUPS) {
        this.emitFile({
          type: "asset",
          fileName: `${group.name}.css`,
          source: `${cssByGroup[group.name]}\n`,
        });
      }
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    cssMarkerPlugin(),
    {
      name: "i484-use-client",
      generateBundle(_options, bundle) {
        for (const [fileName, output] of Object.entries(bundle)) {
          if (
            (fileName === "index.js" ||
              fileName === "core.js" ||
              fileName === "specimen.js" ||
              fileName === "structure.js" ||
              fileName === "portfolio.js") &&
            output.type === "chunk" &&
            !output.code.startsWith('"use client"')
          ) {
            output.code = `"use client";\n${output.code}`;
          }
        }
      },
    },
    cssSplitPlugin(),
    dts({
      include: ["src"],
      rollupTypes: true,
    }),
  ],
  build: {
    lib: {
      entry: {
        index: path.resolve(__dirname, "src/index.ts"),
        core: path.resolve(__dirname, "src/core.ts"),
        specimen: path.resolve(__dirname, "src/specimen.ts"),
        structure: path.resolve(__dirname, "src/structure.ts"),
        portfolio: path.resolve(__dirname, "src/portfolio.ts"),
        tokens: path.resolve(__dirname, "src/tokens/palette.ts"),
        motion: path.resolve(__dirname, "src/tokens/motion.ts"),
      },
      formats: ["es"],
      cssFileName: "i484-ui",
    },
    cssCodeSplit: true,
    rollupOptions: {
      external: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "@base-ui/react",
        /^@base-ui\/react\/.*/,
        "@phosphor-icons/react",
        "motion",
        /^motion\/.*/,
      ],
    },
    sourcemap: true,
  },
  css: {
    modules: {
      generateScopedName,
    },
  },
});
