import path from "node:path";

import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const AXE_PATH = path.resolve(process.cwd(), "node_modules/axe-core/axe.min.js");

interface AxeViolation {
  id: string;
  impact?: string | null;
  nodes: unknown[];
}

function decomposeTransform(transform: string): { angle: number; tx: number; ty: number } {
  const match = /matrix\(([^)]+)\)/u.exec(transform);
  if (!match) {
    return { angle: 0, tx: 0, ty: 0 };
  }
  const parts = (match[1] ?? "").split(",").map(Number);
  const a = parts[0] ?? 1;
  const b = parts[1] ?? 0;
  const e = parts[4] ?? 0;
  const f = parts[5] ?? 0;
  return { angle: (Math.atan2(b, a) * 180) / Math.PI, tx: e, ty: f };
}

async function runAxe(page: Page): Promise<AxeViolation[]> {
  const hasAxe = await page.evaluate(
    () => typeof (window as unknown as { axe?: unknown }).axe !== "undefined",
  );
  if (!hasAxe) {
    await page.addScriptTag({ path: AXE_PATH });
  }
  return page.evaluate(async () => {
    const axe = (
      window as unknown as {
        axe: {
          run: (doc: Document, options: object) => Promise<{ violations: AxeViolation[] }>;
        };
      }
    ).axe;
    const result = await axe.run(document, { resultTypes: ["violations"] });
    return result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact ?? null,
      nodes: violation.nodes,
    }));
  });
}

const REPRESENTATIVE_ROUTES: ReadonlyArray<{ path: string; title: string }> = [
  { path: "docs/introduction", title: "はじめに" },
  { path: "foundations/colors", title: "テーマと色" },
  { path: "foundations/primitives", title: "プリミティブ" },
  { path: "components/button", title: "Button" },
  { path: "components/card", title: "Card" },
  { path: "components/data-grid", title: "DataGrid" },
  { path: "components/field", title: "Field / Input / Textarea" },
  { path: "components/date-picker", title: "DatePicker" },
  { path: "components/carousel", title: "Carousel" },
  { path: "components/tabs", title: "Tabs" },
  { path: "components/dialog", title: "Dialog" },
  { path: "components/tour", title: "Tour" },
  { path: "components/tree-view", title: "TreeView" },
  { path: "components/theme-bar", title: "ThemeBar" },
  { path: "components/hold-confirm-button", title: "HoldConfirmButton" },
  { path: "components/chapter-opener", title: "ChapterOpener" },
  { path: "components/colophon", title: "Colophon" },
  { path: "docs/signature", title: "シグネチャー" },
];

