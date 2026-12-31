import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { I484Provider } from "./provider.tsx";
import {
  DrawerStackLayers,
  FoldoutBrochure,
  MarginaliaDoc,
  MultiTierIndex,
  PINNED_SUMMARY_COLLAPSE_THRESHOLD,
  PINNED_SUMMARY_EXPAND_THRESHOLD,
  PinnedSummaryHeader,
  SpecimenCatalogSheet,
  SplitTocReader,
  SpotlightCanvas,
  StepFlowPipeline,
} from "./structure-editorial.tsx";

/* ============================================================================
 * MarginaliaDoc
 * ========================================================================== */

describe("MarginaliaDoc", () => {
  it("highlights passage and margin note together when a citation is pressed", async () => {
    const user = userEvent.setup();
    const { container } = render(<MarginaliaDoc />);

    expect(screen.getByText("第 2 章 / 余白の設計")).toBeInTheDocument();
    expect(screen.getByText("欄外注 3 件 / 本文 1 段")).toBeInTheDocument();
    const cite1 = screen.getByRole("button", { name: "引用 1 の欄外注を強調" });
    const cite2 = screen.getByRole("button", { name: "引用 2 の欄外注を強調" });
    expect(cite1).toHaveAttribute("aria-pressed", "true");
    expect(cite2).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByLabelText("欄外注 1")).toBeInTheDocument();

    await user.click(cite2);
    expect(cite2).toHaveAttribute("aria-pressed", "true");
    expect(cite1).toHaveAttribute("aria-pressed", "false");
    const rows = container.querySelectorAll("[data-active]");
    expect(rows[1]).toHaveAttribute("data-active", "true");
    expect(rows[0]).toHaveAttribute("data-active", "false");
    expect(screen.getByLabelText("欄外注 2")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled activeId", async () => {
    const user = userEvent.setup();
    const onActiveChange = vi.fn();
    const { rerender } = render(<MarginaliaDoc activeId={2} onActiveChange={onActiveChange} />);

    expect(screen.getByRole("button", { name: "引用 2 の欄外注を強調" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "引用 3 の欄外注を強調" }));
    expect(onActiveChange).toHaveBeenCalledWith(3);
    expect(screen.getByRole("button", { name: "引用 2 の欄外注を強調" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    rerender(<MarginaliaDoc activeId={3} onActiveChange={onActiveChange} />);
    expect(screen.getByRole("button", { name: "引用 3 の欄外注を強調" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

/* ============================================================================
 * MultiTierIndex
 * ========================================================================== */

describe("MultiTierIndex", () => {
  it("rebuilds downstream columns and updates the selection path", async () => {
    const user = userEvent.setup();
    const { container } = render(<MultiTierIndex />);
    const chapters = screen.getByRole("group", { name: "章を選択" });
    const sections = screen.getByRole("group", { name: "節を選択" });
    const details = screen.getByRole("group", { name: "項目を選択" });

    expect(screen.getByRole("button", { name: "第1章 紙面の骨格" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(sections).getByRole("button", { name: "1-1 グリッド" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(details).getByRole("button", { name: "12 カラム" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(within(sections).getByRole("button", { name: "1-2 段組み" }));
    expect(within(details).getByRole("button", { name: "2 段組" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(container.querySelector("[aria-live='polite']")).toHaveTextContent(
      "第1章 紙面の骨格→1-2 段組み→2 段組",
    );

    await user.click(within(chapters).getByRole("button", { name: "第2章 空間の階層" }));
    expect(within(sections).getByRole("button", { name: "2-1 引き出し" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(details).getByRole("button", { name: "3 層タブ" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(within(details).getByRole("button", { name: "前面固定" }));
    expect(container.querySelector("[aria-live='polite']")).toHaveTextContent(
      "第2章 空間の階層→2-1 引き出し→前面固定",
    );

    await expectNoAxeViolations(container);
  });

  it("supports controlled selection", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const selection = { chapterId: "ch2", sectionId: "s22", detail: "3面 奥付" };
    const { rerender } = render(
      <MultiTierIndex onSelectionChange={onSelectionChange} selection={selection} />,
    );

    expect(screen.getByRole("button", { name: "2-2 折り畳み" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "3面 奥付" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "1面 表紙" }));
    expect(onSelectionChange).toHaveBeenCalledWith({
      chapterId: "ch2",
      sectionId: "s22",
      detail: "1面 表紙",
    });
    expect(screen.getByRole("button", { name: "3面 奥付" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    rerender(
      <MultiTierIndex
        onSelectionChange={onSelectionChange}
        selection={{ chapterId: "ch2", sectionId: "s22", detail: "1面 表紙" }}
      />,
    );
    expect(screen.getByRole("button", { name: "1面 表紙" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

/* ============================================================================
 * FoldoutBrochure
 * ========================================================================== */

describe("FoldoutBrochure", () => {
  it("folds 1 → 2 → 3 panes step by step and back", async () => {
    const user = userEvent.setup();
    const { container } = render(<FoldoutBrochure />);
    const root = container.firstElementChild as HTMLElement;
    const open = screen.getByRole("button", { name: "ひらく" });
    const close = screen.getByRole("button", { name: "たたむ" });

    expect(root).toHaveAttribute("data-panes", "1");
    expect(screen.getByText("折り状態 1 / 3")).toBeInTheDocument();
    expect(close).toBeDisabled();
    expect(open).toBeEnabled();

    await user.click(open);
    expect(root).toHaveAttribute("data-panes", "2");
    await user.click(open);
    expect(root).toHaveAttribute("data-panes", "3");
    expect(screen.getByText("折り状態 3 / 3")).toBeInTheDocument();
    expect(open).toBeDisabled();

    await user.click(close);
    expect(root).toHaveAttribute("data-panes", "2");
    await user.click(screen.getByRole("button", { name: "1面" }));
    expect(root).toHaveAttribute("data-panes", "1");

    await expectNoAxeViolations(container);
  });

  it("supports controlled panes", async () => {
    const user = userEvent.setup();
    const onPanesChange = vi.fn();
    const { rerender } = render(<FoldoutBrochure onPanesChange={onPanesChange} panes={2} />);
    expect(containerPanes()).toBe("2");

    await user.click(screen.getByRole("button", { name: "3面" }));
    expect(onPanesChange).toHaveBeenCalledWith(3);
    expect(containerPanes()).toBe("2");

    rerender(<FoldoutBrochure onPanesChange={onPanesChange} panes={3} />);
    expect(screen.getByRole("button", { name: "ひらく" })).toBeDisabled();
  });
});

function containerPanes(): string | null {
  return document.querySelector("[data-panes]")?.getAttribute("data-panes") ?? null;
}

/* ============================================================================
 * DrawerStackLayers
 * ========================================================================== */

describe("DrawerStackLayers", () => {
  it("pulls a docked sheet to the front by its 32px tab", async () => {
    const user = userEvent.setup();
    const { container } = render(<DrawerStackLayers />);

    expect(screen.getByText("多層引き出し / 3 シート")).toBeInTheDocument();
    expect(screen.getByText("前面 01 / 背面タブ 32px")).toBeInTheDocument();
    expect(container.querySelectorAll("[data-active='true']")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "02 図面 を引き出す" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "02 図面 を引き出す" }));
    expect(screen.getByText("前面 02 / 背面タブ 32px")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "図面" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "01 表紙 を引き出す" })).toBeInTheDocument();
    expect(screen.getByText("通り芯 A")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "03 仕様 を引き出す" }));
    expect(screen.getByText("シート数")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled activeId", async () => {
    const user = userEvent.setup();
    const onActiveChange = vi.fn();
    const { rerender } = render(
      <DrawerStackLayers activeId="plan" onActiveChange={onActiveChange} />,
    );
    expect(screen.getByText("前面 02 / 背面タブ 32px")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "03 仕様 を引き出す" }));
    expect(onActiveChange).toHaveBeenCalledWith("spec");
    expect(screen.getByText("前面 02 / 背面タブ 32px")).toBeInTheDocument();

    rerender(<DrawerStackLayers activeId="spec" onActiveChange={onActiveChange} />);
    expect(screen.getByText("前面 03 / 背面タブ 32px")).toBeInTheDocument();
  });
});

/* ============================================================================
 * SpotlightCanvas
 * ========================================================================== */

describe("SpotlightCanvas", () => {
  it("focuses a clicked quadrant and resets to the full overview", async () => {
    const user = userEvent.setup();
    const { container } = render(<SpotlightCanvas />);

    expect(screen.getByText("表示: 全体俯瞰（2 × 2 象限）")).toBeInTheDocument();
    const reset = screen.getByRole("button", { name: "全体俯瞰へ戻る" });
    expect(reset).toBeDisabled();
    const quadrant = screen.getByRole("button", { name: "02 吹き抜け（北東）を拡大" });
    expect(quadrant).toHaveAttribute("aria-pressed", "false");

    await user.click(quadrant);
    expect(quadrant).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("表示: 02 吹き抜け（北東）")).toBeInTheDocument();
    expect(reset).toBeEnabled();
    expect(container.querySelector("[data-label]")).toHaveAttribute("data-label", "02 / 吹き抜け");

    await user.click(reset);
    expect(screen.getByText("表示: 全体俯瞰（2 × 2 象限）")).toBeInTheDocument();
    expect(reset).toBeDisabled();

    await expectNoAxeViolations(container);
  });

  it("supports controlled activeId", async () => {
    const user = userEvent.setup();
    const onActiveChange = vi.fn();
    const { rerender } = render(<SpotlightCanvas activeId="se" onActiveChange={onActiveChange} />);
    expect(screen.getByText("表示: 04 テラス（南東）")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "01 エントランス（北西）を拡大" }));
    expect(onActiveChange).toHaveBeenCalledWith("nw");
    expect(screen.getByText("表示: 04 テラス（南東）")).toBeInTheDocument();

    rerender(<SpotlightCanvas activeId={null} onActiveChange={onActiveChange} />);
    expect(screen.getByText("表示: 全体俯瞰（2 × 2 象限）")).toBeInTheDocument();
  });
});

/* ============================================================================
 * SplitTocReader
 * ========================================================================== */

describe("SplitTocReader", () => {
  it("switches TOC mode, jumps chapters and tracks scroll progress", async () => {
    const user = userEvent.setup();
    const { container } = render(<SplitTocReader />);
    const body = container.querySelector("div[data-mode]");

    expect(screen.getByText("読本見本 / 全 3 章")).toBeInTheDocument();
    expect(screen.getByText("読了 0% / 第 1 章")).toBeInTheDocument();
    expect(body).toHaveAttribute("data-mode", "rail");
    expect(screen.getByRole("button", { name: "左レール" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "上部バー" }));
    expect(body).toHaveAttribute("data-mode", "top");
    expect(screen.getByRole("button", { name: "上部バー" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: /空間の階層/u }));
    expect(screen.getByText("読了 0% / 第 2 章")).toBeInTheDocument();
    expect(body).toHaveAttribute("data-mode", "top");

    const reader = screen.getByLabelText("読本の本文");
    const chapters = container.querySelectorAll("section[data-active]");
    Object.defineProperty(reader, "scrollHeight", { configurable: true, value: 1000 });
    Object.defineProperty(reader, "clientHeight", { configurable: true, value: 200 });
    chapters.forEach((chapter, index) => {
      Object.defineProperty(chapter, "offsetTop", { configurable: true, value: index * 300 });
    });

    reader.scrollTop = 400;
    fireEvent.scroll(reader);
    expect(screen.getByText("読了 50% / 第 2 章")).toBeInTheDocument();

    reader.scrollTop = 798;
    fireEvent.scroll(reader);
    expect(screen.getByText("読了 100% / 第 3 章")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled mode and activeIndex", async () => {
    const user = userEvent.setup();
    const onModeChange = vi.fn();
    const onActiveIndexChange = vi.fn();
    const { container, rerender } = render(
      <SplitTocReader
        activeIndex={1}
        mode="rail"
        onActiveIndexChange={onActiveIndexChange}
        onModeChange={onModeChange}
      />,
    );
    const body = container.querySelector("div[data-mode]");
    expect(screen.getByText("読了 0% / 第 2 章")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "上部バー" }));
    expect(onModeChange).toHaveBeenCalledWith("top");
    expect(body).toHaveAttribute("data-mode", "rail");

    await user.click(screen.getByRole("button", { name: /進行と注釈/u }));
    expect(onActiveIndexChange).toHaveBeenCalledWith(2);
    expect(screen.getByText("読了 0% / 第 2 章")).toBeInTheDocument();

    rerender(
      <SplitTocReader
        activeIndex={2}
        mode="top"
        onActiveIndexChange={onActiveIndexChange}
        onModeChange={onModeChange}
      />,
    );
    expect(body).toHaveAttribute("data-mode", "top");
    expect(screen.getByText("読了 0% / 第 3 章")).toBeInTheDocument();
  });
});

/* ============================================================================
 * SpecimenCatalogSheet
 * ========================================================================== */

describe("SpecimenCatalogSheet", () => {
  it("expands a full-width detail band between the two grid rows", async () => {
    const user = userEvent.setup();
    const { container } = render(<SpecimenCatalogSheet />);
    const grid = container.querySelector('[class*="catalogGrid"]') as HTMLElement;
    const card = screen.getByRole("button", { name: /標本 02/u });

    expect(grid.children).toHaveLength(7);
    expect(card).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByLabelText("標本 02 本文 の詳細")).not.toBeInTheDocument();

    await user.click(card);
    expect(card).toHaveAttribute("aria-expanded", "true");
    const detail = screen.getByLabelText("標本 02 本文 の詳細");
    expect(detail).toBeInTheDocument();
    expect(grid.children[3]).toHaveAttribute("data-open", "true");
    expect(grid.children[3]).toContainElement(detail);
    expect(screen.getByText("14px・行送り 24px")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "詳細バンドを閉じる" }));
    expect(card).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByLabelText("標本 02 本文 の詳細")).not.toBeInTheDocument();

    await user.click(card);
    await user.click(card);
    expect(card).toHaveAttribute("aria-expanded", "false");

    await expectNoAxeViolations(container);
  });

  it("supports controlled selectedId", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const { container, rerender } = render(
      <SpecimenCatalogSheet onSelectedChange={onSelectedChange} selectedId="note" />,
    );
    expect(screen.getByLabelText("標本 03 注釈 の詳細")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "詳細バンドを閉じる" }));
    expect(onSelectedChange).toHaveBeenCalledWith(null);
    expect(screen.getByLabelText("標本 03 注釈 の詳細")).toBeInTheDocument();

    rerender(<SpecimenCatalogSheet onSelectedChange={onSelectedChange} selectedId={null} />);
    expect(screen.queryByLabelText("標本 03 注釈 の詳細")).not.toBeInTheDocument();
    expect(container.querySelector("[data-open='true']")).toBeNull();
  });
});

/* ============================================================================
 * StepFlowPipeline
 * ========================================================================== */

describe("StepFlowPipeline", () => {
  it("cascades lock and unlock across downstream stages", async () => {
    const user = userEvent.setup();
    const { container } = render(<StepFlowPipeline />);
    const summary = () => container.querySelector("[aria-live='polite']");

    expect(summary()).toHaveTextContent("全 3 工程が合格");
    expect(summary()).toHaveTextContent("下流へ通過");
    const stage1 = screen.getByLabelText("工程 01 入力");
    const stage2 = screen.getByLabelText("工程 02 検証");
    const stage3 = screen.getByLabelText("工程 03 出力");

    await user.click(within(stage1).getByRole("button", { name: "不合格" }));
    expect(within(stage1).getAllByText("不合格")[0]).toBeInTheDocument();
    expect(stage2).toHaveAttribute("data-state", "locked");
    expect(stage3).toHaveAttribute("data-state", "locked");
    expect(screen.getByLabelText("工程 02 検証（ロック中）")).toBeInTheDocument();
    expect(within(stage2).queryByRole("button")).not.toBeInTheDocument();
    expect(within(stage2).getByText("上流の合格待ち")).toBeInTheDocument();
    expect(summary()).toHaveTextContent("01 入力 で停止中");
    expect(summary()).toHaveTextContent("下流 2 工程ロック");

    await user.click(within(stage1).getByRole("button", { name: "合格" }));
    expect(stage2).toHaveAttribute("data-state", "pass");
    expect(stage3).toHaveAttribute("data-state", "pass");
    expect(summary()).toHaveTextContent("全 3 工程が合格");
    expect(screen.queryByText("上流の合格待ち")).not.toBeInTheDocument();

    await user.click(within(stage2).getByRole("button", { name: "不合格" }));
    expect(stage2).toHaveAttribute("data-state", "fail");
    expect(stage3).toHaveAttribute("data-state", "locked");
    expect(summary()).toHaveTextContent("02 検証 で停止中");
    expect(summary()).toHaveTextContent("下流 1 工程ロック");

    await expectNoAxeViolations(container);
  });

  it("supports controlled statuses", async () => {
    const user = userEvent.setup();
    const onStatusesChange = vi.fn();
    const onStageStatusChange = vi.fn();
    const { rerender } = render(
      <StepFlowPipeline
        onStageStatusChange={onStageStatusChange}
        onStatusesChange={onStatusesChange}
        statuses={["pass", "fail", "pass"]}
      />,
    );
    const stage1 = screen.getByLabelText("工程 01 入力");
    const stage3 = screen.getByLabelText("工程 03 出力（ロック中）");
    expect(stage3).toHaveAttribute("data-state", "locked");

    await user.click(within(stage1).getByRole("button", { name: "不合格" }));
    expect(onStageStatusChange).toHaveBeenCalledWith(0, "fail");
    expect(onStatusesChange).toHaveBeenCalledWith(["fail", "fail", "pass"]);
    expect(stage3).toHaveAttribute("data-state", "locked");

    rerender(
      <StepFlowPipeline
        onStageStatusChange={onStageStatusChange}
        onStatusesChange={onStatusesChange}
        statuses={["fail", "fail", "pass"]}
      />,
    );
    expect(screen.getByLabelText("工程 02 検証（ロック中）")).toBeInTheDocument();
    expect(screen.getByLabelText("工程 03 出力（ロック中）")).toBeInTheDocument();
  });
});

/* ============================================================================
 * PinnedSummaryHeader (zero-jank + hysteresis)
 * ========================================================================== */

function scrollViewport(viewport: HTMLElement, top: number) {
  viewport.scrollTop = top;
  fireEvent.scroll(viewport);
}

describe("PinnedSummaryHeader", () => {
  it("collapses at 96px, expands only at 32px, and never oscillates in between", () => {
    const { container } = render(<PinnedSummaryHeader />);
    const root = container.firstElementChild as HTMLElement;
    const compact = container.querySelector("[data-pinned-compact]") as HTMLElement;
    const tall = container.querySelector("[data-collapsed][class]") as HTMLElement;

    expect(root).toHaveAttribute("data-collapsed", "false");
    expect(compact).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("展開 148px / 2 列")).toBeInTheDocument();

    const viewport = screen.getByLabelText("スクロール見本ビューア");
    // Expanded: stays expanded through the hysteresis band.
    scrollViewport(viewport, 80);
    expect(root).toHaveAttribute("data-collapsed", "false");
    scrollViewport(viewport, 95);
    expect(root).toHaveAttribute("data-collapsed", "false");

    // Collapse threshold reached.
    scrollViewport(viewport, 96);
    expect(root).toHaveAttribute("data-collapsed", "true");
    expect(compact).toHaveAttribute("data-collapsed", "true");
    expect(compact).toHaveAttribute("aria-hidden", "false");
    expect(screen.getByText("縮約 44px / 1 行")).toBeInTheDocument();

    // Collapsed: remains collapsed anywhere above the expand threshold.
    scrollViewport(viewport, 70);
    expect(root).toHaveAttribute("data-collapsed", "true");
    scrollViewport(viewport, 33);
    expect(root).toHaveAttribute("data-collapsed", "true");

    // Expand threshold reached.
    scrollViewport(viewport, 32);
    expect(root).toHaveAttribute("data-collapsed", "false");
    expect(screen.getByText("展開 148px / 2 列")).toBeInTheDocument();

    // Re-rising within the band must not collapse again until 96px.
    scrollViewport(viewport, 60);
    expect(root).toHaveAttribute("data-collapsed", "false");
    scrollViewport(viewport, 95);
    expect(root).toHaveAttribute("data-collapsed", "false");
    scrollViewport(viewport, 96);
    expect(root).toHaveAttribute("data-collapsed", "true");

    // The constant-height slot and header heights are exposed as expected.
    const slot = container.querySelector("[data-pinned-slot]") as HTMLElement;
    expect(slot).toBeInTheDocument();
    expect(tall).toBeInTheDocument();
    expect(PINNED_SUMMARY_COLLAPSE_THRESHOLD).toBe(96);
    expect(PINNED_SUMMARY_EXPAND_THRESHOLD).toBe(32);
  });

  it("supports controlled collapsed state and scroll buttons", async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn();
    const { container, rerender } = render(
      <PinnedSummaryHeader collapsed={false} onCollapsedChange={onCollapsedChange} />,
    );
    const root = container.firstElementChild as HTMLElement;
    const viewport = screen.getByLabelText("スクロール見本ビューア");
    const scrollBy = vi.fn();
    const scrollTo = vi.fn();
    Object.defineProperty(viewport, "scrollBy", { configurable: true, value: scrollBy });
    Object.defineProperty(viewport, "scrollTo", { configurable: true, value: scrollTo });

    await user.click(screen.getByRole("button", { name: "下へ" }));
    expect(scrollBy).toHaveBeenCalledWith({ top: 150, behavior: "smooth" });
    await user.click(screen.getByRole("button", { name: "先頭へ" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });

    scrollViewport(viewport, 96);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(root).toHaveAttribute("data-collapsed", "false");

    rerender(<PinnedSummaryHeader collapsed={true} onCollapsedChange={onCollapsedChange} />);
    expect(root).toHaveAttribute("data-collapsed", "true");
    scrollViewport(viewport, 32);
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
    expect(root).toHaveAttribute("data-collapsed", "true");

    rerender(<PinnedSummaryHeader collapsed={false} onCollapsedChange={onCollapsedChange} />);
    expect(root).toHaveAttribute("data-collapsed", "false");
  });

  it("respects custom hysteresis thresholds and passes axe expanded and collapsed", () => {
    const { container } = render(
      <PinnedSummaryHeader collapseThreshold={60} expandThreshold={10} />,
    );
    const root = container.firstElementChild as HTMLElement;
    const viewport = screen.getByLabelText("スクロール見本ビューア");

    scrollViewport(viewport, 50);
    expect(root).toHaveAttribute("data-collapsed", "false");
    scrollViewport(viewport, 60);
    expect(root).toHaveAttribute("data-collapsed", "true");
    scrollViewport(viewport, 11);
    expect(root).toHaveAttribute("data-collapsed", "true");
    scrollViewport(viewport, 10);
    expect(root).toHaveAttribute("data-collapsed", "false");

    return expectNoAxeViolations(container);
  });
});

/* ============================================================================
 * English defaults & custom data
 * ========================================================================== */

describe("structure-editorial English defaults", () => {
  it("renders English labels through the provider", async () => {
    const { container } = render(
      <I484Provider locale="en" syncDocument={false}>
        <MarginaliaDoc />
        <MultiTierIndex />
        <FoldoutBrochure />
        <DrawerStackLayers />
        <SpotlightCanvas />
        <SplitTocReader />
        <SpecimenCatalogSheet />
        <StepFlowPipeline />
        <PinnedSummaryHeader />
      </I484Provider>,
    );

    expect(screen.getByText("Chapter 2 / Designing margins")).toBeInTheDocument();
    expect(screen.getByText("3-tier index / chapter → section → detail")).toBeInTheDocument();
    expect(screen.getByText("Fold state 1 / 3")).toBeInTheDocument();
    expect(screen.getByText("Layer stack / 3 sheets")).toBeInTheDocument();
    expect(screen.getByText("Overview ↔ detail camera")).toBeInTheDocument();
    expect(screen.getByText("Reader sample / 3 chapters")).toBeInTheDocument();
    expect(screen.getByText("Specimen catalog / 3 cols × 2 rows")).toBeInTheDocument();
    expect(screen.getByText("Stage gates / 3 steps")).toBeInTheDocument();
    expect(screen.getByText("Condensing header / Specimen 04")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Highlight margin note for citation 2" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pull out 02 Plan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Zoom to 02 Atrium void (NE)" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Close detail band" })).not.toBeInTheDocument();
    expect(screen.getByText("Expanded 148px / 2 columns")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("accepts custom data props", () => {
    render(
      <>
        <MarginaliaDoc
          defaultActiveId={7}
          entries={[
            {
              id: 7,
              citation: "a",
              noteTitle: "Custom note",
              noteBody: "Custom body",
              before: "Before ",
              passage: "passage",
              after: " after",
            },
          ]}
        />
        <MultiTierIndex
          chapters={[
            {
              id: "c",
              label: "Custom chapter",
              sections: [{ id: "s", label: "Custom section", details: ["Only detail"] }],
            },
          ]}
        />
        <DrawerStackLayers
          sheets={[
            { id: "one", no: "A", title: "Alpha", kind: "cover", body: "Alpha body" },
            { id: "two", no: "B", title: "Beta", content: <span>Beta custom</span> },
          ]}
        />
        <SpecimenCatalogSheet
          items={[
            {
              id: "x",
              no: "X",
              name: "Custom specimen",
              role: "Role",
              summary: "Summary",
              detail: "Detail",
              glyph: "space",
              specs: [{ label: "K", value: "V" }],
            },
          ]}
        />
        <PinnedSummaryHeader
          specs={[{ label: "Custom", value: "Spec" }]}
          sections={[
            {
              id: "only",
              no: "A",
              title: "Custom section",
              paragraphs: ["Custom paragraph"],
            },
          ]}
        />
      </>,
    );

    expect(screen.getByText("欄外注 1 件 / 本文 1 段")).toBeInTheDocument();
    expect(screen.getByText("Custom chapter")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "A Alpha を引き出す" })).not.toBeInTheDocument();
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.getByText("Custom specimen")).toBeInTheDocument();
    expect(screen.getByText("Custom paragraph")).toBeInTheDocument();
  });
});
