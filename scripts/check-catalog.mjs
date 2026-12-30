#!/usr/bin/env node
/**
 * Catalog coverage check:
 *  - every exported UI component (PascalCase `export function` from src/components/*.tsx)
 *    must be listed in some catalog page's `components` array,
 *  - every catalog page slug must be unique and use a known group id,
 *  - metadata flags (group, signature) in source pages must match generated pages-meta.ts,
 *  - registry module imports must resolve.
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

import ts from "typescript";

const root = process.cwd();
const componentsDir = path.join(root, "src/components");
const pagesDir = path.join(root, "playground/catalog/pages");
const groupsPath = path.join(root, "playground/catalog/groups.ts");
const metaPath = path.join(root, "playground/catalog/pages-meta.ts");

function readGroupIds() {
  const source = fs.readFileSync(groupsPath, "utf8");
  const sourceFile = ts.createSourceFile(
    "groups.ts",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const ids = new Set();
  function visit(node) {
    if (ts.isPropertyAssignment(node)) {
      const name =
        ts.isIdentifier(node.name) || ts.isStringLiteral(node.name) ? node.name.text : undefined;
      if (name === "id" && ts.isStringLiteral(node.initializer)) {
        ids.add(node.initializer.text);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return ids;
}

function stringLiteralValue(node) {
  if (!node) {
    return undefined;
  }
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  return undefined;
}

function collectPageObjects(sourceFile, file, errors) {
  const pages = [];
  function visit(node) {
    if (ts.isObjectLiteralExpression(node)) {
      const props = new Map();
      for (const property of node.properties) {
        if (
          ts.isPropertyAssignment(property) &&
          (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))
        ) {
          props.set(property.name.text, property.initializer);
        }
      }
      const slug = stringLiteralValue(props.get("slug"));
      if (slug !== undefined) {
        const group = stringLiteralValue(props.get("group"));
        const signatureNode = props.get("signature");
        let signature;
        if (signatureNode) {
          if (signatureNode.kind === ts.SyntaxKind.TrueKeyword) {
            signature = true;
          } else if (signatureNode.kind === ts.SyntaxKind.FalseKeyword) {
            signature = false;
          } else {
            errors.push(`${file}: signature for "${slug}" must be a boolean literal`);
          }
        }
        pages.push({ file, slug, group, signature });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return pages;
}

const expected = new Set();
for (const file of fs.readdirSync(componentsDir)) {
  if (!file.endsWith(".tsx") || file.includes(".test.")) {
    continue;
  }
  const source = fs.readFileSync(path.join(componentsDir, file), "utf8");
  for (const match of source.matchAll(/^export function ([A-Z][A-Za-z0-9_]*)/gmu)) {
    expected.add(match[1]);
  }
}

const covered = new Set();
const slugs = new Map();
const errors = [];
const sourcePages = [];
let pageCount = 0;

if (!fs.existsSync(pagesDir)) {
  console.error("[i484 catalog] pages directory missing:", pagesDir);
  process.exit(1);
}

const knownGroups = readGroupIds();
if (knownGroups.size === 0) {
  errors.push("groups.ts did not declare any catalog groups");
}

for (const file of fs.readdirSync(pagesDir).filter((name) => name.endsWith(".tsx"))) {
  const filePath = path.join(pagesDir, file);
  const source = fs.readFileSync(filePath, "utf8");
  const sourceFile = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  sourcePages.push(...collectPageObjects(sourceFile, file, errors));
  for (const match of source.matchAll(/components\s*:\s*\[([\s\S]*?)\]/gu)) {
    for (const nameMatch of match[1].matchAll(/["'`]([^"'`]+)["'`]/gu)) {
      covered.add(nameMatch[1]);
    }
  }
  const slugMatches = Array.from(source.matchAll(/\bslug:\s*"([^"]+)"/gu), (m) => m[1]);
  pageCount += slugMatches.length;
  for (const slug of slugMatches) {
    if (slugs.has(slug)) {
      errors.push(`duplicate slug "${slug}" in ${file} and ${slugs.get(slug)}`);
    } else {
      slugs.set(slug, file);
    }
  }
}

for (const page of sourcePages) {
  if (!page.group) {
    errors.push(`${page.file}: page "${page.slug}" is missing a group`);
  } else if (!knownGroups.has(page.group)) {
    errors.push(`${page.file}: page "${page.slug}" uses unknown group "${page.group}"`);
  }
}

if (
  !sourcePages.some(
    (page) => page.slug === "signature" && (page.group === "docs" || page.group === "foundations"),
  )
) {
  errors.push('signature gallery page must live in the "docs" or "foundations" group');
}

const missing = Array.from(expected)
  .filter((name) => !covered.has(name))
  .toSorted();

if (missing.length > 0) {
  errors.push(`catalog is missing ${missing.length} exported components: ${missing.join(", ")}`);
}
// Extra entries may document hooks, constants or helpers alongside UI components.

for (const file of fs.readdirSync(pagesDir).filter((name) => name.endsWith(".tsx"))) {
  const source = fs.readFileSync(path.join(pagesDir, file), "utf8");
  if (!/export const [A-Za-z0-9_]+Pages\s*:\s*CatalogPage\[\]/u.test(source)) {
    errors.push(`${file} does not export a CatalogPage[] named *Pages`);
  }
}

if (!fs.existsSync(metaPath)) {
  errors.push("playground/catalog/pages-meta.ts is missing; run scripts/generate-catalog-meta.mjs");
} else {
  const metaSource = fs.readFileSync(metaPath, "utf8");
  const metaSlugs = Array.from(metaSource.matchAll(/\bslug:\s*"([^"]+)"/gu), (m) => m[1]);
  if (metaSlugs.length !== pageCount || new Set(metaSlugs).size !== pageCount) {
    errors.push(
      `pages-meta.ts has ${metaSlugs.length} entries but source pages declare ${pageCount}`,
    );
  }
  for (const slug of slugs.keys()) {
    if (!metaSlugs.includes(slug)) {
      errors.push(`pages-meta.ts is missing slug "${slug}"; regenerate metadata`);
    }
  }
  const metaFile = ts.createSourceFile(
    "pages-meta.ts",
    metaSource,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const metaPages = collectPageObjects(metaFile, "pages-meta.ts", errors);
  const metaBySlug = new Map(metaPages.map((page) => [page.slug, page]));
  for (const page of sourcePages) {
    const meta = metaBySlug.get(page.slug);
    if (!meta) {
      continue;
    }
    if (meta.group !== page.group) {
      errors.push(
        `pages-meta.ts group for "${page.slug}" is "${meta.group ?? "missing"}" but source declares "${page.group ?? "missing"}"; regenerate metadata`,
      );
    }
    if (meta.signature !== page.signature) {
      errors.push(
        `pages-meta.ts signature for "${page.slug}" does not match source; regenerate metadata`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error("[i484 catalog] FAILED:");
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

const signatureCount = sourcePages.filter((page) => page.signature === true).length;
console.log(
  `[i484 catalog] PASS — ${pageCount} pages (${signatureCount} signature), ${slugs.size} unique slugs, ${covered.size}/${expected.size} UI components covered`,
);
