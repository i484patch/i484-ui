import { ArrowCounterClockwise } from "@phosphor-icons/react";
import type { ComponentType, ReactNode } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { ArtFrame } from "../../src/components/art-frame.tsx";
import { I484Art } from "../../src/components/art.tsx";
import { CardDeck } from "../../src/components/card-deck.tsx";
import { SplitHero } from "../../src/components/split-hero.tsx";
import { Card, CardBand, CardBody, CardSpecFooter } from "../../src/components/surface.tsx";
import { GROUP_MAP } from "./groups.ts";
import { KororoStackGalleryDemo } from "./pages/signature-a.tsx";
import { ALL_PAGES, loadPage, pagePath } from "./registry.ts";
import type { CatalogPageMeta } from "./registry.ts";
import type { CatalogGroupDef, ExampleDef } from "./types.ts";

const SIGNATURE_GROUP_ORDER = [
  "actions",
  "layout",
  "typography",
  "forms",
  "cards",
  "data-display",
  "navigation",
  "overlays",
  "tree",
  "theming",
] as const;

interface SignatureGroup {
  group: CatalogGroupDef;
  pages: readonly CatalogPageMeta[];
}

const SIGNATURE_PAGES = ALL_PAGES.filter((page) => page.signature === true);
const SIGNATURE_INDEX = new Map(SIGNATURE_PAGES.map((page, index) => [page.slug, index]));
const SIGNATURE_GROUPS: readonly SignatureGroup[] = SIGNATURE_GROUP_ORDER.flatMap((groupId) => {
  const group = GROUP_MAP.get(groupId);
  if (!group) {
    return [];
  }
  const pages = SIGNATURE_PAGES.filter((page) => page.group === groupId);
  return pages.length > 0 ? [{ group, pages }] : [];
});

const SERIES_FILTERS = [
  { id: "all", label: "すべて" },
  { id: "core", label: "Core" },
  { id: "specimen", label: "Specimen" },
  { id: "structure", label: "Structure" },
  { id: "portfolio", label: "Portfolio" },
  { id: "ai", label: "AI" },
] as const;

type GallerySeriesFilter = (typeof SERIES_FILTERS)[number]["id"];
type GallerySeries = Exclude<GallerySeriesFilter, "all">;

function gallerySeries(page: CatalogPageMeta): GallerySeries {
  const module = page.module;
  const slug = page.slug;
  if (
    module === "portfolio-ai-flows" ||
    slug === "prompt-bar" ||
    slug === "thinking-trace" ||
    slug === "stream-text-block" ||
    slug === "citation-chip" ||
    slug === "approval-gate" ||
    slug === "shortcut-sheet" ||
    slug === "onboarding-checklist" ||
    slug === "system-status-strip"
  ) {
    return "ai";
  }
  if (
    module === "portfolio-embeds" ||
    module === "portfolio-publishing" ||
    slug === "marquee-ribbon" ||
    slug === "pricing-ledger" ||
    slug === "layer-list"
  ) {
    return "portfolio";
  }
  if (
    module === "structure-panes" ||
    module === "structure-data" ||
    module === "structure-editorial"
  ) {
    return "structure";
  }
  if (module.startsWith("specimen-") || slug.startsWith("specimen-")) {
    return "specimen";
  }
  return "core";
}

const GALLERY_DECK_ITEMS = [
  { id: "tokens", category: "基盤", code: "T-01", accent: "ai", title: "トークン" },
  { id: "motion", category: "モーション", code: "M-02", accent: "shu", title: "モーション" },
] as const;

const GALLERY_ART_SVG = `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  <rect width="320" height="200" fill="var(--i484-stock-bg)" />
  <rect x="36" y="48" width="84" height="84" fill="var(--i484-accent)" />
  <rect x="200" y="84" width="84" height="84" fill="var(--i484-accent-soft)" />
  <path d="M24 168H296" stroke="var(--i484-stock-line-strong)" stroke-width="1.5" />
</svg>`;

