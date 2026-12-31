import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { I484Provider } from "./provider.tsx";
import {
  AccordionColumns,
  MasonrySnapBoard,
  ProportionalBarGrid,
  PushingBento,
  RulerSplitWorkbench,
} from "./structure-panes.tsx";

afterEach(() => {
  vi.unstubAllGlobals();
});

function getBentoGrid(container: HTMLElement): HTMLElement {
  const grid = container.querySelector(
    '[data-active="0"], [data-active="1"], [data-active="2"], [data-active="3"], [data-active="none"]',
  );
  if (!(grid instanceof HTMLElement)) {
    throw new Error("bento grid not found");
  }
  return grid;
}

/* ============================================================================
 * PushingBento
 * ========================================================================== */

describe("PushingBento", () => {
  it("pushes the focused pane to 3.2fr and returns to equal 1fr 1fr", async () => {
    const user = userEvent.setup();
    const { container } = render(<PushingBento />);
    const grid = getBentoGrid(container);
    const panes = within(grid).getAllByRole("button");
    const reset = screen.getByRole("button", { name: "等分に戻す" });

    expect(grid).toHaveAttribute("data-active", "0");
    expect(panes).toHaveLength(4);
    expect(panes[0]).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("01 を拡張 · 3.2 : 1")).toBeInTheDocument();
    expect(reset).toBeEnabled();

    await user.click(panes[1] as HTMLElement);
    expect(grid).toHaveAttribute("data-active", "1");
    expect(panes[1]).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("02 を拡張 · 3.2 : 1")).toBeInTheDocument();

    await user.click(panes[1] as HTMLElement);
    expect(grid).toHaveAttribute("data-active", "none");
    expect(panes[1]).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("均等 · 1 : 1")).toBeInTheDocument();
    expect(reset).toBeDisabled();

    await user.click(panes[2] as HTMLElement);
    expect(grid).toHaveAttribute("data-active", "2");
    await user.click(reset);
    expect(grid).toHaveAttribute("data-active", "none");
    expect(reset).toBeDisabled();

    await expectNoAxeViolations(container);
  });

  it("supports controlled activeId and custom panes", async () => {
    const user = userEvent.setup();
    const onActiveChange = vi.fn();
    const { container, rerender } = render(
      <PushingBento activeId="detail" onActiveChange={onActiveChange} />,
    );
    const grid = getBentoGrid(container);
    const panes = within(grid).getAllByRole("button");
    expect(grid).toHaveAttribute("data-active", "3");

    await user.click(panes[0] as HTMLElement);
    expect(onActiveChange).toHaveBeenCalledWith("load");
    expect(grid).toHaveAttribute("data-active", "3");

    rerender(<PushingBento activeId={null} onActiveChange={onActiveChange} />);
    expect(grid).toHaveAttribute("data-active", "none");
    expect(screen.getByText("均等 · 1 : 1")).toBeInTheDocument();
  });

  it("renders custom panes", () => {
    render(
      <PushingBento
        defaultActiveId="a"
        panes={[
          {
            id: "a",
            code: "A1",
            title: "Alpha",
            tag: "TAG",
            summary: "Summary A",
            note: "Note A",
            rows: [["Key", "Value"]],
          },
          { id: "b", code: "B2", title: "Beta", tag: "TAG", summary: "Summary B" },
        ]}
      />,
    );
    const customGrid = document.querySelector(".bento") as HTMLElement;
    expect(within(customGrid).getAllByRole("button")).toHaveLength(2);
    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByText("Note A")).toBeInTheDocument();
  });

  it("renders English labels through the provider", () => {
    render(
      <I484Provider locale="en" syncDocument={false}>
        <PushingBento />
      </I484Provider>,
    );
    expect(screen.getByText("2×2 push bento")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset to equal" })).toBeInTheDocument();
    expect(screen.getByText("Expanded 01 · 3.2 : 1")).toBeInTheDocument();
  });
});

