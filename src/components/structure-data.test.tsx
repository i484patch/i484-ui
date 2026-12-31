import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { I484Provider } from "./provider.tsx";
import {
  BranchTreeCanvas,
  ComparisonLedger,
  DiffMirrorPane,
  FilterPivotTable,
  KanbanSwimlane,
  MasterDetailRail,
  TimelineLaneGrid,
} from "./structure-data.tsx";

/* ============================================================================
 * BranchTreeCanvas
 * ========================================================================== */

describe("BranchTreeCanvas", () => {
  it("renders the orthogonal tree, toggles branches and updates breadcrumbs", async () => {
    const user = userEvent.setup();
    const { container } = render(<BranchTreeCanvas />);
    const nav = screen.getByRole("navigation", { name: "現在の経路" });

    expect(screen.getByText("深さ L3 ・ 節点をクリック")).toBeInTheDocument();
    expect(container.querySelector('[aria-current="true"]')).toHaveTextContent(/木梁/u);
    expect(within(nav).getByRole("button", { name: "木梁" })).toBeInTheDocument();

    const columnNode = screen.getByRole("button", { name: /L2-A2.*柱/u });
    expect(columnNode).toHaveAttribute("aria-expanded", "false");
    await user.click(columnNode);
    expect(columnNode).toHaveAttribute("aria-expanded", "true");
    expect(columnNode).toHaveAttribute("aria-current", "true");
    expect(within(nav).getByRole("button", { name: "柱" })).toBeInTheDocument();
    expect(screen.getByText("深さ L2 ・ 節点をクリック")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /L3-A1b/u }));
    expect(container.querySelector('[aria-current="true"]')).toHaveTextContent(/鋼梁/u);
    expect(screen.getByText("深さ L3 ・ 節点をクリック")).toBeInTheDocument();

    await user.click(within(nav).getByRole("button", { name: "全体構造" }));
    expect(container.querySelector('[aria-current="true"]')).toHaveTextContent(/全体構造/u);
    expect(screen.getByText("深さ L0 ・ 節点をクリック")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled active/collapsed state with a custom tree", async () => {
    const user = userEvent.setup();
    const onActiveChange = vi.fn();
    const onCollapsedChange = vi.fn();
    const tree = {
      id: "a",
      label: "Root A",
      code: "R",
      children: [{ id: "b", label: "Child B", code: "C" }],
    };
    const { container } = render(
      <BranchTreeCanvas
        activeId="b"
        defaultCollapsedIds={["a"]}
        onActiveChange={onActiveChange}
        onCollapsedChange={onCollapsedChange}
        tree={tree}
      />,
    );

    const root = screen.getByRole("button", { name: /R.*Root A/u });
    expect(root).toHaveAttribute("aria-expanded", "false");
    await user.click(root);
    expect(onActiveChange).toHaveBeenCalledWith("a");
    expect(onCollapsedChange).toHaveBeenCalledWith([]);
    expect(screen.getByRole("button", { name: /R.*Root A/u })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    await user.click(screen.getByRole("button", { name: /C.*Child B/u }));
    expect(onActiveChange).toHaveBeenLastCalledWith("b");
    await expectNoAxeViolations(container);
  });
});

/* ============================================================================
 * TimelineLaneGrid
 * ========================================================================== */