function SplitHeroGalleryPreview() {
  return (
    <SplitHero
      bleedSide="right"
      bleedTone="accent"
      lead={
        <>
          <span
            style={{
              fontFamily: "var(--i484-font-mono)",
              fontSize: 10,
              color: "var(--i484-muted)",
              letterSpacing: "0.04em",
            }}
          >
            SPLIT HERO
          </span>
          <strong style={{ fontSize: "0.9375rem", lineHeight: 1.3 }}>余白と比率で語る</strong>
          <span style={{ fontSize: 11, lineHeight: 1.5, color: "var(--i484-muted)" }}>
            5 : 7 / bleed accent
          </span>
        </>
      }
      media={
        <div
          aria-hidden="true"
          style={{
            display: "grid",
            placeItems: "center",
            width: "100%",
            minHeight: 76,
            fontFamily: "var(--i484-font-mono)",
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          5 : 7
        </div>
      }
      style={{ width: "100%", maxWidth: 360 }}
    />
  );
}

function CardDeckGalleryPreview() {
  return (
    <CardDeck
      columns={2}
      density="compact"
      minCardWidth={140}
      style={{ width: "100%", maxWidth: 360 }}
    >
      {GALLERY_DECK_ITEMS.map((item, index) => (
        <Card accent={item.accent} key={item.id} variant="package">
          <CardBand
            index={String(index + 1).padStart(2, "0")}
            label={item.category}
            meta={item.code}
          />
          <CardBody>
            <strong style={{ fontSize: "0.8125rem", fontWeight: 600, lineHeight: 1.35 }}>
              {item.title}
            </strong>
          </CardBody>
          <CardSpecFooter action="開く →" meta={item.accent} />
        </Card>
      ))}
    </CardDeck>
  );
}

function ArtFrameGalleryPreview() {
  return (
    <div style={{ width: "100%", maxWidth: 300 }}>
      <ArtFrame caption="標準プレート" mat="gallery" plateCode="FIG.01" ratio="16/10">
        <div
          aria-hidden="true"
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            overflow: "hidden",
            background: "var(--i484-well)",
          }}
        >
          <span
            style={{
              position: "absolute",
              insetBlockStart: "16%",
              insetInlineStart: "12%",
              width: "38%",
              aspectRatio: "1 / 1",
              background: "var(--i484-accent-ink)",
              borderRadius: "var(--i484-radius-sm)",
              opacity: 0.5,
            }}
          />
          <span
            style={{
              position: "absolute",
              insetBlockEnd: "14%",
              insetInlineEnd: "10%",
              width: "26%",
              aspectRatio: "1 / 1",
              background: "var(--i484-grain)",
              borderRadius: "var(--i484-radius-sm)",
              opacity: 0.85,
            }}
          />
        </div>
      </ArtFrame>
    </div>
  );
}

function I484ArtGalleryPreview() {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 300,
        overflow: "hidden",
        background: "var(--i484-surface)",
        border: "1px solid var(--i484-stock-line)",
        borderRadius: "var(--i484-radius-card)",
      }}
    >
      <I484Art aspectRatio="16 / 10" label="幾何学アート" svg={GALLERY_ART_SVG} />
    </div>
  );
}

// Inside the 3-column gallery grid: compact cards span 1 column, medium-wide
// structures span 2, and multi-pane / table / editorial structures span all 3.
const GALLERY_SPANS: Readonly<Record<string, 2 | 3>> = {
  "chapter-opener": 3,
  colophon: 3,
  "split-hero": 2,
  "card-deck": 2,
  "camera-stage": 3,
  "specimen-meter": 2,
  "compare-curtain": 2,
  "batch-action-tray": 2,
  "grain-dock": 2,
  "specimen-stack": 2,
  "snap-pin-rail": 2,
  "minimap-viewport": 3,
  "step-ladder-rail": 3,
  "split-lens-card": 2,
  "pushing-bento": 2,
  "masonry-snap-board": 2,
  "ruler-split-workbench": 3,
  "proportional-bar-grid": 3,
  "accordion-columns": 3,
  "branch-tree-canvas": 3,
  "timeline-lane-grid": 3,
  "diff-mirror-pane": 3,
  "filter-pivot-table": 3,
  "kanban-swimlane": 3,
  "master-detail-rail": 3,
  "comparison-ledger": 3,
  "marginalia-doc": 3,
  "multi-tier-index": 3,
  "foldout-brochure": 2,
  "drawer-stack-layers": 2,
  "spotlight-canvas": 2,
  "split-toc-reader": 3,
  "specimen-catalog-sheet": 3,
  "step-flow-pipeline": 3,
  "pinned-summary-header": 2,
  "video-frame": 2,
  "browser-frame": 3,
  "device-frame": 2,
  "terminal-frame": 2,
  "link-embed-card": 2,
  "audio-plate": 2,
  "code-diff-frame": 3,
  "project-index-table": 3,
  "marquee-ribbon": 3,
  "changelog-entry": 2,
  "pricing-ledger": 3,
  "survey-bar-list": 3,
  "quote-specimen": 2,
  "kpi-strip": 3,
  "property-inspector": 3,
  "layer-list": 3,
  "prompt-bar": 2,
  "thinking-trace": 2,
  "stream-text-block": 2,
  "citation-chip": 2,
  "approval-gate": 2,
  "shortcut-sheet": 3,
  "onboarding-checklist": 2,
  "system-status-strip": 3,
};

