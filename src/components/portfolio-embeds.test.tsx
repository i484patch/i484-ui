import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import {
  AudioPlate,
  BrowserFrame,
  CodeDiffFrame,
  DeviceFrame,
  LinkEmbedCard,
  ProjectIndexTable,
  TerminalFrame,
  VideoFrame,
} from "./portfolio-embeds.tsx";
import { I484Provider } from "./provider.tsx";

afterEach(() => {
  vi.useRealTimers();
});

describe("VideoFrame", () => {
  it("opens the offline demo player with speed, mute, fullscreen and scrub controls", async () => {
    vi.useFakeTimers();
    const { container } = render(<VideoFrame />);

    fireEvent.click(screen.getByRole("button", { name: "街の輪郭を再生する" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("00:00 / 01:42")).toBeInTheDocument();

    const pause = screen.getByRole("button", { name: "一時停止" });
    expect(pause).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByText("00:00 / 01:42")).toBeInTheDocument();

    const scrub = screen.getByRole("slider", { name: "再生位置" });
    fireEvent.change(scrub, { target: { value: "30" } });
    expect(scrub).toHaveValue("30");

    fireEvent.click(screen.getByRole("button", { name: "1.5×" }));
    expect(screen.getByRole("button", { name: "1.5×" })).toHaveAttribute("aria-pressed", "true");

    const mute = screen.getByRole("button", { name: "ミュート" });
    fireEvent.click(mute);
    expect(screen.getByRole("button", { name: "ミュート解除" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const fullscreen = screen.getByRole("button", { name: "全画面表示" });
    await act(async () => {
      fireEvent.click(fullscreen);
    });
    expect(screen.getByRole("button", { name: "全画面を終了" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.keyDown(window, { key: "Escape" });
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    vi.useRealTimers();
    await expectNoAxeViolations(container);
  });

  it("renders native video and YouTube embed modes", async () => {
    const native = render(
      <VideoFrame poster="/poster.jpg" src="https://example.com/clip.mp4" title="Clip" />,
    );
    fireEvent.click(screen.getByRole("button", { name: "街の輪郭を再生する" }));
    expect(native.container.querySelector("video")).toHaveAttribute(
      "src",
      "https://example.com/clip.mp4",
    );
    expect(native.container.querySelector("video")).toHaveAttribute("poster", "/poster.jpg");
    fireEvent.click(screen.getByRole("button", { name: "再生モーダルを閉じる" }));
    native.unmount();

    const youtube = render(<VideoFrame youtubeId="dQw4w9WgXcQ" />);
    await expectNoAxeViolations(youtube.container);
    fireEvent.click(screen.getByRole("button", { name: "街の輪郭を再生する" }));
    const iframe = youtube.container.querySelector("iframe");
    expect(iframe?.getAttribute("src")).toContain("youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(iframe).toHaveAttribute("title", "YouTube 動画プレーヤー");
  });

  it("renders English controls and axe-clean default frame", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <VideoFrame />
        <AudioPlate />
      </I484Provider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Play the motion reel" }));
    expect(screen.getByRole("button", { name: "Close player" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("BrowserFrame", () => {
  it("navigates specimen pages, back/forward, device toggle and URL copy", async () => {
    const user = userEvent.setup();
    const { container } = render(<BrowserFrame />);

    expect(screen.getByText("https://kumo.studio/")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Works" }));
    expect(screen.getByText("https://kumo.studio/works/kumo-grammar")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "前のページへ戻る" })).not.toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Mobile" }));
    expect(screen.getByRole("button", { name: "Mobile" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "次のページへ進む" }));
    expect(screen.getByText("https://kumo.studio/works/kumo-grammar")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "前のページへ戻る" }));
    const siteNav = screen.getByRole("navigation", { name: "標本ページ内のナビゲーション" });
    await user.click(within(siteNav).getByRole("button", { name: "Profile" }));
    expect(screen.getByText("https://kumo.studio/profile")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("accepts a static URL and custom page children", async () => {
    const { container } = render(
      <BrowserFrame title="Custom page" url="https://example.com/demo">
        <p>Embedded page body</p>
      </BrowserFrame>,
    );
    expect(screen.getByText("https://example.com/demo")).toBeInTheDocument();
    expect(screen.getByText("Embedded page body")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Custom page" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("DeviceFrame", () => {
  it("switches device kind, orientation, and screen tabs", async () => {
    const user = userEvent.setup();
    const { container } = render(<DeviceFrame />);

    await user.click(screen.getByRole("button", { name: "Tablet" }));
    await user.click(screen.getByRole("button", { name: "横" }));
    expect(screen.getByRole("button", { name: "Tablet" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "横" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "図録" }));
    expect(screen.getByText("会場図録")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "地図" }));
    expect(screen.getByText("会場マップ")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /中庭 B/ }));
    expect(screen.getByText(/COURTYARD B/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("renders custom screen children and localized defaults", async () => {
    const { container } = render(
      <DeviceFrame defaultDevice="tablet" defaultOrientation="landscape">
        <p>Custom app screen</p>
      </DeviceFrame>,
    );
    expect(screen.getByText("Custom app screen")).toBeInTheDocument();
    expect(container.querySelector('[data-device="tablet"]')).not.toBeNull();
    expect(container.querySelector('[data-orientation="landscape"]')).not.toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe("TerminalFrame", () => {
  it("streams output on run, supports arrow-key tabs and custom commands", async () => {
    vi.useFakeTimers();
    const { container } = render(
      <TerminalFrame
        commands={[
          { id: "one", tab: "pnpm dev", command: "pnpm dev", elapsed: "0.1s", lines: ["a", "b"] },
          { id: "two", tab: "pnpm test", command: "pnpm test", elapsed: "0.2s", lines: ["c"] },
        ]}
      />,
    );
    expect(screen.getByText("「実行」を押すと出力がここに流れます。")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "実行" }));
    act(() => {
      vi.advanceTimersByTime(30);
    });
    expect(screen.getByText("a")).toBeInTheDocument();
    expect(screen.queryByText("b")).not.toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(30);
    });
    expect(screen.getByText("b")).toBeInTheDocument();
    expect(screen.getByText("完了 · exit 0")).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole("tablist"), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "pnpm test" })).toHaveAttribute("aria-selected", "true");
    vi.useRealTimers();
    await expectNoAxeViolations(container);
  });
});

describe("LinkEmbedCard", () => {
  it("toggles full/compact layout and applies custom metadata", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <LinkEmbedCard
        coverIndex="07"
        coverTitle="Custom cover"
        domain="example.org"
        excerpt="Custom excerpt."
        meta="2026.01.01 / 3 MIN READ"
        tags={["ALPHA", "BETA"]}
        title="Custom embed title"
        url="https://example.org/post"
      />,
    );
    expect(screen.getByText("Custom embed title")).toBeInTheDocument();
    expect(screen.getByText("example.org")).toBeInTheDocument();
    expect(screen.getByText("Custom cover")).toBeInTheDocument();
    expect(screen.getByText("ALPHA")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Full" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Compact" }));
    expect(screen.getByRole("button", { name: "Compact" })).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector('[data-layout="compact"]')).not.toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe("AudioPlate", () => {
  it("advances grain columns, scrubs, switches speed and reflects reduced motion", async () => {
    vi.useFakeTimers();
    const { container } = render(<AudioPlate />);
    const columns = () => Array.from(container.querySelectorAll("[data-state]"));
    expect(columns().length).toBe(48);
    expect(columns().some((node) => node.getAttribute("data-state") === "current")).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "再生" }));
    expect(screen.getByText("再生中")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.getByRole("slider", { name: "再生位置" })).toHaveValue("18.25");

    fireEvent.change(screen.getByRole("slider", { name: "再生位置" }), {
      target: { value: "42" },
    });
    expect(screen.getByRole("slider", { name: "再生位置" })).toHaveValue("42");

    fireEvent.click(screen.getByRole("button", { name: "2.0×" }));
    expect(screen.getByRole("button", { name: "2.0×" })).toHaveAttribute("aria-pressed", "true");
    vi.useRealTimers();
    await expectNoAxeViolations(container);

    const reduced = render(
      <I484Provider reducedMotion>
        <AudioPlate />
      </I484Provider>,
    );
    expect(reduced.container.querySelectorAll("[data-state]").length).toBe(48);
  });
});

describe("CodeDiffFrame", () => {
  it("switches unified/split views and supports custom rows", async () => {
    const user = userEvent.setup();
    const rows = [
      { kind: "context" as const, oldLine: 1, newLine: 1, text: "keep" },
      { kind: "remove" as const, oldLine: 2, newLine: null, text: "old" },
      { kind: "add" as const, oldLine: null, newLine: 2, text: "new" },
    ];
    const { container } = render(
      <CodeDiffFrame fileName="src/demo.ts" hunk="@@ -1,2 +1,2 @@" rows={rows} />,
    );
    expect(screen.getByText("src/demo.ts")).toBeInTheDocument();
    expect(screen.getByText("+1")).toBeInTheDocument();
    expect(screen.getByText("-1")).toBeInTheDocument();
    expect(screen.getByLabelText("統合表示の差分")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Split" }));
    expect(screen.getByLabelText("分割表示の差分")).toBeInTheDocument();
    expect(screen.getByText("3 行")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("ProjectIndexTable", () => {
  it("filters categories, changes the active row and preview on hover/focus", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProjectIndexTable />);
    expect(screen.getAllByText("KUMO GRAMMAR").length).toBeGreaterThan(0);
    const activeRow = () => container.querySelector('tr[data-active="true"]');
    expect(activeRow()?.querySelector('[class*="pRowGrain"]')).not.toBeNull();

    fireEvent.mouseEnter(screen.getAllByText("SHIRASU ARCHIVE")[0]!.closest("tr")!);
    expect(activeRow()?.textContent).toContain("SHIRASU ARCHIVE");

    await user.click(screen.getByRole("button", { name: /^Editorial/ }));
    expect(screen.getAllByText("SHIRASU ARCHIVE").length).toBeGreaterThan(0);
    expect(screen.getByText("KASUMI READER")).toBeInTheDocument();
    expect(screen.queryByText("KUMO GRAMMAR")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^すべて/ }));
    expect(screen.getAllByText("KUMO GRAMMAR").length).toBeGreaterThan(0);
    await expectNoAxeViolations(container);
  });

  it("renders an empty state when a custom project list is empty", async () => {
    const { container } = render(<ProjectIndexTable projects={[]} />);
    expect(screen.getByText("該当する作品がありません。")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