/* ============================================================================
 * RulerSplitWorkbench
 * ========================================================================== */

describe("RulerSplitWorkbench", () => {
  it("switches 1/2/3 column modes and opens panes from the ruled rail", async () => {
    const user = userEvent.setup();
    const { container } = render(<RulerSplitWorkbench />);

    expect(screen.getByRole("region", { name: "一覧ペイン" })).toHaveAttribute(
      "data-collapsed",
      "false",
    );
    expect(screen.getByRole("region", { name: "標本ペイン" })).toHaveAttribute(
      "data-collapsed",
      "false",
    );
    expect(screen.getByRole("region", { name: "仕様ペイン" })).toHaveAttribute(
      "data-collapsed",
      "false",
    );
    expect(screen.getByRole("button", { name: "3 列" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "1 列" }));
    expect(screen.getByRole("region", { name: "標本ペイン" })).toHaveAttribute(
      "data-collapsed",
      "false",
    );
    expect(screen.getByRole("region", { name: "一覧ペイン" })).toHaveAttribute(
      "data-collapsed",
      "true",
    );
    expect(screen.getByRole("region", { name: "仕様ペイン" })).toHaveAttribute(
      "data-collapsed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "一覧列を開く" }));
    expect(screen.getByRole("region", { name: "一覧ペイン" })).toHaveAttribute(
      "data-focused",
      "true",
    );
    expect(screen.getByRole("region", { name: "標本ペイン" })).toHaveAttribute(
      "data-collapsed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "2 列" }));
    expect(screen.getByRole("region", { name: "一覧ペイン" })).toHaveAttribute(
      "data-collapsed",
      "false",
    );
    expect(screen.getByRole("region", { name: "標本ペイン" })).toHaveAttribute(
      "data-collapsed",
      "false",
    );
    expect(screen.getByRole("region", { name: "仕様ペイン" })).toHaveAttribute(
      "data-collapsed",
      "true",
    );

    await expectNoAxeViolations(container);
  });

  it("selects specimens and supports controlled mode/selection props", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const onModeChange = vi.fn();
    const { container, rerender } = render(
      <RulerSplitWorkbench
        mode="1"
        onModeChange={onModeChange}
        onSelectedChange={onSelectedChange}
        selectedId="s01"
      />,
    );

    await user.click(screen.getByRole("button", { name: "3 列" }));
    expect(onModeChange).toHaveBeenCalledWith("3");
    expect(screen.getByRole("button", { name: "1 列" })).toHaveAttribute("aria-pressed", "true");

    rerender(
      <RulerSplitWorkbench
        mode="3"
        onModeChange={onModeChange}
        onSelectedChange={onSelectedChange}
        selectedId="s01"
      />,
    );
    const listButton = screen.getByRole("button", { name: /S-02.*独立柱 105/u });
    await user.click(listButton);
    expect(onSelectedChange).toHaveBeenCalledWith("s02");
    expect(screen.getAllByText("S-02")).toHaveLength(1);

    rerender(
      <RulerSplitWorkbench
        mode="3"
        onModeChange={onModeChange}
        onSelectedChange={onSelectedChange}
        selectedId="s02"
      />,
    );
    expect(screen.getByText("S-02 仕様")).toBeInTheDocument();
    expect(screen.getAllByText("独立柱 105").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole("button", { name: /S-02.*独立柱 105/u })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expectNoAxeViolations(container);
  });

  it("shows the no-data fallback for empty specimens", () => {
    render(<RulerSplitWorkbench specimens={[]} />);
    expect(screen.getByText("データがありません")).toBeInTheDocument();
  });
});

/* ============================================================================
 * ProportionalBarGrid
 * ========================================================================== */

describe("ProportionalBarGrid", () => {
  it("resizes with keyboard, pointer drag, presets and density switching", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProportionalBarGrid />);
    const roof = screen.getByRole("region", { name: "屋根・小屋組" });
    const floor = screen.getByRole("region", { name: "2 階・床組" });
    const base = screen.getByRole("region", { name: "1 階・基礎" });

    expect(screen.getByText("18% / 30% / 52%")).toBeInTheDocument();
    expect(roof).toHaveAttribute("data-density", "compact");
    expect(floor).toHaveAttribute("data-density", "medium");
    expect(base).toHaveAttribute("data-density", "full");
    expect(screen.getByText("密集")).toBeInTheDocument();
    expect(screen.getByText("標準")).toBeInTheDocument();
    expect(screen.getByText("詳細")).toBeInTheDocument();

    const firstSplitter = screen.getByRole("button", {
      name: /屋根・小屋組 と 2 階・床組 の比率を調整/u,
    });
    fireEvent.keyDown(firstSplitter, { key: "ArrowDown" });
    expect(screen.getByText("20% / 28% / 52%")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "初期比率" }));
    expect(screen.getByText("18% / 30% / 52%")).toBeInTheDocument();

    const secondSplitter = screen.getByRole("button", {
      name: /2 階・床組 と 1 階・基礎 の比率を調整/u,
    });
    const grid = container.querySelector(".ratioGrid") as HTMLElement;
    vi.spyOn(grid, "getBoundingClientRect").mockReturnValue({
      height: 360,
      width: 600,
      top: 0,
      left: 0,
      right: 600,
      bottom: 360,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    fireEvent.pointerDown(firstSplitter, { clientY: 100, pointerId: 1 });
    expect(grid).toHaveAttribute("data-dragging", "true");
    fireEvent.pointerMove(firstSplitter, { clientY: 136, pointerId: 1 });
    expect(screen.getByText("28% / 20% / 52%")).toBeInTheDocument();
    fireEvent.pointerUp(firstSplitter, { clientY: 136, pointerId: 1 });
    expect(grid).toHaveAttribute("data-dragging", "false");

    fireEvent.keyDown(secondSplitter, { key: "End" });
    expect(screen.getByText("28% / 60% / 12%")).toBeInTheDocument();
    expect(floor).toHaveAttribute("data-density", "full");
    expect(base).toHaveAttribute("data-density", "compact");
    fireEvent.keyDown(secondSplitter, { key: "Home" });
    expect(screen.getByText("28% / 12% / 60%")).toBeInTheDocument();
    expect(base).toHaveAttribute("data-density", "full");
    expect(floor).toHaveAttribute("data-density", "compact");

    await user.click(screen.getByRole("button", { name: "均等" }));
    expect(screen.getByText("34% / 33% / 33%")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "均等" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "初期比率" }));
    expect(screen.getByText("18% / 30% / 52%")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled ratios", async () => {
    const user = userEvent.setup();
    const onRatiosChange = vi.fn();
    const { rerender } = render(
      <ProportionalBarGrid onRatiosChange={onRatiosChange} ratios={[34, 33, 33]} />,
    );
    expect(screen.getByText("34% / 33% / 33%")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "初期比率" }));
    expect(onRatiosChange).toHaveBeenCalledWith([18, 30, 52]);
    expect(screen.getByText("34% / 33% / 33%")).toBeInTheDocument();

    rerender(<ProportionalBarGrid onRatiosChange={onRatiosChange} ratios={[18, 30, 52]} />);
    expect(screen.getByText("18% / 30% / 52%")).toBeInTheDocument();
  });
});