describe("TimelineLaneGrid", () => {
  it("synchronizes tick cursor, block selection and lane readouts", async () => {
    const user = userEvent.setup();
    const { container } = render(<TimelineLaneGrid />);

    expect(screen.getByRole("button", { name: "T3 にカーソルを合わせる" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("3 / 3 レーン稼働")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "T1 にカーソルを合わせる" }));
    expect(screen.getByText("2 / 3 レーン稼働")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "T1 にカーソルを合わせる" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const block = screen.getByRole("button", { name: /設備 配管ルート/u });
    await user.click(block);
    expect(block).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("2 / 3 レーン稼働 ・ 選択 M-01")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "T2 にカーソルを合わせる" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await expectNoAxeViolations(container);
  });

  it("supports controlled cursor and selected block", async () => {
    const user = userEvent.setup();
    const onCursorChange = vi.fn();
    const onSelectedBlockChange = vi.fn();
    const { rerender } = render(
      <TimelineLaneGrid
        cursor={1}
        onCursorChange={onCursorChange}
        onSelectedBlockChange={onSelectedBlockChange}
        selectedBlockId={null}
      />,
    );

    await user.click(screen.getByRole("button", { name: "T5 にカーソルを合わせる" }));
    expect(onCursorChange).toHaveBeenCalledWith(5);
    expect(onSelectedBlockChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole("button", { name: "T1 にカーソルを合わせる" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: /設備 空調ダクト/u }));
    expect(onCursorChange).toHaveBeenLastCalledWith(4);
    expect(onSelectedBlockChange).toHaveBeenLastCalledWith("b5");

    rerender(
      <TimelineLaneGrid
        cursor={4}
        onCursorChange={onCursorChange}
        onSelectedBlockChange={onSelectedBlockChange}
        selectedBlockId="b5"
      />,
    );
    expect(screen.getByText("3 / 3 レーン稼働 ・ 選択 M-02")).toBeInTheDocument();
  });
});

/* ============================================================================
 * DiffMirrorPane
 * ========================================================================== */

describe("DiffMirrorPane", () => {
  it("mirrors before/after rows with gutter badges and detail readout", async () => {
    const user = userEvent.setup();
    const { container } = render(<DiffMirrorPane />);

    expect(screen.getByText("ADD 2")).toBeInTheDocument();
    expect(screen.getByText("DEL 1")).toBeInTheDocument();
    expect(screen.getByText("MOD 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "行 01 の改修前を選択" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "行 04 DEL を選択" }));
    expect(screen.getByRole("button", { name: "行 04 DEL を選択" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("行 04")).toBeInTheDocument();
    expect(screen.getAllByText("ぼかし影 6px")).toHaveLength(2);
    expect(screen.getByText("なし")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled selection", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const { rerender } = render(
      <DiffMirrorPane onSelectedChange={onSelectedChange} selectedId="d6" />,
    );
    expect(screen.getByRole("button", { name: "行 06 の改修前を選択" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "行 02 MOD を選択" }));
    expect(onSelectedChange).toHaveBeenCalledWith("d2");
    expect(screen.getByRole("button", { name: "行 06 の改修前を選択" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    rerender(<DiffMirrorPane onSelectedChange={onSelectedChange} selectedId="d2" />);
    expect(screen.getByText("行 02")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "行 02 の改修後を選択" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

/* ============================================================================
 * FilterPivotTable
 * ========================================================================== */

describe("FilterPivotTable", () => {
  it("transposes rows and columns while preserving selection and totals", async () => {
    const user = userEvent.setup();
    const { container } = render(<FilterPivotTable />);
    const transpose = screen.getByRole("button", { name: "行↔列 転置" });

    expect(screen.getByText("行: 素材 / 列: 評価軸")).toBeInTheDocument();
    expect(transpose).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "磁器 硬度: 8" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getAllByText("124")).toHaveLength(2);

    await user.click(transpose);
    expect(screen.getByText("行: 評価軸 / 列: 素材")).toBeInTheDocument();
    expect(transpose).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "磁器 硬度: 8" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getAllByText("124")).toHaveLength(2);
    expect(screen.getAllByText("22").length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole("button", { name: "和紙 耐候: 5" }));
    expect(screen.getByRole("button", { name: "和紙 耐候: 5" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(container.querySelector(".pvReadoutScore")).toHaveTextContent("5");

    await user.click(transpose);
    expect(screen.getByText("行: 素材 / 列: 評価軸")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "和紙 耐候: 5" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(container.querySelector(".pvReadoutScore")).toHaveTextContent("5");

    await expectNoAxeViolations(container);
  });

  it("supports controlled transposed and selection props", async () => {
    const user = userEvent.setup();
    const onTransposedChange = vi.fn();
    const onSelectionChange = vi.fn();
    const { container, rerender } = render(
      <FilterPivotTable
        onSelectionChange={onSelectionChange}
        onTransposedChange={onTransposedChange}
        selection={{ specimenId: "brass", metricIndex: 1 }}
        transposed
      />,
    );

    expect(screen.getByText("行: 評価軸 / 列: 素材")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "真鍮 光沢: 9" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "行↔列 転置" }));
    expect(onTransposedChange).toHaveBeenCalledWith(false);
    expect(screen.getByText("行: 評価軸 / 列: 素材")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "磁器 硬度: 8" }));
    expect(onSelectionChange).toHaveBeenCalledWith({
      specimenId: "porcelain",
      metricIndex: 0,
    });
    expect(screen.getByRole("button", { name: "真鍮 光沢: 9" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    rerender(
      <FilterPivotTable
        onSelectionChange={onSelectionChange}
        onTransposedChange={onTransposedChange}
        selection={{ specimenId: "porcelain", metricIndex: 0 }}
        transposed={false}
      />,
    );
    expect(screen.getByText("行: 素材 / 列: 評価軸")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "磁器 硬度: 8" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expectNoAxeViolations(container);
  });
});

/* ============================================================================
 * KanbanSwimlane
 * ========================================================================== */

describe("KanbanSwimlane", () => {
  it("moves cards across statuses and keeps live counts", async () => {
    const user = userEvent.setup();
    const { container } = render(<KanbanSwimlane />);
    const counts = () =>
      Array.from(container.querySelectorAll(".kbCount")).map((node) => node.textContent);

    expect(screen.getByText("全 6 枚 ・ 3 列 × 2 レーン")).toBeInTheDocument();
    expect(counts()).toEqual(["3", "2", "1"]);
    expect(
      screen.getByRole("article", { name: "柱グリッド整理（構造 ・ 未着手）" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "柱グリッド整理 を 進行中 へ進める" }));
    expect(counts()).toEqual(["2", "3", "1"]);
    expect(
      screen.getByRole("article", { name: "柱グリッド整理（構造 ・ 進行中）" }),
    ).toBeInTheDocument();
    expect(screen.getByText("柱グリッド整理 → 進行中 ・ 構造")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "柱グリッド整理 を 完了 へ進める" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "耐力壁の配置 を未着手へ戻す" }));
    expect(counts()).toEqual(["3", "3", "0"]);
    expect(
      screen.getByRole("article", { name: "耐力壁の配置（構造 ・ 未着手）" }),
    ).toBeInTheDocument();
    expect(screen.getByText("耐力壁の配置 → 未着手 ・ 構造")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled cards and advance callback", async () => {
    const user = userEvent.setup();
    const onAdvance = vi.fn();
    const onCardsChange = vi.fn();
    const cards = [{ id: "x1", code: "X-01", title: "Card X", note: "Note", lane: 0, status: 0 }];
    const { rerender } = render(
      <KanbanSwimlane cards={cards} onAdvance={onAdvance} onCardsChange={onCardsChange} />,
    );

    await user.click(screen.getByRole("button", { name: "Card X を 進行中 へ進める" }));
    expect(onAdvance).toHaveBeenCalledWith(expect.objectContaining({ id: "x1" }), 1);
    expect(onCardsChange).toHaveBeenCalledWith([expect.objectContaining({ id: "x1", status: 1 })]);
    expect(screen.getByRole("article", { name: "Card X（構造 ・ 未着手）" })).toBeInTheDocument();

    rerender(
      <KanbanSwimlane
        cards={[{ id: "x1", code: "X-01", title: "Card X", note: "Note", lane: 0, status: 1 }]}
        onAdvance={onAdvance}
        onCardsChange={onCardsChange}
      />,
    );
    expect(screen.getByRole("article", { name: "Card X（構造 ・ 進行中）" })).toBeInTheDocument();
  });
});

/* ============================================================================
 * MasterDetailRail
 * ========================================================================== */

describe("MasterDetailRail", () => {
  it("condenses the list and docks the detail rail on row selection", async () => {
    const user = userEvent.setup();
    const { container } = render(<MasterDetailRail />);
    const aside = container.querySelector("aside") as HTMLElement;

    expect(screen.getByText("行を選択して詳細をドッキング")).toBeInTheDocument();
    expect(aside).toHaveAttribute("aria-label", "素材の詳細");
    expect(aside).toHaveAttribute("aria-hidden", "true");

    const row = screen.getByRole("button", { name: /真鍮プレート/u });
    await user.click(row);
    expect(row).toHaveAttribute("aria-pressed", "true");
    expect(aside).toHaveAttribute("aria-hidden", "false");
    expect(screen.getByText("詳細表示 ・ 索引を 1 行へ圧縮")).toBeInTheDocument();
    expect(screen.getByText("120 × 240 mm")).toBeInTheDocument();
    expect(container.querySelector(".mdListCondensed")).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "詳細を閉じる" }));
    expect(aside).toHaveAttribute("aria-hidden", "true");
    expect(row).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("行を選択して詳細をドッキング")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled selection", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const { container, rerender } = render(
      <MasterDetailRail onSelectedChange={onSelectedChange} selectedId={null} />,
    );
    const aside = container.querySelector("aside") as HTMLElement;

    await user.click(screen.getByRole("button", { name: /白磁タイル/u }));
    expect(onSelectedChange).toHaveBeenCalledWith("m1");
    expect(aside).toHaveAttribute("aria-hidden", "true");

    rerender(<MasterDetailRail onSelectedChange={onSelectedChange} selectedId="m1" />);
    expect(aside).toHaveAttribute("aria-hidden", "false");
    expect(screen.getByRole("complementary", { name: "素材の詳細" })).toBe(aside);
    expect(screen.getByText("100 × 100 mm")).toBeInTheDocument();
  });
});

/* ============================================================================
 * ComparisonLedger
 * ========================================================================== */

describe("ComparisonLedger", () => {
  it("filters, pins, swaps columns and isolates diff rows", async () => {
    const user = userEvent.setup();
    const { container } = render(<ComparisonLedger />);
    const names = () =>
      Array.from(container.querySelectorAll(".ledSpecName")).map((node) => node.textContent);

    expect(screen.getByText("表示 3 列")).toBeInTheDocument();
    expect(screen.getByText("固定 0 列")).toBeInTheDocument();
    expect(screen.getByText("差分 7 / 7 行")).toBeInTheDocument();
    expect(names()).toEqual(["白磁", "真鍮", "杉"]);

    await user.click(screen.getByRole("button", { name: "白磁 の列を次の列と入れ替え" }));
    expect(names()).toEqual(["真鍮", "白磁", "杉"]);

    await user.click(screen.getByRole("button", { name: "杉 をフィルター表示" }));
    expect(screen.getByText("表示 2 列")).toBeInTheDocument();
    expect(screen.getByText("差分 6 / 7 行")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "差分のみ表示" }));
    expect(screen.queryByText("重量")).not.toBeInTheDocument();
    expect(screen.getByText("表面仕上")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "差分のみ表示" }));
    await user.click(screen.getByRole("button", { name: "杉 をフィルター表示" }));
    expect(screen.getByText("表示 3 列")).toBeInTheDocument();

    const pin = screen.getByRole("button", { name: "真鍮 の列を固定" });
    await user.click(pin);
    expect(pin).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("固定 1 列")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "真鍮 をフィルター表示" }));
    expect(screen.getByText("表示 3 列")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "白磁 をフィルター表示" }));
    expect(screen.getByText("表示 2 列")).toBeInTheDocument();
    expect(names()).toEqual(["真鍮", "杉"]);

    await expectNoAxeViolations(container);
  });

  it("supports controlled state and empty fallback", async () => {
    const user = userEvent.setup();
    const onFilterIdsChange = vi.fn();
    const onOrderChange = vi.fn();
    const { container, rerender } = render(
      <ComparisonLedger
        filterIds={["porcelain", "brass"]}
        onFilterIdsChange={onFilterIdsChange}
        onOrderChange={onOrderChange}
      />,
    );

    expect(screen.getByText("表示 2 列")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "杉 をフィルター表示" }));
    expect(onFilterIdsChange).toHaveBeenCalledWith(["porcelain", "brass", "cedar"]);
    expect(screen.getByText("表示 2 列")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "白磁 の列を次の列と入れ替え" }));
    expect(onOrderChange).toHaveBeenCalledWith(["brass", "porcelain", "cedar"]);

    rerender(
      <ComparisonLedger
        filterIds={[]}
        onFilterIdsChange={onFilterIdsChange}
        onOrderChange={onOrderChange}
        pinnedIds={[]}
      />,
    );
    expect(
      screen.getByText("表示する列がありません。フィルターまたは固定を解除してください。"),
    ).toBeInTheDocument();
    expect(screen.getByText("表示 0 列")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

/* ============================================================================
 * English defaults
 * ========================================================================== */

describe("structure-data English defaults", () => {
  it("renders English labels and aria names through the provider", () => {
    render(
      <I484Provider locale="en" syncDocument={false}>
        <FilterPivotTable />
        <ComparisonLedger />
      </I484Provider>,
    );
    expect(screen.getByRole("button", { name: "Transpose rows↔cols" })).toBeInTheDocument();
    expect(screen.getByText("Rows: materials / Cols: metrics")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Differences only" })).toBeInTheDocument();
    expect(screen.getByText("3 visible")).toBeInTheDocument();
    expect(screen.getByText("7 / 7 diff rows")).toBeInTheDocument();
  });
});
