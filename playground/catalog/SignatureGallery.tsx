import { ArrowCounterClockwise } from "@phosphor-icons/react";
import type { ComponentType, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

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
  "forms",
  "cards",
  "data-display",
  "navigation",
  "overlays",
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
    <article className="docs-galleryCard">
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

export function SignatureGallery({
  previewDir,
  wrapPreview,
}: {
  previewDir: "ltr" | "rtl";
  wrapPreview: (content: ReactNode) => ReactNode;
}) {
  const [epoch, setEpoch] = useState(0);

  return (
    <section aria-label="シグネチャーギャラリー" className="docs-gallery">
      <div className="docs-galleryToolbar">
        <span className="docs-galleryCount">
          {SIGNATURE_PAGES.length} components / {SIGNATURE_GROUPS.length} categories
        </span>
        <button
          className="docs-chipBtn docs-galleryReset"
          onClick={() => setEpoch((value) => value + 1)}
          type="button"
        >
          <ArrowCounterClockwise aria-hidden="true" size={13} weight="bold" />
          リセット
        </button>
      </div>
      <div className="docs-galleryGroups" key={epoch}>
        {SIGNATURE_GROUPS.map(({ group, pages }) => {
          const headingId = `signature-group-${group.id}`;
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
              <div className="docs-galleryGrid">
                {pages.map((page) => (
                  <GalleryCard
                    index={SIGNATURE_INDEX.get(page.slug) ?? 0}
                    key={page.slug}
                    page={page}
                    previewDir={previewDir}
                    wrapPreview={wrapPreview}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