test.describe("i484-ui catalog", () => {
  test("home renders the monochrome component index without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("コンポーネント");
    await expect(page.locator(".docs-homeGroup").first()).toBeVisible();
    await expect(
      page.locator(".docs-homeLink").filter({ hasText: "Button" }).first(),
    ).toBeVisible();
    const shell = await page.evaluate(() => ({
      accent: document.documentElement.dataset.i484Accent ?? null,
      font: getComputedStyle(document.body).fontFamily,
      background: getComputedStyle(document.body).backgroundColor,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
    expect(shell.accent).toBeNull();
    expect(shell.font).toContain("YuGothic");
    expect(shell.background).toBe("rgb(255, 255, 255)");
    expect(shell.overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test("command palette search and Enter navigates to a component page", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("コンポーネント");
    await page.keyboard.press("Control+k");
    const input = page.getByRole("combobox", { name: "コマンドを検索" });
    await expect(input).toBeVisible();
    await input.fill("data grid");
    await expect(page.getByRole("option", { name: /DataGrid/u })).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.locator(".docs-pageTitle")).toHaveText("DataGrid");
    await expect(page).toHaveURL(/#\/components\/data-grid$/u);
  });

  test("command palette traps focus, ranks title matches and passes axe when empty", async ({
    page,
  }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
    await page.keyboard.press("Control+k");
    const dialog = page.locator('[role="dialog"][aria-label="コマンドパレット"]');
    await expect(dialog).toBeVisible();
    const input = page.getByRole("combobox", { name: "コマンドを検索" });
    await expect(input).toBeFocused();
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(() =>
          Boolean(
            document.activeElement?.closest('[role="dialog"][aria-label="コマンドパレット"]'),
          ),
        ),
      ).toBe(true);
    }
    await page.keyboard.press("Shift+Tab");
    expect(
      await page.evaluate(() =>
        Boolean(document.activeElement?.closest('[role="dialog"][aria-label="コマンドパレット"]')),
      ),
    ).toBe(true);
    await input.fill("テーマ");
    await expect(page.getByRole("option").first()).toContainText("テーマと色");
    await input.fill("色");
    await expect(page.getByRole("option").first()).toContainText("テーマと色");
    await input.fill("signature");
    await expect(page.getByRole("option", { name: /シグネチャー/u })).toBeVisible();
    await expect(page.getByRole("option", { name: /HoldConfirmButton/u })).toBeVisible();
    await input.fill("zzzzzzzz");
    await expect(page.getByText("一致するコマンドがありません")).toBeVisible();
    expect(await runAxe(page), "empty command palette axe").toEqual([]);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("date picker popup stays compact and exposes selectable dates", async ({ page }) => {
    await page.goto("/#/components/date-picker", { waitUntil: "networkidle" });
    await page.waitForSelector(".docs-pageTitle");
    await page.locator(".docs-preview button").first().click();
    const popup = page.locator('[class*="datePickerPopup"]').first();
    await expect(popup).toBeVisible();
    const info = await popup.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return {
        width: Math.round(rect.width),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        viewport: window.innerWidth,
        enabledButtons: element.querySelectorAll("button:not([disabled])").length,
      };
    });
    expect(info.width).toBeLessThanOrEqual(360);
    expect(info.width).toBeGreaterThanOrEqual(280);
    expect(info.left).toBeGreaterThanOrEqual(0);
    expect(info.right).toBeLessThanOrEqual(info.viewport);
    expect(info.enabledButtons).toBeGreaterThan(20);
  });

  test("RTL preview applies direction to portaled overlays", async ({ page }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "テーマ", exact: true }).click();
    const popover = page.locator(".docs-settingsPopover");
    await popover.getByRole("button", { name: /朱/u }).click();
    await popover.getByRole("button", { name: "RTL", exact: true }).click();
    await page.keyboard.press("Escape");
    await page.goto("/#/components/dialog", { waitUntil: "networkidle" });
    await page.waitForSelector(".docs-pageTitle");
    await page.locator(".docs-preview button").first().click();
    const dialog = page.locator('[role="dialog"]').first();
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");
    await page.keyboard.press("Escape");
    await page.goto("/#/components/date-picker", { waitUntil: "networkidle" });
    await page.waitForSelector(".docs-pageTitle");
    await page.locator(".docs-preview button").first().click();
    const popup = page.locator('[class*="datePickerPopup"]').first();
    await expect(popup).toBeVisible();
    expect(await popup.evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");
  });

  test("lazy page load failure shows an error and retry reloads the page", async ({ page }) => {
    let failed = false;
    await page.route("**/pages/actions.tsx*", async (route) => {
      if (!failed) {
        failed = true;
        await route.abort();
      } else {
        await route.continue();
      }
    });
    await page.goto("/#/components/button", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("ページの読み込みに失敗しました。")).toBeVisible({
      timeout: 10000,
    });
    await page.getByRole("button", { name: "再試行" }).click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
  });

  test("sidebar group expands and navigates, closing the mobile drawer", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const mobile = await page
      .getByRole("button", { name: "カタログナビゲーションを開く" })
      .isVisible();
    if (mobile) {
      await page.getByRole("button", { name: "カタログナビゲーションを開く" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
    }
    const scope = mobile ? page.getByRole("dialog") : page.locator(".docs-sidebar");
    await scope.getByRole("button", { name: /アクション・状態/u }).click();
    await scope.getByRole("link", { name: "Button", exact: true }).click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
    if (mobile) {
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
    const metrics = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
    }));
    expect(metrics.sw).toBeLessThanOrEqual(metrics.iw + 1);
  });

  test("theme, pigment and RTL controls update document and preview state", async ({ page }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "テーマ", exact: true }).click();
    const popover = page.locator(".docs-settingsPopover");
    await expect(popover).toBeVisible();
    await popover.getByRole("button", { name: "ダーク", exact: true }).click();
    await popover.getByRole("button", { name: /朱/u }).click();
    await popover.getByRole("button", { name: "RTL", exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate(() => ({
          theme: document.documentElement.dataset.i484Theme,
          accent: document.documentElement.dataset.i484Accent,
          htmlDir: document.documentElement.dir,
          previewDir: document.querySelector(".docs-preview")?.getAttribute("dir"),
          scopeDir: document.querySelector(".docs-previewScope")?.getAttribute("dir"),
          headerDir: document.querySelector(".docs-header")
            ? getComputedStyle(document.querySelector(".docs-header") as Element).direction
            : null,
        })),
      )
      .toEqual({
        theme: "dark",
        accent: "shu",
        htmlDir: "ltr",
        previewDir: "rtl",
        scopeDir: "rtl",
        headerDir: "ltr",
      });
    const metrics = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
    }));
    expect(metrics.sw).toBeLessThanOrEqual(metrics.iw + 1);
    await page.keyboard.press("Escape");
    await expect(popover).toHaveCount(0);
  });

  test("representative docs, theme and component routes render cleanly", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.goto("/", { waitUntil: "networkidle" });
    for (const route of REPRESENTATIVE_ROUTES) {
      pageErrors.length = 0;
      await page.evaluate((hash) => {
        window.location.hash = hash;
      }, `#/${route.path}`);
      await expect(page.locator(".docs-pageTitle")).toHaveText(route.title);
      await page.waitForTimeout(60);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${route.path} horizontal overflow`).toBeLessThanOrEqual(1);
      expect(pageErrors, `${route.path} page errors`).toEqual([]);
    }
  });

  test("coarse pointer touch targets reach 44px across compact controls", async ({ page }) => {
    await page.goto("/#/components/carousel", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("Carousel");
    const coarse = await page.evaluate(() => window.matchMedia("(pointer: coarse)").matches);
    test.skip(!coarse, "coarse-pointer-only touch target check");
    const size = async (locator: ReturnType<typeof page.locator>) =>
      locator.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      });

    const dot = await size(page.locator('[class*="dot_"]').first());
    expect(dot.width).toBeGreaterThanOrEqual(44);
    expect(dot.height).toBeGreaterThanOrEqual(44);

    await page.goto("/#/components/data-grid", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("DataGrid");
    const gridHit = await page
      .locator('input[type="checkbox"]')
      .first()
      .evaluate((element) => {
        const rect = element.closest("label")?.getBoundingClientRect();
        return rect ? { width: Math.round(rect.width), height: Math.round(rect.height) } : null;
      });
    expect(gridHit?.width).toBeGreaterThanOrEqual(44);
    expect(gridHit?.height).toBeGreaterThanOrEqual(44);

    await page.goto("/#/components/file-dropzone", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("FileDropzone");
    const remove = await size(page.locator('[class*="dropFileRemove"]').first());
    expect(remove.width).toBeGreaterThanOrEqual(44);
    expect(remove.height).toBeGreaterThanOrEqual(44);

    await page.goto("/#/components/color-picker", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("ColorPicker");
    const preset = await size(page.locator('[class*="presetButton"]').first());
    expect(preset.width).toBeGreaterThanOrEqual(44);
    expect(preset.height).toBeGreaterThanOrEqual(44);

    await page.goto("/#/docs/signature", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-galleryCard")).toHaveCount(98);
    const holdCard = page
      .locator(".docs-galleryCard")
      .filter({ has: page.locator('.docs-galleryName[href="#/components/hold-confirm-button"]') });
    const holdButton = holdCard.locator(".docs-galleryStage button").first();
    await expect(holdButton).toBeVisible();
    const galleryButton = await size(holdButton);
    expect(galleryButton.width).toBeGreaterThanOrEqual(44);
    expect(galleryButton.height).toBeGreaterThanOrEqual(44);
  });

  test("print media hides shell chrome and keeps page content", async ({ page }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await page.emulateMedia({ media: "print" });
    const headerDisplay = await page
      .locator(".docs-header")
      .evaluate((el) => getComputedStyle(el).display);
    const sidebarDisplay = await page
      .locator(".docs-sidebar")
      .evaluate((el) => getComputedStyle(el).display);
    const skipDisplay = await page
      .locator(".docs-skipLink")
      .evaluate((el) => getComputedStyle(el).display);
    expect(headerDisplay).toBe("none");
    expect(sidebarDisplay).toBe("none");
    expect(skipDisplay).toBe("none");
    await expect(page.locator(".docs-pageTitle")).toBeVisible();
  });

  test("skip link and plain fragments keep the current route without a 404", async ({ page }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
    await page.keyboard.press("Tab");
    await expect(page.locator(".docs-skipLink")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
    expect(page.url()).toMatch(/#\/components\/button$/u);
    await page.evaluate(() => {
      window.location.hash = "#main-content";
    });
    await page.waitForTimeout(150);
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
    await expect(page.getByText("ページが見つかりません")).toHaveCount(0);
    await page.evaluate(() => {
      window.location.hash = "#/docs/theming";
    });
    await expect(page.locator(".docs-pageTitle")).toHaveText("テーマと色");
    expect(page.url()).toMatch(/#\/foundations\/colors$/u);
  });

  test("mobile drawer traps focus, reaches the last link, closes and restores focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: /検索/u }).first()).toBeVisible();
    const openButton = page.getByRole("button", { name: "カタログナビゲーションを開く" });
    await openButton.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const panel = document.querySelector<HTMLElement>(".docs-mobilePanel");
          return panel ? Math.round(panel.getBoundingClientRect().height) : null;
        }),
      )
      .toBe(844);
    await page.keyboard.press("Shift+Tab");
    expect(
      await page.evaluate(() => Boolean(document.activeElement?.closest(".docs-mobilePanel"))),
    ).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(openButton).toBeFocused();

    await openButton.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.evaluate(() => {
      const inner = document.querySelector<HTMLElement>(".docs-mobilePanel .docs-sidebarInner");
      if (inner) {
        inner.scrollTop = inner.scrollHeight;
      }
    });
    await dialog.getByRole("link", { name: /シグネチャー/u }).click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("シグネチャー");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(page.url()).toMatch(/#\/docs\/signature$/u);
  });

  test("signature gallery groups all signature pages and links to detail pages", async ({
    page,
  }) => {
    await page.goto("/#/docs/signature", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("シグネチャー");
    await expect(page.locator(".docs-galleryCard")).toHaveCount(98);
    await expect(page.locator(".docs-galleryGroupTitle")).toHaveText([
      "アクション・状態",
      "レイアウト",
      "タイポグラフィ",
      "フォーム",
      "カード・メディア",
      "データ表示",
      "ナビゲーション",
      "オーバーレイ・通知",
      "ツリー・カスケード",
      "テーマ・演出",
    ]);
    expect(
      await page
        .locator(".docs-galleryGroup")
        .evaluateAll((groups) =>
          groups.map((group) => group.querySelectorAll(".docs-galleryCard").length),
        ),
    ).toEqual([10, 14, 3, 6, 21, 24, 9, 6, 2, 3]);
    const viewportWidth = page.viewportSize()?.width ?? 1440;
    const masonry = await page
      .locator(".docs-galleryMasonry")
      .first()
      .evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          columns: style.gridTemplateColumns.split(" ").length,
          columnNodes: element.querySelectorAll(":scope > .docs-galleryColumn").length,
          rowGap: style.rowGap,
          columnGap: style.columnGap,
        };
      });
    const expectedColumns = viewportWidth > 1100 ? 3 : viewportWidth > 767 ? 2 : 1;
    expect(masonry.columns).toBe(expectedColumns);
    expect(masonry.columnNodes).toBe(expectedColumns);
    expect(masonry.rowGap).toBe("16px");
    expect(masonry.columnGap).toBe("16px");
    const spanBreakdown = await page.locator(".docs-galleryCard").evaluateAll((cards) => {
      const counts = { "1": 0, "2": 0, "3": 0 };
      for (const card of cards) {
        const span = card.getAttribute("data-span") ?? "1";
        if (span === "1" || span === "2" || span === "3") {
          counts[span] += 1;
        }
      }
      return counts;
    });
    expect(spanBreakdown).toEqual({ "1": 39, "2": 28, "3": 31 });
    expect(
      await page
        .locator(".docs-galleryStage")
        .evaluateAll((stages) =>
          stages.some(
            (stage) =>
              stage.scrollWidth > stage.clientWidth + 2 ||
              stage.scrollHeight > stage.clientHeight + 2,
          ),
        ),
    ).toBe(false);
    expect(
      await page
        .locator(".docs-sidebar .docs-navUtility .docs-navLink")
        .evaluateAll((links) => links.map((link) => link.textContent?.trim())),
    ).toEqual(["はじめに", "シグネチャー", "テーマと色", "プリミティブ"]);
    await expect(
      page.locator('.docs-sidebar .docs-navUtility .docs-navLink[href="#/docs/signature"]'),
    ).toHaveAttribute("href", "#/docs/signature");
    await page.locator('.docs-galleryName[href="#/components/hold-confirm-button"]').click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("HoldConfirmButton");
    await expect(page.locator(".docs-signatureTag")).toHaveText("SIGNATURE");
    await expect(page.locator(".docs-pageEyebrow")).toHaveText("アクション・状態");
    await expect(
      page.locator('.docs-sidebar .docs-navSignatureDot[title="Signature"]'),
    ).toHaveCount(10);
    await expect(
      page.locator(".docs-sidebar .docs-navLink[aria-current='page'] .docs-navSignatureDot"),
    ).toHaveCount(1);
    await page.goBack();
    await expect(page.locator(".docs-pageTitle")).toHaveText("シグネチャー");
    await expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(1);

    const stage = page.locator(".docs-galleryStage").first();
    const stageBox = await stage.boundingBox();
    expect(stageBox).not.toBeNull();
    if (stageBox) {
      await page.mouse.move(stageBox.x + stageBox.width / 2, stageBox.y + stageBox.height / 2);
      await page.mouse.wheel(0, 400);
    }
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
    const savedScroll = await page.evaluate(() => window.scrollY);
    const lastCard = page.locator(".docs-galleryCard").last();
    await expect(lastCard.locator(".docs-galleryName")).toContainText("SpotlightCanvas");
    await expect(lastCard.locator(".docs-galleryStage button").first()).toBeVisible();
    await lastCard.locator(".docs-galleryName").click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("SpotlightCanvas");
    await page.goBack();
    await expect(page.locator(".docs-galleryCard")).toHaveCount(98);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(savedScroll - 80);
  });

  test("signature gallery renders all 98 cards without clipping or horizontal overflow", async ({
    page,
  }) => {
    for (const width of [1440, 900, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/#/docs/signature", { waitUntil: "networkidle" });
      await expect(page.locator(".docs-galleryCard")).toHaveCount(98);
      const cardCount = await page.locator(".docs-galleryCard").count();
      for (let index = 0; index < cardCount; index += 1) {
        await page.locator(".docs-galleryCard").nth(index).scrollIntoViewIfNeeded();
        await page.waitForTimeout(20);
      }
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect(page.locator(".docs-galleryPlaceholder")).toHaveCount(0, { timeout: 15000 });
      await page.waitForTimeout(300);
      const masonryGap = await page
        .locator(".docs-galleryMasonry")
        .first()
        .evaluate((element, viewportWidth) => {
          const style = getComputedStyle(element);
          const expectedColumns = viewportWidth > 1100 ? 3 : viewportWidth > 767 ? 2 : 1;
          return {
            columnGap: style.columnGap,
            columnNodes: element.querySelectorAll(":scope > .docs-galleryColumn").length,
            expectedColumns,
            rowGap: style.rowGap,
          };
        }, width);
      expect(masonryGap.rowGap, `masonry row gap at ${width}px`).toBe("16px");
      expect(masonryGap.columnGap, `masonry column gap at ${width}px`).toBe("16px");
      expect(masonryGap.columnNodes, `masonry column count at ${width}px`).toBe(
        masonryGap.expectedColumns,
      );
      const report = await page.locator(".docs-galleryCard").evaluateAll((cards) => {
        const clipped: string[] = [];
        const childOverflow: string[] = [];
        for (const card of cards) {
          const name = card.querySelector(".docs-galleryName")?.getAttribute("href") ?? "";
          const stage = card.querySelector(".docs-galleryStage");
          if (!stage) {
            clipped.push(name);
            continue;
          }
          if (
            stage.scrollHeight > stage.clientHeight + 2 ||
            stage.scrollWidth > stage.clientWidth + 2
          ) {
            clipped.push(name);
          }
          const cardRect = card.getBoundingClientRect();
          for (const element of stage.querySelectorAll("*")) {
            const rect = element.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) {
              continue;
            }
            let ancestor = element.parentElement;
            let scrollContained = false;
            while (ancestor && ancestor !== stage) {
              const style = getComputedStyle(ancestor);
              if (/(auto|scroll|hidden|clip)/.test(style.overflowX + style.overflowY)) {
                scrollContained = true;
                break;
              }
              ancestor = ancestor.parentElement;
            }
            if (scrollContained) {
              continue;
            }
            if (
              rect.right > cardRect.right + 1 ||
              rect.left < cardRect.left - 1 ||
              rect.bottom > cardRect.bottom + 1 ||
              rect.top < cardRect.top - 1
            ) {
              childOverflow.push(`${name}:${element.tagName}`);
              break;
            }
          }
        }
        return {
          count: cards.length,
          clipped,
          childOverflow,
          pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
      expect(report.count, `card count at ${width}px`).toBe(98);
      expect(report.clipped, `clipped cards at ${width}px`).toEqual([]);
      expect(report.childOverflow, `child overflow at ${width}px`).toEqual([]);
      expect(report.pageOverflow, `page overflow at ${width}px`).toBeLessThanOrEqual(1);
    }
  });

  test("copy failures surface an error state and status text", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error("clipboard denied")) },
      });
    });
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    const copyButton = page.locator(".docs-copyCodeBtn").first();
    await copyButton.click();
    await expect(copyButton).toContainText("コピー失敗");
    await expect(copyButton).toHaveAttribute("data-error", "true");
    await expect(page.locator(".docs-codeBlock output").first()).toContainText(
      "コピーに失敗しました",
    );
  });

  test("code starts collapsed, props scroll inside their wrapper and API details unfold", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    const toggle = page.locator(".docs-codeToggle").first();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(".docs-codePre").first()).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".docs-codePre").first()).toBeVisible();

    await expect(page.locator(".docs-propsWrap")).toBeHidden();
    await page.locator(".docs-foldSummary").filter({ hasText: "Props / API" }).click();
    await expect(page.locator(".docs-propsWrap")).toBeVisible();
    const props = await page.locator(".docs-propsWrap").evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
    expect(props.scrollWidth).toBeGreaterThan(props.clientWidth);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(1);
  });

  test("representative pages pass axe in monochrome, dark kihada and RTL preview states", async ({
    page,
  }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
    expect(await runAxe(page), "button monochrome light axe").toEqual([]);

    await page.getByRole("button", { name: "テーマ", exact: true }).click();
    const popover = page.locator(".docs-settingsPopover");
    await popover.getByRole("button", { name: /朱/u }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator(".docs-settingsPopover")).toHaveCount(0);
    await page.waitForTimeout(500);
    expect(await runAxe(page), "button light shu axe").toEqual([]);

    await page.getByRole("button", { name: "テーマ", exact: true }).click();
    await popover.getByRole("button", { name: "ダーク", exact: true }).click();
    await popover.getByRole("button", { name: /黄蘗/u }).click();
    await popover.getByRole("button", { name: "RTL", exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator(".docs-settingsPopover")).toHaveCount(0);
    await page.waitForTimeout(500);
    expect(await runAxe(page), "button dark kihada rtl axe").toEqual([]);

    await page.goto("/#/foundations/colors", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("テーマと色");
    expect(await runAxe(page), "theme page dark kihada rtl axe").toEqual([]);

    await page.goto("/#/docs/signature", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-galleryCard")).toHaveCount(98);
    await page.waitForTimeout(500);
    expect(await runAxe(page), "signature gallery dark kihada rtl axe").toEqual([]);

    const holdCard = page
      .locator(".docs-galleryCard")
      .filter({ has: page.locator('.docs-galleryName[href="#/components/hold-confirm-button"]') });
    const holdButton = holdCard.locator(".docs-galleryStage button").first();
    await holdCard.scrollIntoViewIfNeeded();
    const holdBox = await holdButton.boundingBox();
    expect(holdBox).not.toBeNull();
    if (holdBox) {
      await page.mouse.move(holdBox.x + holdBox.width / 2, holdBox.y + holdBox.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(900);
      await page.mouse.up();
    }
    await expect(holdButton).toHaveAttribute("aria-label", "削除を確定");
    expect(await runAxe(page), "hold confirm confirmed axe").toEqual([]);
  });

  test("legacy signature route alias resolves to the docs gallery", async ({ page }) => {
    await page.goto("/#/components/signature", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("シグネチャー");
    expect(page.url()).toMatch(/#\/docs\/signature$/u);
    await expect(page.locator(".docs-galleryCard")).toHaveCount(98);
  });

  test("PinnedSummaryHeader scrolls across thresholds without jitter and swaps the compact strip smoothly", async ({
    page,
  }) => {
    await page.goto("/#/components/pinned-summary-header", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("PinnedSummaryHeader");
    const viewport = page.locator("[data-pinned-viewport]").first();
    await expect(viewport).toBeVisible();

    const result = await viewport.evaluate(async (element) => {
      const host = element as HTMLElement;
      const read = () => {
        const compact = host.querySelector<HTMLElement>("[data-pinned-compact]");
        const slot = host.querySelector<HTMLElement>("[data-pinned-slot]");
        return {
          top: host.scrollTop,
          scrollHeight: host.scrollHeight,
          clientHeight: host.clientHeight,
          collapsed: compact?.getAttribute("data-collapsed") === "true",
          compactHidden: compact?.getAttribute("aria-hidden"),
          compactHeight: compact ? Math.round(compact.getBoundingClientRect().height) : 0,
          slotHeight: slot ? Math.round(slot.getBoundingClientRect().height) : 0,
          slotTransition: slot ? window.getComputedStyle(slot).transitionProperty : null,
        };
      };
      const samples: Array<ReturnType<typeof read> & { dir: "down" | "up"; requested: number }> =
        [];
      host.scrollTop = 0;
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
      const initial = read();
      for (let y = 4; y <= 160; y += 4) {
        host.scrollTop = y;
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        });
        samples.push({ ...read(), dir: "down", requested: y });
      }
      for (let y = 156; y >= 0; y -= 4) {
        host.scrollTop = y;
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        });
        samples.push({ ...read(), dir: "up", requested: y });
      }
      return { initial, final: read(), samples };
    });

    const initial = result.initial;
    expect(initial.scrollHeight).toBeGreaterThan(400);
    expect(initial.compactHeight).toBe(44);
    expect(initial.slotHeight).toBe(148);
    expect(initial.collapsed).toBe(false);

    // scrollHeight and the in-flow header slot never change, so scrollTop never jumps.
    for (const sample of result.samples) {
      expect(sample.scrollHeight).toBe(initial.scrollHeight);
      expect(sample.slotHeight).toBe(148);
      expect(sample.compactHeight).toBe(44);
      expect(Math.abs(sample.top - sample.requested)).toBeLessThanOrEqual(0.5);
    }

    const down = result.samples.filter((sample) => sample.dir === "down");
    const up = result.samples.filter((sample) => sample.dir === "up");
    const collapseAt = down.find((sample) => sample.collapsed)?.requested;
    const expandAt = up.find((sample) => !sample.collapsed)?.requested;
    expect(collapseAt).toBeGreaterThanOrEqual(96);
    expect(down.filter((sample) => sample.collapsed)).toHaveLength(
      down.filter((sample) => sample.requested >= (collapseAt ?? 0)).length,
    );
    expect(expandAt).toBeLessThanOrEqual(32);
    expect(
      up.filter((sample) => sample.collapsed).every((sample) => sample.requested > (expandAt ?? 0)),
    ).toBe(true);
    expect(
      down.filter((sample) => sample.requested < 96).every((sample) => !sample.collapsed),
    ).toBe(true);
    expect(up.filter((sample) => sample.requested > 32).every((sample) => sample.collapsed)).toBe(
      true,
    );
    expect(up.at(-1)?.collapsed).toBe(false);
    expect(result.final.collapsed).toBe(false);
    expect(result.final.scrollHeight).toBe(initial.scrollHeight);
  });

  test("ThumbBloomAction cubes roll out from the trigger origin to 0deg and exit cleanly", async ({
    page,
  }) => {
    await page.goto("/#/components/thumb-bloom-action", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("ThumbBloomAction");
    const titles = ["写真", "コピー", "送信", "共有"];

    const openRun = await page.evaluate(async (petalTitles) => {
      const trigger = document.querySelector<HTMLButtonElement>(
        'button[aria-label="アクションを展開"]',
      );
      if (!trigger) throw new Error("ThumbBloomAction trigger not found");
      const read = () =>
        petalTitles.flatMap((title) => {
          const element = document.querySelector<HTMLElement>(`button[title="${title}"]`);
          if (!element) return [];
          const style = window.getComputedStyle(element);
          return [
            {
              animationDelay: style.animationDelay,
              animationDuration: style.animationDuration,
              opacity: Number(style.opacity),
              title,
              transform: style.transform,
            },
          ];
        });
      const frames: {
        clicked: boolean;
        petals: ReturnType<typeof read>;
        t: number;
      }[] = [];
      const start = performance.now();
      let clickedAt = -1;
      while (performance.now() - start < 560) {
        const t = performance.now() - start;
        if (clickedAt < 0 && t > 30) {
          trigger.click();
          clickedAt = t;
        }
        frames.push({ clicked: clickedAt >= 0, petals: read(), t });
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      return frames;
    }, titles);

    const openFrames = openRun.filter((frame) => frame.clicked);
    const settled = openFrames.at(-1)?.petals ?? [];
    expect(settled).toHaveLength(4);
    for (const petal of settled) {
      expect(petal.transform).toBe("matrix(1, 0, 0, 1, 0, 0)");
      expect(petal.opacity).toBe(1);
    }
    expect(
      settled.map((petal) => Math.round(Number.parseFloat(petal.animationDelay) * 1000)),
    ).toEqual([0, 35, 70, 105]);
    expect(
      settled.map((petal) => Math.round(Number.parseFloat(petal.animationDuration) * 1000)),
    ).toEqual([220, 220, 220, 220]);

    const anglesFor = (title: string) =>
      openFrames.flatMap((frame) =>
        frame.petals
          .filter((petal) => petal.title === title)
          .map((petal) => decomposeTransform(petal.transform).angle),
      );
    expect(Math.max(...anglesFor("写真"))).toBeGreaterThan(30);
    expect(Math.min(...anglesFor("共有"))).toBeLessThan(-30);
    const originFrame = openFrames.find((frame) =>
      frame.petals.some((petal) => {
        const { angle, tx, ty } = decomposeTransform(petal.transform);
        return Math.abs(angle) > 30 && Math.hypot(tx, ty) > 20;
      }),
    );
    expect(originFrame, "cubes start rotated and offset at the trigger origin").toBeDefined();

    const closeRun = await page.evaluate(async (petalTitles) => {
      const trigger = document.querySelector<HTMLButtonElement>(
        'button[aria-label="アクションを展開"]',
      );
      if (!trigger) throw new Error("ThumbBloomAction trigger not found");
      const read = () =>
        petalTitles.flatMap((title) => {
          const element = document.querySelector<HTMLElement>(`button[title="${title}"]`);
          if (!element) return [];
          const style = window.getComputedStyle(element);
          return [{ opacity: Number(style.opacity), transform: style.transform }];
        });
      const frames: {
        clicked: boolean;
        petals: ReturnType<typeof read>;
        t: number;
      }[] = [];
      const start = performance.now();
      let clickedAt = -1;
      while (performance.now() - start < 280) {
        const t = performance.now() - start;
        if (clickedAt < 0 && t > 30) {
          trigger.click();
          clickedAt = t;
        }
        frames.push({ clicked: clickedAt >= 0, petals: read(), t });
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      return frames;
    }, titles);

    const closeFrames = closeRun.filter((frame) => frame.clicked);
    expect(
      closeFrames.some((frame) => frame.petals.length === 4),
      "petals stay mounted during the 110ms exit",
    ).toBe(true);
    expect(
      closeFrames.some((frame) =>
        frame.petals.some((petal) => {
          const { angle, tx, ty } = decomposeTransform(petal.transform);
          return (Math.abs(angle) > 1 || Math.hypot(tx, ty) > 1) && petal.opacity < 1;
        }),
      ),
      "petals roll back toward the origin while fading",
    ).toBe(true);
    expect(closeFrames.at(-1)?.petals).toHaveLength(0);
  });

  test("ThumbBloomAction supports reduced motion and keyboard focus", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#/components/thumb-bloom-action", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("ThumbBloomAction");
    const trigger = page.getByRole("button", { name: "アクションを展開" }).first();
    await trigger.focus();
    await page.keyboard.press("Enter");

    const first = page.getByRole("button", { name: "写真" });
    await expect(first).toBeVisible();
    const reducedState = await first.evaluate((element) => {
      const style = getComputedStyle(element);
      return { animationName: style.animationName, transform: style.transform };
    });
    expect(reducedState.animationName).toBe("none");
    expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(reducedState.transform);

    await page.keyboard.press("Tab");
    await expect(first).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(page.getByRole("button", { name: "写真" })).toHaveCount(0);
  });
});
