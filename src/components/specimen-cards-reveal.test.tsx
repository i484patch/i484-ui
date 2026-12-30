import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { I484Provider } from "./provider.tsx";
import {
  IndexPullCard,
  RedactedBlockReveal,
  ShutterRevealCard,
  SpecimenFoldCard,
  SplitLensCard,
  TileShuffleGrid,
} from "./specimen-cards-reveal.tsx";
import type { RedactedBlockRevealPart, TileShuffleGridTile } from "./specimen-cards-reveal.tsx";

describe("ShutterRevealCard", () => {
  it("toggles shutters with click, updates the accessible name and calls onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { container } = render(
      <ShutterRevealCard
        code="I484-7K2Q-31"
        foot="開封済み"
        meta="SEALED RECORD"
        onOpenChange={onOpenChange}
      />,
    );

    const shutter = screen.getByRole("button", { name: "シャッターを開いて内容を表示" });
    expect(shutter).toHaveAttribute("aria-expanded", "false");

    await user.click(shutter);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(shutter).toHaveAttribute("aria-expanded", "true");
    expect(shutter).toHaveAccessibleName("シャッターを閉じる");
    expect(screen.getByText("I484-7K2Q-31")).toBeInTheDocument();

    await user.click(shutter);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(shutter).toHaveAccessibleName("シャッターを開いて内容を表示");

    await expectNoAxeViolations(container);
  });

  it("supports a controlled open value and custom door labels", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <ShutterRevealCard doorLabels={["L / 31", "R / 31"]} onOpenChange={onOpenChange} open={false}>
        <span>秘密の内容</span>
      </ShutterRevealCard>,
    );
    const shutter = screen.getByRole("button", { name: "シャッターを開いて内容を表示" });
    await userEvent.click(shutter);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(shutter).toHaveAttribute("aria-expanded", "false");

    rerender(
      <ShutterRevealCard doorLabels={["L / 31", "R / 31"]} onOpenChange={onOpenChange} open>
        <span>秘密の内容</span>
      </ShutterRevealCard>,
    );
    expect(shutter).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("秘密の内容")).toBeInTheDocument();
    expect(screen.getAllByText("L / 31").length).toBeGreaterThan(0);
  });
});

describe("IndexPullCard", () => {
  it("pulls out and pushes back by click while hiding specs when closed", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { container } = render(
      <IndexPullCard
        code="INDEX · 34"
        onOpenChange={onOpenChange}
        specs={[
          { label: "分類", value: "甲殻類" },
          { label: "棚", value: "B-04" },
        ]}
        title="標本索引カード"
      />,
    );

    const grip = screen.getByRole("button", { name: "索引カードを引き抜く" });
    expect(grip).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("甲殻類")).toBeInTheDocument();
    expect(screen.getByText("甲殻類").closest("dl")).toHaveAttribute("aria-hidden", "true");

    await user.click(grip);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(grip).toHaveAttribute("aria-expanded", "true");
    expect(grip).toHaveAccessibleName("索引カードをスリーブに戻す");
    expect(screen.getByText("甲殻類").closest("dl")).not.toHaveAttribute("aria-hidden");

    await user.click(grip);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(grip).toHaveAccessibleName("索引カードを引き抜く");

    await expectNoAxeViolations(container);
  });

  it("opens when dragged upward past the threshold and honors controlled open", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<IndexPullCard onOpenChange={onOpenChange} title="ドラッグ確認" />);

    const grip = screen.getByRole("button", { name: "索引カードを引き抜く" });
    fireEvent.pointerDown(grip, {
      button: 0,
      clientY: 200,
      pointerId: 1,
      pointerType: "mouse",
    });
    fireEvent.pointerMove(grip, { clientY: 140, pointerId: 1 });
    fireEvent.pointerUp(grip, { clientY: 140, pointerId: 1 });
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(grip).toHaveAttribute("aria-expanded", "true");

    rerender(<IndexPullCard open={false} onOpenChange={onOpenChange} title="制御確認" />);
    expect(grip).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(grip);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(grip).toHaveAttribute("aria-expanded", "false");
  });
});

