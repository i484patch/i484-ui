import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import {
  ChangelogEntry,
  KpiStrip,
  LayerList,
  MarqueeRibbon,
  PricingLedger,
  PropertyInspector,
  QuoteSpecimen,
  SurveyBarList,
} from "./portfolio-publishing.tsx";
import { I484Provider } from "./provider.tsx";

afterEach(() => {
  vi.useRealTimers();
});

describe("MarqueeRibbon", () => {
  it("pauses and plays, switches direction/speed, and renders grain dots", async () => {
    const user = userEvent.setup();
    const { container } = render(<MarqueeRibbon items={["Alpha", "Beta", "Gamma"]} />);

    expect(screen.getAllByText("Alpha")).toHaveLength(2);
    expect(container.querySelectorAll('[class*="marqueeDot"]')).toHaveLength(6);
    expect(screen.getByText("再生中")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "ティッカーを一時停止" }));
    expect(screen.getByText("手動停止中")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "ティッカーを再生" }));
    const viewport = container.querySelector('[class*="marqueeViewport"]');
    fireEvent.pointerLeave(viewport!, { pointerType: "mouse" });
    expect(screen.getByText("再生中")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "右" }));
    expect(screen.getByRole("button", { name: "右" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "速" }));
    expect(screen.getByText(/方向 右 \/ 速度 速（104px\/s）/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("shows a static fallback when reduced motion is enabled", async () => {
    const { container } = render(
      <I484Provider reducedMotion>
        <MarqueeRibbon items={["Alpha", "Beta"]} />
      </I484Provider>,
    );
    expect(screen.getByRole("list", { name: "技術スタック一覧" })).toBeInTheDocument();
    expect(screen.getByText("低モーション: 静止表示")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "左" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "速" })).toBeDisabled();
    await expectNoAxeViolations(container);
  });
});