function gallerySpan(slug: string): 1 | 2 | 3 {
  return GALLERY_SPANS[slug] ?? 1;
}

const GALLERY_OVERRIDES: Readonly<Record<string, ComponentType>> = {
  "art-frame": ArtFrameGalleryPreview,
  "card-deck": CardDeckGalleryPreview,
  "i484-art": I484ArtGalleryPreview,
  "kororo-stack": KororoStackGalleryDemo,
  "split-hero": SplitHeroGalleryPreview,
};

function conciseDescription(page: CatalogPageMeta): string {
  const source = page.description.trim();
  if (!source) {
    return page.subtitle ?? "";
  }
  const first = source.split("。")[0]?.trim() ?? source;
  return source.includes("。") ? `${first}。` : first;
}

function GalleryCard({
  index,
  page,
  previewDir,
  wrapPreview,
}: {
  index: number;
  page: CatalogPageMeta;
  previewDir: "ltr" | "rtl";
  wrapPreview: (content: ReactNode) => ReactNode;
}) {
  const [mounted, setMounted] = useState(
    () => index < 6 || typeof IntersectionObserver === "undefined",
  );
  const [example, setExample] = useState<ExampleDef | null | undefined>(undefined);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (mounted) {
      return;
    }
    const node = stageRef.current;
    if (!node) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mounted]);

  useEffect(() => {
    if (!mounted) {
      return;
    }
    let cancelled = false;
    void loadPage(page.slug)
      .then((loaded) => {
        if (!cancelled) {
          setExample(loaded?.examples?.[0] ?? null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setExample(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [mounted, page.slug]);

  const Preview = (GALLERY_OVERRIDES[page.slug] ?? example?.render) as ComponentType | undefined;

  return (
    <article
      className="docs-galleryCard"
      data-series={gallerySeries(page)}
      data-span={gallerySpan(page.slug)}
    >
      <header className="docs-galleryHead">
        <h2 className="docs-galleryHeadTitle">
          <a className="docs-galleryName" href={pagePath(page)}>
            <span>{page.title}</span>
            <span aria-hidden="true" className="docs-galleryArrow">
              →
            </span>
          </a>
        </h2>
        <p className="docs-galleryDesc">{conciseDescription(page)}</p>
      </header>
      <div className="docs-galleryStage" dir={previewDir} ref={stageRef}>
        {mounted && Preview ? (
          wrapPreview(<Preview />)
        ) : (
          <span aria-hidden="true" className="docs-galleryPlaceholder" />
        )}
      </div>
    </article>
  );
}

type GalleryColumnCount = 1 | 2 | 3;

function getGalleryColumnCount(): GalleryColumnCount {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return 3;
  }
  if (window.matchMedia("(max-width: 767px)").matches) {
    return 1;
  }
  if (window.matchMedia("(max-width: 1100px)").matches) {
    return 2;
  }
  return 3;
}

function subscribeGalleryColumns(onStoreChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const queries = [
    window.matchMedia("(max-width: 767px)"),
    window.matchMedia("(max-width: 1100px)"),
  ];
  for (const query of queries) {
    query.addEventListener("change", onStoreChange);
  }
  return () => {
    for (const query of queries) {
      query.removeEventListener("change", onStoreChange);
    }
  };
}

function useGalleryColumnCount(): GalleryColumnCount {
  return useSyncExternalStore(subscribeGalleryColumns, getGalleryColumnCount, () => 3);
}

function splitGalleryPages(pages: readonly CatalogPageMeta[]) {
  const compact: CatalogPageMeta[] = [];
  const pair: CatalogPageMeta[] = [];
  const full: CatalogPageMeta[] = [];
  for (const page of pages) {
    const span = gallerySpan(page.slug);
    if (span === 3) {
      full.push(page);
    } else if (span === 2) {
      pair.push(page);
    } else {
      compact.push(page);
    }
  }
  return { compact, pair, full };
}

export function SignatureGallery({
  previewDir,
  wrapPreview,
}: {
  previewDir: "ltr" | "rtl";
  wrapPreview: (content: ReactNode) => ReactNode;
}) {
  const [epoch, setEpoch] = useState(0);
  const [series, setSeries] = useState<GallerySeriesFilter>("all");
  const columnCount = useGalleryColumnCount();
  const filteredGroups = SIGNATURE_GROUPS.map(({ group, pages }) => ({
    group,
    pages: series === "all" ? pages : pages.filter((page) => gallerySeries(page) === series),
  })).filter(({ pages }) => pages.length > 0);
  const visibleCount = filteredGroups.reduce((sum, { pages }) => sum + pages.length, 0);

  const renderCard = (page: CatalogPageMeta) => (
    <GalleryCard
      index={SIGNATURE_INDEX.get(page.slug) ?? 0}
      key={page.slug}
      page={page}
      previewDir={previewDir}
      wrapPreview={wrapPreview}
    />
  );

  return (
    <section aria-label="シグネチャーギャラリー" className="docs-gallery">
      <div className="docs-galleryToolbar">
        <fieldset aria-label="シリーズで絞り込み" className="docs-galleryFilters">
          {SERIES_FILTERS.map((filter) => (
            <button
              aria-pressed={series === filter.id}
              className="docs-galleryFilter"
              data-i484-focus="ring"
              data-i484-press="row"
              data-i484-surface="grain"
              key={filter.id}
              onClick={() => setSeries(filter.id)}
              type="button"
            >
              {filter.label}
            </button>
          ))}
        </fieldset>
        <div className="docs-galleryToolbarMeta">
          <span className="docs-galleryCount">
            {visibleCount} components / {filteredGroups.length} categories
          </span>
          <button
            className="docs-chipBtn docs-galleryReset"
            data-i484-focus="ring"
            data-i484-press="row"
            data-i484-surface="grain"
            onClick={() => setEpoch((value) => value + 1)}
            type="button"
          >
            <ArrowCounterClockwise aria-hidden="true" size={13} weight="bold" />
            リセット
          </button>
        </div>
      </div>
      <div className="docs-galleryGroups" key={epoch}>
        {filteredGroups.map(({ group, pages }) => {
          const headingId = `signature-group-${group.id}`;
          const { compact, pair, full } = splitGalleryPages(pages);
          const columns: CatalogPageMeta[][] = [];
          for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
            columns.push(compact.filter((_, index) => index % columnCount === columnIndex));
          }
          return (
            <section aria-labelledby={headingId} className="docs-galleryGroup" key={group.id}>
              <header className="docs-galleryGroupHead">
                <h2 className="docs-galleryGroupTitle" id={headingId}>
                  {group.label}
                </h2>
                <span aria-hidden="true" className="docs-galleryGroupCount">
                  {pages.length}
                </span>
              </header>
              <div className="docs-galleryBody">
                {compact.length > 0 ? (
                  <div className="docs-galleryMasonry" data-columns={columnCount}>
                    {columns.map((column, columnIndex) => (
                      <div className="docs-galleryColumn" key={`${group.id}-column-${columnIndex}`}>
                        {column.map(renderCard)}
                      </div>
                    ))}
                  </div>
                ) : null}
                {full.length > 0 ? (
                  <div className="docs-galleryFull">{full.map(renderCard)}</div>
                ) : null}
                {pair.length > 0 ? (
                  <div className="docs-galleryPair">{pair.map(renderCard)}</div>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