describe("TileShuffleGrid", () => {
  const TILES: readonly TileShuffleGridTile[] = [
    { hint: "MATTE", id: "01", tone: "accent" },
    { hint: "HAIRLINE", id: "02", tone: "surface" },
    { hint: "SOLID", id: "03", tone: "ink" },
    { hint: "GRAIN", id: "04", tone: "mute" },
  ];

  it("swaps adjacent tiles, reverses the order and reports moves", async () => {
    const user = userEvent.setup();
    const onOrderChange = vi.fn();
    const { container } = render(<TileShuffleGrid onOrderChange={onOrderChange} tiles={TILES} />);

    expect(screen.getByRole("group", { name: "タイル配置" })).toBeInTheDocument();
    expect(screen.getByText("01 · 02 · 03 · 04")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "タイル 01 を隣と入れ替える" }));
    expect(onOrderChange).toHaveBeenCalledWith(["02", "01", "03", "04"]);
    expect(screen.getByText("02 · 01 · 03 · 04")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "並べ替え" }));
    expect(onOrderChange).toHaveBeenLastCalledWith(["04", "03", "01", "02"]);
    expect(screen.getByText("04 · 03 · 01 · 02")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports a controlled order", async () => {
    const onOrderChange = vi.fn();
    const { rerender } = render(
      <TileShuffleGrid
        onOrderChange={onOrderChange}
        order={["04", "03", "02", "01"]}
        tiles={TILES}
      />,
    );
    expect(screen.getByText("04 · 03 · 02 · 01")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "タイル 04 を隣と入れ替える" }));
    expect(onOrderChange).toHaveBeenCalledWith(["03", "04", "02", "01"]);
    expect(screen.getByText("04 · 03 · 02 · 01")).toBeInTheDocument();

    rerender(
      <TileShuffleGrid
        onOrderChange={onOrderChange}
        order={["03", "04", "02", "01"]}
        tiles={TILES}
      />,
    );
    expect(screen.getByText("03 · 04 · 02 · 01")).toBeInTheDocument();
  });
});

describe("SpecimenFoldCard", () => {
  it("unfolds the spec sheet and toggles the badge", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { container } = render(
      <SpecimenFoldCard
        folderCode="No.036"
        index="36"
        kicker="SPECIMEN · FOLD CARD"
        onOpenChange={onOpenChange}
        specs={[
          { label: "硬度", value: "4.2" },
          { label: "光沢", value: "0% / MATTE" },
        ]}
        title="2 つ折り標本カード"
      />,
    );

    const summary = screen.getByRole("button", { name: /2 つ折り標本カード/ });
    expect(summary).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("硬度")).toBeInTheDocument();
    expect(screen.getByText("折りたたみ")).toBeInTheDocument();

    await user.click(summary);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(summary).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("展開")).toBeInTheDocument();
    expect(screen.getByText("4.2")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled open state", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <SpecimenFoldCard onOpenChange={onOpenChange} open={false} title="制御カード" />,
    );
    const summary = screen.getByRole("button", { name: /制御カード/ });
    await userEvent.click(summary);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(summary).toHaveAttribute("aria-expanded", "false");

    rerender(<SpecimenFoldCard onOpenChange={onOpenChange} open title="制御カード" />);
    expect(summary).toHaveAttribute("aria-expanded", "true");
    expect(summary).toHaveAccessibleName(/展開/);
  });
});