describe("ChangelogEntry", () => {
  it("filters by type and expands/collapses details", async () => {
    const user = userEvent.setup();
    const { container } = render(<ChangelogEntry />);
    expect(screen.getByText("6 / 6 件")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^展示/ }));
    expect(screen.getByText("2 / 6 件")).toBeInTheDocument();
    expect(screen.getByText("企画展「余白の採集」に出展")).toBeInTheDocument();
    expect(screen.queryByText("ポートフォリオ基盤 v2.0 を公開")).not.toBeInTheDocument();

    const header = screen.getByRole("button", { name: /企画展「余白の採集」に出展/ });
    expect(header).toHaveAttribute("aria-expanded", "false");
    await user.click(header);
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/来場者 64 名への短い聞き取り/)).toBeInTheDocument();
    await user.click(header);
    expect(header).toHaveAttribute("aria-expanded", "false");
    await expectNoAxeViolations(container);
  });

  it("supports custom entries and an empty state", async () => {
    const entries = [
      {
        id: "custom",
        date: "2026.01",
        version: "v0.1",
        type: "paper" as const,
        title: "Custom paper entry",
        summary: "Custom summary",
        body: "Custom body",
        highlights: ["Highlight"],
        meta: [{ label: "Role", value: "Author" }],
      },
    ];
    const { container, rerender } = render(
      <ChangelogEntry defaultFilter="paper" entries={entries} />,
    );
    expect(screen.getByText("Custom paper entry")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Custom paper entry/ }));
    expect(screen.getByText("Custom body")).toBeInTheDocument();
    expect(screen.getByText("Highlight")).toBeInTheDocument();

    rerender(<ChangelogEntry entries={entries} />);
    await userEvent.click(screen.getByRole("button", { name: /^リリース/ }));
    expect(screen.getByText("該当するログはありません。")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("PricingLedger", () => {
  it("switches billing period, highlights diffs and selects a plan", async () => {
    const user = userEvent.setup();
    const { container } = render(<PricingLedger />);
    expect(screen.getByText("¥1,980")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /年額/ }));
    expect(screen.getByText("¥1,650")).toBeInTheDocument();
    expect(screen.getByText("年額 ¥19,800 請求")).toBeInTheDocument();

    const diff = screen.getByRole("button", { name: "差分ハイライト" });
    expect(diff).toHaveAttribute("aria-pressed", "false");
    await user.click(diff);
    expect(diff).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Studio を選択" }));
    expect(screen.getByText(/Studio を選択: 年額 ¥19,800/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "選択中" })).toHaveAttribute("aria-pressed", "true");
    await expectNoAxeViolations(container);
  });

  it("supports custom plans and features", async () => {
    const plans = [
      {
        id: "personal" as const,
        name: "Solo",
        tagline: "One seat",
        monthly: 0,
        yearly: 0,
        cta: "Start",
        featured: false,
      },
    ];
    const features = [
      {
        id: "projects",
        label: "Projects",
        values: { personal: "3", studio: "5", enterprise: "10" },
      },
    ];
    const { container } = render(<PricingLedger plans={plans} features={features} />);
    expect(screen.getByText("Solo")).toBeInTheDocument();
    expect(screen.getByText("Projects")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("SurveyBarList", () => {
  it("filters the breakdown on option click and resets to overall", async () => {
    const user = userEvent.setup();
    const { container } = render(<SurveyBarList />);
    expect(screen.getByText("回答者属性の内訳（全体）")).toBeInTheDocument();
    expect(screen.getByText("有効回答 128 件 / 単一選択")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /一貫したトークン設計/ }));
    expect(screen.getByText("「一貫したトークン設計」の内訳")).toBeInTheDocument();
    expect(screen.getByText("46 件を選択中 / 全 128 件")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "全体表示に戻す" }));
    expect(screen.getByText("回答者属性の内訳（全体）")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("supports custom options, question and total", async () => {
    const { container } = render(
      <SurveyBarList
        breakdown={[{ label: "Team A", count: 3 }]}
        options={[
          { id: "a", label: "Alpha", count: 4, segments: [{ label: "Team A", count: 4 }] },
          { id: "b", label: "Beta", count: 2, segments: [{ label: "Team A", count: 2 }] },
        ]}
        question="Custom question?"
        total={10}
      />,
    );
    expect(screen.getByText("Custom question?")).toBeInTheDocument();
    expect(screen.getByText("有効回答 10 件 / 単一選択")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Beta/ }));
    expect(screen.getByText("「Beta」の内訳")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("QuoteSpecimen", () => {
  it("cycles quotes with indices and arrow buttons, with corner brackets and icon cell", async () => {
    const user = userEvent.setup();
    const { container } = render(<QuoteSpecimen />);
    expect(
      screen.getByText(/良いインターフェースは、使う人の判断を増やさない/),
    ).toBeInTheDocument();
    expect(container.querySelector('[class*="quoteCornerStart"]')).not.toBeNull();
    expect(container.querySelector('[class*="quoteCornerEnd"]')).not.toBeNull();
    expect(container.querySelector('[class*="quoteMark"]')).not.toBeNull();
    expect(screen.getByText("01 / 03")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "次の引用を表示" }));
    expect(screen.getByText(/素材の手触りを残したまま/)).toBeInTheDocument();
    expect(screen.getByText("02 / 03")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "前の引用を表示" }));
    expect(screen.getByText("01 / 03")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "3 件目: 藤井 直人 の引用を表示" }));
    expect(screen.getByText(/数字は結論ではなく/)).toBeInTheDocument();
    expect(screen.getByText("出典: INTERVIEW ARCHIVE / 2026-W27")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("supports custom quotes", async () => {
    const { container } = render(
      <QuoteSpecimen
        quotes={[
          {
            id: "x",
            text: "Custom quote",
            name: "A",
            role: "Role",
            age: "20",
            city: "City",
            date: "2026.01.01",
            source: "SOURCE",
          },
        ]}
      />,
    );
    expect(screen.getByText("Custom quote")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("KpiStrip", () => {
  it("switches periods and inspects a selected KPI cell", async () => {
    const user = userEvent.setup();
    const { container } = render(<KpiStrip />);
    expect(screen.getByText("12,860")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "7日" }));
    expect(screen.getByText("3,240")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /セッション 3,240/ }));
    expect(screen.getByText(/期間内に開始された訪問セッションの合計/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "選択を解除" }));
    expect(
      screen.getByText(/各セルを押すと、指標の定義と期間別の値を確認できます/),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("supports custom KPI items and default period", async () => {
    const { container } = render(
      <KpiStrip
        defaultPeriod="7d"
        items={[
          {
            id: "x",
            label: "Signups",
            code: "SIGNUPS",
            unit: "",
            definition: "New signups.",
            periods: {
              "7d": { value: "10", delta: "+1", direction: "up", good: true, compare: "vs prev" },
              "30d": { value: "20", delta: "+2", direction: "up", good: true, compare: "vs prev" },
              all: { value: "30", delta: "+3", direction: "up", good: true, compare: "vs prev" },
            },
          },
        ]}
      />,
    );
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("Signups")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("PropertyInspector", () => {
  it("scrubs dimensions with keyboard, edits values, toggles shadow and accent, resets", async () => {
    const user = userEvent.setup();
    const { container } = render(<PropertyInspector />);
    expect(screen.getByText("128 × 96 / R 8 / 影あり")).toBeInTheDocument();

    const widthHandle = screen.getByRole("button", {
      name: "幅（W）をドラッグまたは矢印キーで調整",
    });
    fireEvent.keyDown(widthHandle, { key: "ArrowRight" });
    expect(screen.getByText("129 × 96 / R 8 / 影あり")).toBeInTheDocument();

    const widthInput = screen.getByLabelText("幅の数値");
    fireEvent.change(widthInput, { target: { value: "200" } });
    expect(screen.getByText("200 × 96 / R 8 / 影あり")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "あり" }));
    expect(screen.getByText("200 × 96 / R 8 / 影なし")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "なし" })).toHaveAttribute("aria-pressed", "false");

    await user.click(screen.getByRole("button", { name: "朱" }));
    expect(screen.getByText("--i484-pigment-shu")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "初期値に戻す" }));
    expect(screen.getByText("128 × 96 / R 8 / 影あり")).toBeInTheDocument();
    expect(screen.getByText("--i484-ink")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("supports defaultValue overrides", async () => {
    const { container } = render(
      <PropertyInspector
        defaultValue={{ accent: "ai", height: 120, radius: 4, shadow: false, width: 160 }}
      />,
    );
    expect(screen.getByText("160 × 120 / R 4 / 影なし")).toBeInTheDocument();
    expect(screen.getByText("--i484-pigment-ai")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("LayerList", () => {
  it("toggles visibility and lock, reorders layers and selects a layer", async () => {
    const user = userEvent.setup();
    const { container } = render(<LayerList />);
    expect(screen.getByText("表示 5 / 5")).toBeInTheDocument();
    expect(screen.getByText("選択: 見出しテキスト")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "アクセント面 を非表示にする" }));
    expect(screen.getByText("表示 4 / 5")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "アクセント面 を表示する" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "アクセント面 をロックする" }));
    expect(
      screen.getByRole("button", { name: "アクセント面 のロックを解除する" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "カード本体 を選択" }));
    expect(screen.getByText(/選択: カード本体/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "見出しテキスト を下へ移動" }));
    const firstRow = container.querySelector("li");
    expect(firstRow?.textContent).toContain("アクセント面");

    await expectNoAxeViolations(container);
  });

  it("supports custom layers", async () => {
    const { container } = render(
      <LayerList
        layers={[
          { id: "bg", name: "Background", kind: "frame", kindLabel: "FRAME" },
          { id: "title", name: "Title", kind: "text", kindLabel: "TEXT" },
        ]}
      />,
    );
    expect(screen.getByText("表示 2 / 2")).toBeInTheDocument();
    expect(screen.getByText("選択: Background")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("portfolio publishing English defaults", () => {
  it("renders English controls and labels", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <MarqueeRibbon items={["Alpha"]} />
        <ChangelogEntry />
        <PricingLedger />
        <SurveyBarList />
        <QuoteSpecimen />
        <KpiStrip />
        <PropertyInspector />
        <LayerList />
      </I484Provider>,
    );
    expect(screen.getByRole("button", { name: "Pause ticker" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^All \d/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Monthly" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "What matters most in a design system?" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show next quote" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Summary metrics" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Shape properties" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Stack order and visibility" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