/* ============================================================================
 * AccordionColumns
 * ========================================================================== */

describe("AccordionColumns", () => {
  it("expands a column while others collapse to vertical rails", async () => {
    const user = userEvent.setup();
    const { container } = render(<AccordionColumns />);

    expect(screen.getByRole("region", { name: "構法" })).toHaveAttribute("data-active", "true");
    expect(screen.getByText("01 / 04 · 構法")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "断熱 を開く" }));
    expect(screen.getByRole("region", { name: "断熱" })).toHaveAttribute("data-active", "true");
    expect(screen.getByRole("region", { name: "構法" })).toHaveAttribute("data-active", "false");
    expect(screen.getByText("03 / 04 · 断熱")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "構法 を開く" })).toBeInTheDocument();
    expect(screen.getByText("他の列を押すと横へ開く")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled activeIndex and reports changes", async () => {
    const user = userEvent.setup();
    const onActiveChange = vi.fn();
    const { container, rerender } = render(
      <AccordionColumns activeIndex={0} onActiveChange={onActiveChange} />,
    );

    await user.click(screen.getByRole("button", { name: "設備 を開く" }));
    expect(onActiveChange).toHaveBeenCalledWith(3, expect.objectContaining({ title: "設備" }));
    expect(screen.getByRole("region", { name: "構法" })).toHaveAttribute("data-active", "true");

    rerender(<AccordionColumns activeIndex={3} onActiveChange={onActiveChange} />);
    expect(screen.getByRole("region", { name: "設備" })).toHaveAttribute("data-active", "true");
    expect(screen.getByText("04 / 04 · 設備")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

/* ============================================================================
 * MasonrySnapBoard
 * ========================================================================== */

describe("MasonrySnapBoard", () => {
  it("toggles cards, expands/collapses all and reports heights", async () => {
    const callbacks: Array<() => void> = [];
    class TrackingResizeObserver {
      private readonly callback: ResizeObserverCallback;

      constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
        callbacks.push(() => this.callback([], this as unknown as ResizeObserver));
      }

      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", TrackingResizeObserver);

    const user = userEvent.setup();
    const { container } = render(<MasonrySnapBoard />);
    const firstCard = screen.getByRole("button", { name: /S-01.*耐力壁 2P/u });
    const secondCard = screen.getByRole("button", { name: /S-02.*独立柱 105/u });
    const toggleAll = screen.getByRole("button", { name: "全開" });

    expect(firstCard).toHaveAttribute("aria-expanded", "true");
    expect(secondCard).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("左列 0px / 右列 0px")).toBeInTheDocument();

    const columns = Array.from(container.querySelectorAll(".masonryCol"));
    expect(columns).toHaveLength(2);
    vi.spyOn(columns[0] as HTMLElement, "getBoundingClientRect").mockReturnValue({
      height: 120,
    } as DOMRect);
    vi.spyOn(columns[1] as HTMLElement, "getBoundingClientRect").mockReturnValue({
      height: 80,
    } as DOMRect);
    act(() => {
      callbacks.forEach((callback) => callback());
    });
    expect(screen.getByText("左列 120px / 右列 80px")).toBeInTheDocument();

    await user.click(secondCard);
    expect(secondCard).toHaveAttribute("aria-expanded", "true");
    await user.click(toggleAll);
    expect(screen.getByRole("button", { name: "全閉" })).toBeInTheDocument();
    expect(firstCard).toHaveAttribute("aria-expanded", "true");
    expect(secondCard).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "全閉" }));
    expect(firstCard).toHaveAttribute("aria-expanded", "false");
    expect(secondCard).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "全開" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("supports controlled expandedIds", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    const { rerender } = render(
      <MasonrySnapBoard expandedIds={["s01"]} onExpandedChange={onExpandedChange} />,
    );
    const secondCard = screen.getByRole("button", { name: /S-02.*独立柱 105/u });
    await user.click(secondCard);
    expect(onExpandedChange).toHaveBeenCalledWith(["s01", "s02"]);
    expect(secondCard).toHaveAttribute("aria-expanded", "false");

    rerender(<MasonrySnapBoard expandedIds={["s01", "s02"]} onExpandedChange={onExpandedChange} />);
    expect(secondCard).toHaveAttribute("aria-expanded", "true");
  });
});