describe("SplitLensCard", () => {
  const LAYERS = [
    { content: <p>Alpha body</p>, id: "a", label: "ALPHA" },
    { content: <p>Beta body</p>, id: "b", label: "BETA" },
    { content: <p>Gamma body</p>, id: "c", label: "GAMMA" },
  ] as const;

  it("switches layers with tabs and supports roving keyboard navigation", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    const { container } = render(<SplitLensCard layers={LAYERS} onIndexChange={onIndexChange} />);

    expect(screen.getByRole("tablist", { name: "表示レイヤー" })).toBeInTheDocument();
    const tabA = screen.getByRole("tab", { name: "ALPHA" });
    const tabB = screen.getByRole("tab", { name: "BETA" });
    expect(tabA).toHaveAttribute("aria-selected", "true");
    expect(tabB).toHaveAttribute("tabindex", "-1");

    await user.click(tabB);
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(tabB).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveAccessibleName("BETA");
    const layerNodes = container.querySelectorAll("[data-layer]");
    expect(layerNodes[0]).toHaveAttribute("aria-hidden", "true");
    expect(layerNodes[1]).not.toHaveAttribute("aria-hidden");

    tabB.focus();
    fireEvent.keyDown(tabB, { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("tab", { name: "GAMMA" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "GAMMA" })).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(screen.getByRole("tab", { name: "GAMMA" }), { key: "Home" });
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
    expect(tabA).toHaveFocus();

    await expectNoAxeViolations(container);
  });

  it("supports a controlled activeIndex and custom height", () => {
    const onIndexChange = vi.fn();
    const { rerender } = render(
      <SplitLensCard activeIndex={0} height={96} layers={LAYERS} onIndexChange={onIndexChange} />,
    );
    fireEvent.click(screen.getByRole("tab", { name: "BETA" }));
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(screen.getByRole("tab", { name: "ALPHA" })).toHaveAttribute("aria-selected", "true");

    rerender(
      <SplitLensCard activeIndex={1} height={96} layers={LAYERS} onIndexChange={onIndexChange} />,
    );
    expect(screen.getByRole("tab", { name: "BETA" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveStyle({ height: "96px" });
  });
});

describe("RedactedBlockReveal", () => {
  const PARTS: readonly RedactedBlockRevealPart[] = [
    "本標本は",
    { id: "kind", text: "甲殻類" },
    "に属し、",
    { id: "hardness", text: "硬度 4.2" },
    "を持つ。",
  ];

  it("reveals and re-redacts individual segments and all at once", async () => {
    const user = userEvent.setup();
    const onRevealedChange = vi.fn();
    const { container } = render(
      <RedactedBlockReveal
        hint="ヒント"
        kicker="EXCERPT · 40"
        onRevealedChange={onRevealedChange}
        parts={PARTS}
        title="抜粋"
      />,
    );

    expect(screen.getByText("0 / 2 解除")).toBeInTheDocument();
    const kindButton = screen.getByRole("button", {
      name: "黒塗りを解除して 甲殻類 を表示",
    });
    await user.click(kindButton);
    expect(onRevealedChange).toHaveBeenCalledWith(["kind"]);
    expect(screen.getByRole("button", { name: "甲殻類 を黒塗りに戻す" })).toBeInTheDocument();
    expect(screen.getByText("1 / 2 解除")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "一括解除" }));
    expect(onRevealedChange).toHaveBeenLastCalledWith(["kind", "hardness"]);
    expect(screen.getByRole("button", { name: "黒塗りに戻す" })).toBeInTheDocument();
    expect(screen.getByText("2 / 2 解除")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "黒塗りに戻す" }));
    expect(onRevealedChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByText("0 / 2 解除")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports defaultRevealed and a controlled revealed list", async () => {
    const { rerender } = render(<RedactedBlockReveal defaultRevealed={["kind"]} parts={PARTS} />);
    expect(screen.getByText("1 / 2 解除")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "甲殻類 を黒塗りに戻す" })).toBeInTheDocument();

    const onRevealedChange = vi.fn();
    rerender(
      <RedactedBlockReveal onRevealedChange={onRevealedChange} parts={PARTS} revealed={[]} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "黒塗りを解除して 硬度 4.2 を表示" }));
    expect(onRevealedChange).toHaveBeenCalledWith(["hardness"]);
    expect(screen.getByText("0 / 2 解除")).toBeInTheDocument();

    rerender(<RedactedBlockReveal parts={PARTS} revealed={["hardness"]} />);
    expect(screen.getByText("1 / 2 解除")).toBeInTheDocument();
  });
});

describe("specimen cards and reveal English defaults", () => {
  it("renders English labels through the provider", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <ShutterRevealCard code="A" />
        <IndexPullCard title="Card" />
        <TileShuffleGrid tiles={[{ id: "01" }]} />
        <SpecimenFoldCard title="Spec" />
        <SplitLensCard layers={[{ content: <span>Body</span>, id: "a", label: "ALPHA" }]} />
        <RedactedBlockReveal parts={["x ", { id: "a", text: "secret" }]} />
      </I484Provider>,
    );

    expect(
      screen.getByRole("button", { name: "Open shutters to reveal content" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pull out the index card" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Swap tile 01 with neighbor" })).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: "Display layers" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reveal all" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
