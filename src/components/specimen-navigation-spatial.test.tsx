import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { I484Provider } from "./provider.tsx";
import {
  CornerCoordHud,
  DrawerTrayShelf,
  GrainDock,
  LayerTabStack,
  MiniMapViewport,
  SnapPinRail,
  SpecimenStack,
  StepLadderRail,
} from "./specimen-navigation-spatial.tsx";

afterEach(() => {
  vi.useRealTimers();
});

describe("GrainDock", () => {
  it("selects items with click and reports selection changes", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const { container } = render(<GrainDock onSelectedChange={onSelectedChange} />);

    expect(screen.getByRole("toolbar", { name: "ドック" })).toBeInTheDocument();
    const home = screen.getByRole("button", { name: "ホーム" });
    expect(home).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("01 / 05")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "計測" }));
    expect(onSelectedChange).toHaveBeenCalledWith("ruler");
    expect(screen.getByRole("button", { name: "計測" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("04 / 05")).toBeInTheDocument();
    expect(screen.getByText("計測")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports a controlled selectedId and custom items", async () => {
    const onSelectedChange = vi.fn();
    const { rerender } = render(
      <GrainDock
        items={[
          { id: "a", label: "Alpha" },
          { id: "b", label: "Beta" },
        ]}
        onSelectedChange={onSelectedChange}
        selectedId="a"
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Beta" }));
    expect(onSelectedChange).toHaveBeenCalledWith("b");
    expect(screen.getByRole("button", { name: "Alpha" })).toHaveAttribute("aria-pressed", "true");

    rerender(
      <GrainDock
        items={[
          { id: "a", label: "Alpha" },
          { id: "b", label: "Beta" },
        ]}
        onSelectedChange={onSelectedChange}
        selectedId="b"
      />,
    );
    expect(screen.getByRole("button", { name: "Beta" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("SpecimenStack", () => {
  it("cycles the top card with the next button and drag gestures", () => {
    vi.useFakeTimers();
    const onAdvance = vi.fn();
    const { container } = render(<SpecimenStack onAdvance={onAdvance} />);

    expect(screen.getByRole("region", { name: "標本カード束" })).toBeInTheDocument();
    const readout = () => container.querySelector('[class*="ssReadout"]');
    expect(readout()).toHaveTextContent("01 / 04");
    expect(screen.getByText("花崗岩")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /次へ/u }));
    expect(onAdvance).toHaveBeenCalledWith(expect.objectContaining({ id: "granite" }));
    expect(readout()).toHaveTextContent("02 / 04");
    expect(screen.getByRole("button", { name: /次へ/u })).toBeDisabled();

    fireEvent.animationEnd(container.querySelector('[data-dir="right"]') as Element);
    expect(screen.getByRole("button", { name: /次へ/u })).not.toBeDisabled();

    const topCard = screen.getByRole("button", { name: /SP-02/u });
    fireEvent.pointerDown(topCard, { button: 0, clientX: 100, pointerId: 1, pointerType: "mouse" });
    fireEvent.pointerMove(topCard, { clientX: 190, pointerId: 1 });
    fireEvent.pointerUp(topCard, { clientX: 190, pointerId: 1 });
    expect(onAdvance).toHaveBeenLastCalledWith(expect.objectContaining({ id: "sandstone" }));
    expect(readout()).toHaveTextContent("03 / 04");
    fireEvent.animationEnd(container.querySelector('[data-dir="right"]') as Element);

    fireEvent.keyDown(screen.getByRole("button", { name: /SP-03/u }), { key: "Enter" });
    expect(readout()).toHaveTextContent("04 / 04");
    expect(screen.getByText("石灰岩")).toBeInTheDocument();

    expect(container.querySelectorAll('[data-top="true"]')).toHaveLength(1);
  });

  it("handles an empty specimen list", () => {
    render(<SpecimenStack specimens={[]} />);
    expect(screen.getByText("標本がありません")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /次へ/u })).toBeDisabled();
  });
});

describe("SnapPinRail", () => {
  it("moves the selected grain, toggles pin and reports items", async () => {
    const user = userEvent.setup();
    const onItemsChange = vi.fn();
    const onSelectedChange = vi.fn();
    const { container } = render(
      <SnapPinRail onItemsChange={onItemsChange} onSelectedChange={onSelectedChange} />,
    );

    expect(screen.getByRole("toolbar", { name: "ピン留めツール" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "吸着" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "左へ移動" })).toBeDisabled();
    expect(screen.getByText("ピン", { selector: "span" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "右へ移動" }));
    expect(onItemsChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ id: "grid" }),
      expect.objectContaining({ id: "ruler" }),
      expect.objectContaining({ id: "snap" }),
      expect.objectContaining({ id: "guide" }),
      expect.objectContaining({ id: "zoom" }),
    ]);

    await user.click(screen.getByRole("button", { name: "ピン留め" }));
    expect(onItemsChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ id: "grid", pinned: true }),
      expect.objectContaining({ id: "snap", pinned: true }),
      expect.objectContaining({ id: "ruler", pinned: false }),
      expect.objectContaining({ id: "guide", pinned: false }),
      expect.objectContaining({ id: "zoom", pinned: false }),
    ]);
    expect(screen.getByRole("button", { name: "ピンを外す" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "拡大" }));
    expect(onSelectedChange).toHaveBeenCalledWith("zoom");

    await expectNoAxeViolations(container);
  });

  it("supports a controlled selectedId and custom items", async () => {
    const onSelectedChange = vi.fn();
    const { rerender } = render(
      <SnapPinRail
        items={[
          { id: "a", label: "Alpha", pinned: true },
          { id: "b", label: "Beta" },
        ]}
        onSelectedChange={onSelectedChange}
        selectedId="a"
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Beta" }));
    expect(onSelectedChange).toHaveBeenCalledWith("b");
    expect(screen.getByRole("button", { name: "Alpha" })).toHaveAttribute("aria-pressed", "true");

    rerender(
      <SnapPinRail
        items={[
          { id: "a", label: "Alpha", pinned: true },
          { id: "b", label: "Beta" },
        ]}
        onSelectedChange={onSelectedChange}
        selectedId="b"
      />,
    );
    expect(screen.getByRole("button", { name: "Beta" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("LayerTabStack", () => {
  it("brings the clicked sheet to the front and reports the active id", async () => {
    const user = userEvent.setup();
    const onActiveChange = vi.fn();
    const { container } = render(<LayerTabStack onActiveChange={onActiveChange} />);

    expect(screen.getByRole("region", { name: "フォルダ切替" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /01.*仕様/u })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getAllByText("3項目")).toHaveLength(3);

    await user.click(screen.getByRole("button", { name: /02.*履歴/u }));
    expect(onActiveChange).toHaveBeenCalledWith("history");
    const historyButton = screen.getByRole("button", { name: /02.*履歴/u });
    expect(historyButton).toHaveAttribute("aria-pressed", "true");
    const sheets = container.querySelectorAll("[data-active]");
    expect(
      Array.from(sheets).filter((el) => el.getAttribute("data-active") === "true"),
    ).toHaveLength(1);
    expect(screen.getByText("Rev.03")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports a controlled activeId", async () => {
    const onActiveChange = vi.fn();
    const { rerender } = render(<LayerTabStack activeId="spec" onActiveChange={onActiveChange} />);
    await userEvent.click(screen.getByRole("button", { name: /03.*検査/u }));
    expect(onActiveChange).toHaveBeenCalledWith("inspect");
    expect(screen.getByRole("button", { name: /01.*仕様/u })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    rerender(<LayerTabStack activeId="inspect" onActiveChange={onActiveChange} />);
    expect(screen.getByRole("button", { name: /03.*検査/u })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

describe("MiniMapViewport", () => {
  it("updates the readout with arrow keys and reports position changes", async () => {
    const onPositionChange = vi.fn();
    const { container } = render(<MiniMapViewport onPositionChange={onPositionChange} />);

    const map = screen.getByRole("button", {
      name: "ミニマップ。ドラッグまたは矢印キーで移動",
    });
    expect(screen.getByRole("status", { name: "ビューポート座標" })).toHaveTextContent("X054Y028");

    fireEvent.keyDown(map, { key: "ArrowRight" });
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 0.4, y: 0.28 });
    expect(screen.getByRole("status", { name: "ビューポート座標" })).toHaveTextContent("X064Y028");

    fireEvent.keyDown(map, { key: "ArrowDown" });
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 0.4, y: 0.34 });
    expect(screen.getByRole("status", { name: "ビューポート座標" })).toHaveTextContent("X064Y034");

    await expectNoAxeViolations(container);
  });

  it("supports controlled position and pointer dragging on the map", () => {
    const onPositionChange = vi.fn();
    const { rerender } = render(
      <MiniMapViewport onPositionChange={onPositionChange} position={{ x: 0.5, y: 0.5 }} />,
    );
    const map = screen.getByRole("button", {
      name: "ミニマップ。ドラッグまたは矢印キーで移動",
    });
    fireEvent.keyDown(map, { key: "ArrowLeft" });
    expect(onPositionChange).toHaveBeenCalledWith({ x: 0.44, y: 0.5 });
    expect(screen.getByRole("status", { name: "ビューポート座標" })).toHaveTextContent("X080Y050");

    vi.spyOn(map, "getBoundingClientRect").mockReturnValue({
      bottom: 120,
      height: 120,
      left: 0,
      right: 200,
      toJSON: () => ({}),
      top: 0,
      width: 200,
      x: 0,
      y: 0,
    } as DOMRect);
    fireEvent.pointerDown(map, {
      button: 0,
      clientX: 100,
      clientY: 60,
      pointerId: 1,
      pointerType: "mouse",
    });
    fireEvent.pointerMove(map, { clientX: 60, clientY: 20, pointerId: 1 });
    const lastPosition = onPositionChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(lastPosition.x).toBe(0.75);
    expect(lastPosition.y).toBeCloseTo(0.9166666666666666, 10);
    fireEvent.pointerUp(map, { clientX: 60, clientY: 20, pointerId: 1 });

    rerender(
      <MiniMapViewport onPositionChange={onPositionChange} position={{ x: 0.25, y: 0.75 }} />,
    );
    expect(screen.getByRole("status", { name: "ビューポート座標" })).toHaveTextContent("X040Y075");
  });
});

describe("DrawerTrayShelf", () => {
  it("opens the shelf, selects a tool and snaps shut on Escape", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onToolChange = vi.fn();
    const { container } = render(
      <DrawerTrayShelf onOpenChange={onOpenChange} onToolChange={onToolChange} />,
    );

    const bar = screen.getByRole("button", { name: /工具棚/u });
    expect(bar).toHaveAttribute("aria-expanded", "false");
    const shelf = container.querySelector(`[id="${bar.getAttribute("aria-controls") ?? ""}"]`);
    expect(shelf).toHaveAttribute("aria-hidden", "true");

    await user.click(bar);
    expect(bar).toHaveAttribute("aria-expanded", "true");
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(shelf).not.toHaveAttribute("aria-hidden");

    await user.click(screen.getByRole("button", { name: "ペン" }));
    expect(onToolChange).toHaveBeenCalledWith("pen");
    expect(bar).toHaveTextContent("ペン");

    const pen = screen.getByRole("button", { name: "ペン" });
    pen.focus();
    await user.keyboard("{Escape}");
    expect(bar).toHaveAttribute("aria-expanded", "false");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(bar).toHaveFocus();

    await expectNoAxeViolations(container);
  });

  it("supports controlled open and tool props", async () => {
    const onOpenChange = vi.fn();
    const onToolChange = vi.fn();
    const tools = [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ];
    const { rerender } = render(
      <DrawerTrayShelf
        onOpenChange={onOpenChange}
        onToolChange={onToolChange}
        open={false}
        title="Shelf"
        toolId="a"
        tools={tools}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Shelf/u }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: /Shelf/u })).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    rerender(
      <DrawerTrayShelf
        onOpenChange={onOpenChange}
        onToolChange={onToolChange}
        open
        title="Shelf"
        toolId="a"
        tools={tools}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Beta" }));
    expect(onToolChange).toHaveBeenCalledWith("b");
    expect(screen.getByRole("button", { name: "Alpha" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("CornerCoordHud", () => {
  it("moves with arrow keys and snaps to anchors on pointer input", async () => {
    const onPositionChange = vi.fn();
    const { container } = render(<CornerCoordHud onPositionChange={onPositionChange} />);

    const pad = screen.getByRole("button", {
      name: "座標パッド。ドラッグまたは矢印キーで移動",
    });
    expect(screen.getByRole("status", { name: "座標" })).toHaveTextContent("X120,Y070");
    expect(screen.getByText("追従")).toBeInTheDocument();

    fireEvent.keyDown(pad, { key: "ArrowRight" });
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 0.58, y: 0.5, snap: null });
    expect(screen.getByRole("status", { name: "座標" })).toHaveTextContent("X139,Y070");

    vi.spyOn(pad, "getBoundingClientRect").mockReturnValue({
      bottom: 100,
      height: 100,
      left: 0,
      right: 200,
      toJSON: () => ({}),
      top: 0,
      width: 200,
      x: 0,
      y: 0,
    } as DOMRect);
    fireEvent.pointerDown(pad, { clientX: 44, clientY: 28, pointerId: 1, pointerType: "mouse" });
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 0.22, y: 0.28, snap: "A" });
    expect(screen.getByText("吸着 A")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "座標" })).toHaveTextContent("X053,Y039");

    await expectNoAxeViolations(container);
  });

  it("supports a controlled position", () => {
    const onPositionChange = vi.fn();
    const { rerender } = render(
      <CornerCoordHud
        onPositionChange={onPositionChange}
        position={{ x: 0.5, y: 0.5, snap: null }}
      />,
    );
    const pad = screen.getByRole("button", {
      name: "座標パッド。ドラッグまたは矢印キーで移動",
    });
    fireEvent.keyDown(pad, { key: "ArrowUp" });
    expect(onPositionChange).toHaveBeenCalledWith({ x: 0.5, y: 0.42, snap: null });
    expect(screen.getByRole("status", { name: "座標" })).toHaveTextContent("X120,Y070");

    rerender(
      <CornerCoordHud
        onPositionChange={onPositionChange}
        position={{ x: 0.76, y: 0.24, snap: "B" }}
      />,
    );
    expect(screen.getByText("吸着 B")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "座標" })).toHaveTextContent("X182,Y034");
  });
});

describe("StepLadderRail", () => {
  it("selects a step, updates the detail panel and reports changes", async () => {
    const user = userEvent.setup();
    const onActiveChange = vi.fn();
    const { container } = render(<StepLadderRail onActiveChange={onActiveChange} />);

    expect(screen.getByRole("region", { name: "工程" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /02.*設計/u })).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.getByText("担当 設計")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /04.*検査/u }));
    expect(onActiveChange).toHaveBeenCalledWith("check");
    expect(screen.getByRole("button", { name: /04.*検査/u })).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.getByText("担当 検査")).toBeInTheDocument();
    expect(
      screen.getByText("全数寸法を測定し、合否を検査票へ記録して出荷する。"),
    ).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled activeId and custom steps", async () => {
    const onActiveChange = vi.fn();
    const steps = [
      { id: "one", code: "A", title: "One", detail: "First", owner: "Ops" },
      { id: "two", code: "B", title: "Two", detail: "Second", owner: "QA" },
    ];
    const { rerender } = render(
      <StepLadderRail activeId="one" onActiveChange={onActiveChange} steps={steps} />,
    );
    expect(screen.getByText("担当 Ops")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /B.*Two/u }));
    expect(onActiveChange).toHaveBeenCalledWith("two");
    expect(screen.getByRole("button", { name: /A.*One/u })).toHaveAttribute("aria-current", "step");

    rerender(<StepLadderRail activeId="two" onActiveChange={onActiveChange} steps={steps} />);
    expect(screen.getByRole("button", { name: /B.*Two/u })).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("担当 QA")).toBeInTheDocument();
  });
});

describe("specimen navigation and spatial English defaults", () => {
  it("renders English labels through the provider", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <GrainDock />
        <SpecimenStack />
        <SnapPinRail />
        <LayerTabStack />
        <MiniMapViewport />
        <DrawerTrayShelf />
        <CornerCoordHud />
        <StepLadderRail />
      </I484Provider>,
    );

    expect(screen.getByRole("toolbar", { name: "Dock" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Specimen card stack" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Next/u })).toBeInTheDocument();
    expect(screen.getByRole("toolbar", { name: "Pinned tools" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Folders" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mini map. Drag or use arrow keys to move" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Tool shelf/u })).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Coordinate pad. Drag or use arrow keys to move",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Process steps" })).toBeInTheDocument();
    expect(screen.getByText("Owner: Design")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
