import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import {
  ApprovalGate,
  CitationChip,
  OnboardingChecklist,
  PromptBar,
  ShortcutSheet,
  StreamTextBlock,
  SystemStatusStrip,
  ThinkingTrace,
} from "./portfolio-ai-flows.tsx";
import { I484Provider } from "./provider.tsx";

afterEach(() => {
  vi.useRealTimers();
});

describe("PromptBar", () => {
  it("toggles attachment and mode, tracks character count and sends from the bottom", () => {
    vi.useFakeTimers();
    const onSend = vi.fn();
    const { container } = render(<PromptBar onSend={onSend} />);

    const textarea = screen.getByLabelText("プロンプト");
    const send = screen.getByRole("button", { name: "送信" });
    expect(screen.getByText("0 / 280")).toBeInTheDocument();
    expect(send).toBeDisabled();

    const attach = screen.getByRole("button", { name: "添付" });
    fireEvent.click(attach);
    expect(attach).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "仕様メモ.md" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "実装" }));
    expect(screen.getByRole("button", { name: "実装" })).toHaveAttribute("aria-pressed", "true");

    fireEvent.change(textarea, { target: { value: "テストを追加して" } });
    expect(screen.getByText("8 / 280")).toBeInTheDocument();
    expect(send).toBeEnabled();

    fireEvent.keyDown(textarea, { key: "Enter", metaKey: true });
    expect(onSend).toHaveBeenCalledWith({
      attached: true,
      id: 2,
      mode: "build",
      text: "テストを追加して",
    });
    expect(screen.getByText("2 件")).toBeInTheDocument();
    expect(screen.getByText("テストを追加して")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "送信済み" })).toBeDisabled();
    expect(screen.getByText("プロンプトを送信しました")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.getByRole("button", { name: "送信" })).toBeInTheDocument();
    expect(screen.getByText("0 / 280")).toBeInTheDocument();
    vi.useRealTimers();
    void textarea;
    return expectNoAxeViolations(container);
  });

  it("supports custom max length, modes, placeholder and empty log, and works in English", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <I484Provider locale="en">
        <PromptBar
          defaultLog={[]}
          maxLength={12}
          modes={[
            { id: "research", label: "Scan" },
            { id: "design", label: "Sketch" },
            { id: "build", label: "Ship" },
          ]}
          placeholder="Ask anything"
        />
      </I484Provider>,
    );

    const textarea = screen.getByLabelText("Prompt");
    expect(textarea).toHaveAttribute("placeholder", "Ask anything");
    expect(screen.getByText("Sent prompts will appear here")).toBeInTheDocument();
    await user.type(textarea, "abcdefghijklmnop");
    expect(textarea).toHaveValue("abcdefghijkl");
    expect(screen.getByText("12 / 12")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByText("12 chars")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("ThinkingTrace", () => {
  it("collapses, replays steps with stagger and shows tabular elapsed ms", () => {
    vi.useFakeTimers();
    const { container } = render(<ThinkingTrace />);

    expect(screen.getByText("5 ステップ / ツール 5 回")).toBeInTheDocument();
    expect(screen.getByText("1,284 ms")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "実行ステップ" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(5);

    fireEvent.click(screen.getByRole("button", { name: "折りたたむ" }));
    expect(screen.getByRole("button", { name: "展開" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("list", { name: "実行ステップ" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "展開" }));
    expect(screen.getByRole("list", { name: "実行ステップ" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "再生" }));
    expect(screen.getByText("実行中")).toBeInTheDocument();
    expect(
      within(screen.getByRole("list", { name: "実行ステップ" })).getAllByRole("listitem"),
    ).toHaveLength(1);

    act(() => {
      vi.advanceTimersByTime(230);
    });
    expect(
      within(screen.getByRole("list", { name: "実行ステップ" })).getAllByRole("listitem"),
    ).toHaveLength(2);

    act(() => {
      vi.advanceTimersByTime(230 * 4);
    });
    expect(screen.getByText("完了")).toBeInTheDocument();
    expect(
      within(screen.getByRole("list", { name: "実行ステップ" })).getAllByRole("listitem"),
    ).toHaveLength(5);
    vi.useRealTimers();
    return expectNoAxeViolations(container);
  });

  it("completes replay instantly under reduced motion and supports custom steps in English", async () => {
    const steps = [
      { id: "fetch", detail: "Fetch spec", ms: 240, tool: "fetch_url" },
      { id: "parse", detail: "Extract headings", ms: 96, tool: "parse_html" },
    ];
    const { container } = render(
      <I484Provider locale="en" reducedMotion>
        <ThinkingTrace defaultOpen={false} steps={steps} />
      </I484Provider>,
    );

    expect(screen.getByText("2 steps / 2 tool calls")).toBeInTheDocument();
    expect(screen.getByText("336 ms")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Expand" }));
    fireEvent.click(screen.getByRole("button", { name: "Replay" }));
    expect(screen.getByText("Done")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    await expectNoAxeViolations(container);
  });
});

describe("StreamTextBlock", () => {
  it("streams tokens, pauses, resumes and completes with a stamp", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const { container } = render(
      <StreamTextBlock intervalMs={20} onComplete={onComplete} tokens={["A", "B", "C"]} />,
    );

    expect(screen.getByText("0 / 3 tokens")).toBeInTheDocument();
    expect(screen.getByText("生成中")).toBeInTheDocument();
    expect(container.querySelector('[class*="streamCursor"]')).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(screen.getByText("1 / 3 tokens")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "停止" }));
    expect(screen.getByText("一時停止")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getByText("1 / 3 tokens")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "再生" }));
    act(() => {
      vi.advanceTimersByTime(20 * 3);
    });
    expect(screen.getByText("3 / 3 tokens")).toBeInTheDocument();
    expect(screen.getByText("完了")).toBeInTheDocument();
    expect(screen.getByText("応答の生成が完了しました")).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[class*="streamCursor"]')).toBeNull();
    vi.useRealTimers();
    return expectNoAxeViolations(container);
  });

  it("shows the full response immediately under reduced motion and supports English", async () => {
    const { container } = render(
      <I484Provider locale="en" reducedMotion>
        <StreamTextBlock model="i484-pro" tokens={["Hello", " world"]} />
      </I484Provider>,
    );

    expect(screen.getByText("Response")).toBeInTheDocument();
    expect(screen.getByText("i484-pro")).toBeInTheDocument();
    expect(screen.getByText("2 / 2 tokens")).toBeInTheDocument();
    expect(screen.getByText("Done")).toBeInTheDocument();
    expect(screen.getByText("Hello world")).toBeInTheDocument();
    expect(container.querySelector('[class*="streamCursor"]')).toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe("CitationChip", () => {
  it("previews, pins, closes with Escape and outside click, and exposes source links", async () => {
    const { container } = render(<CitationChip />);
    expect(screen.getByText("出典 3 件")).toBeInTheDocument();
    const chip = screen.getByRole("button", { name: /出典 1:/ });
    expect(chip).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(chip);
    expect(chip).toHaveAttribute("aria-expanded", "true");
    const card = screen.getByRole("article", { name: /出典 1:/ });
    expect(within(card).getByText("WCAG 2.2 — Contrast (Minimum)")).toBeInTheDocument();
    expect(within(card).getByRole("link", { name: /出典ページを開く/ })).toHaveAttribute(
      "href",
      "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
    );

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("article")).not.toBeInTheDocument();
    });

    fireEvent.click(chip);
    expect(screen.getByRole("article")).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    await waitFor(() => {
      expect(screen.queryByRole("article")).not.toBeInTheDocument();
    });

    fireEvent.mouseEnter(chip);
    expect(screen.getByRole("article")).toBeInTheDocument();
    fireEvent.mouseLeave(container.querySelector('[class*="citeBody"]')!);
    await waitFor(() => {
      expect(screen.queryByRole("article")).not.toBeInTheDocument();
    });
    await expectNoAxeViolations(container);
  });

  it("supports custom sources with renderBody and English labels", async () => {
    const source = {
      code: "REF 01",
      excerpt: "4px grid spacing keeps rhythm.",
      href: "https://example.org/spacing",
      id: "spec",
      number: 1,
      site: "Spec",
      title: "Spacing rule",
    };
    const { container } = render(
      <I484Provider locale="en">
        <CitationChip
          renderBody={(chip) => <>Spacing follows a 4px grid {chip(source)} in every layout.</>}
          sources={[source]}
        />
      </I484Provider>,
    );

    expect(screen.getByText("1 sources")).toBeInTheDocument();
    fireEvent.focus(screen.getByRole("button", { name: "Source 1: Spacing rule" }));
    expect(screen.getByRole("article", { name: "Source 1: Spacing rule" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open source page/ })).toHaveAttribute(
      "href",
      "https://example.org/spacing",
    );
    await expectNoAxeViolations(container);
  });
});

describe("ApprovalGate", () => {
  it("transitions pending to approved, rejected and reset with status stamps", async () => {
    const onApprove = vi.fn();
    const onReject = vi.fn();
    const onReset = vi.fn();
    const { container } = render(
      <ApprovalGate onApprove={onApprove} onReject={onReject} onReset={onReset} />,
    );

    expect(screen.getByText("実行前の承認")).toBeInTheDocument();
    expect(screen.getByText("+42")).toBeInTheDocument();
    expect(screen.getByText("−7")).toBeInTheDocument();
    expect(screen.getByText("承認待ち")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "リセット" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "承認して実行" }));
    expect(onApprove).toHaveBeenCalledWith("pnpm lint --fix && pnpm test");
    expect(screen.getByText("承認・実行済み")).toBeInTheDocument();
    expect(screen.getByText("承認済み — コマンドを実行し、テストが通りました")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "承認して実行" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "リセット" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "リセット" }));
    expect(onReset).toHaveBeenCalled();
    expect(screen.getByText("承認待ち")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "却下" }));
    expect(onReject).toHaveBeenCalledWith("pnpm lint --fix && pnpm test");
    expect(await screen.findByText("却下しました — 変更は適用されていません")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("supports custom commands, files and English copy", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <ApprovalGate
          command="pnpm build && pnpm test"
          files={[{ added: 12, path: "src/index.ts", removed: 3 }]}
          requestId="REQ-9001"
        />
      </I484Provider>,
    );

    expect(screen.getByText("Review before running")).toBeInTheDocument();
    expect(screen.getByText("REQ-9001")).toBeInTheDocument();
    expect(screen.getByText("src/index.ts")).toBeInTheDocument();
    expect(screen.getByText("Awaiting approval")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(await screen.findByText("Rejected")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("ShortcutSheet", () => {
  it("filters by name/category/key, clears with Escape and highlights on global key press", () => {
    vi.useFakeTimers();
    const { container } = render(<ShortcutSheet />);

    expect(screen.getByText("12 / 12 件")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "検索・移動" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "編集" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "実行" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "表示" })).toBeInTheDocument();

    const input = screen.getByRole("searchbox", { name: "ショートカットを検索" });
    fireEvent.change(input, { target: { value: "保存" } });
    expect(screen.getByText("2 / 12 件")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "編集" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "表示" })).not.toBeInTheDocument();

    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveValue("");
    expect(screen.getByText("12 / 12 件")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "zzzz" } });
    expect(screen.getByText("一致するショートカットがありません")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "検索をクリア" }));
    expect(screen.getByText("12 / 12 件")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "k", metaKey: true });
    const row = screen.getByText("検索を開く").closest("li");
    expect(row).toHaveAttribute("data-active", "true");
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(row).toHaveAttribute("data-active", "false");
    vi.useRealTimers();
    return expectNoAxeViolations(container);
  });

  it("supports custom shortcuts and English labels", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <ShortcutSheet
          shortcuts={[
            {
              category: "Move",
              id: "palette",
              keys: ["⌘", "P"],
              label: "Open command palette",
              match: { key: "p", mod: true },
            },
          ]}
        />
      </I484Provider>,
    );

    expect(screen.getByText("1 / 1 items")).toBeInTheDocument();
    expect(screen.getByText("Open command palette")).toBeInTheDocument();
    expect(screen.getByText("Press a key to highlight its row")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "p", ctrlKey: true });
    expect(screen.getByText("Open command palette").closest("li")).toHaveAttribute(
      "data-active",
      "true",
    );
    await expectNoAxeViolations(container);
  });
});

describe("OnboardingChecklist", () => {
  it("removes completed tasks smoothly, shows the completion panel and resets", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const onReset = vi.fn();
    const { container } = render(<OnboardingChecklist onComplete={onComplete} onReset={onReset} />);

    expect(screen.getByText("0 / 4 完了")).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "プロフィールを設定 表示名とアバターを登録 01 を完了にする",
      }),
    ).toBeInTheDocument();

    for (const name of [
      "プロフィールを設定 表示名とアバターを登録 01 を完了にする",
      "配色トークンを選ぶ アクセントとテーマを決定 02 を完了にする",
      "最初の作品を登録 画像とキャプションを追加 03 を完了にする",
      "公開設定を確認 URL と公開範囲を確認 04 を完了にする",
    ]) {
      await user.click(screen.getByRole("button", { name }));
    }
    expect(onComplete).toHaveBeenCalledTimes(4);
    expect(await screen.findByText("4 / 4 完了")).toBeInTheDocument();
    expect(screen.getByText("SETUP DONE")).toBeInTheDocument();
    expect(screen.getByText("4 / 4 完了 — すべての準備が整いました")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "リセット" }));
    expect(onReset).toHaveBeenCalled();
    expect(await screen.findByText("0 / 4 完了")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getAllByRole("listitem")).toHaveLength(4);
    });
    await expectNoAxeViolations(container);
  });

  it("supports custom tasks with initial completion and English labels", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <OnboardingChecklist
          defaultCompletedIds={["account"]}
          tasks={[
            { code: "01", detail: "Create account", id: "account", title: "Account" },
            { code: "02", detail: "Pick theme", id: "theme", title: "Theme" },
          ]}
        />
      </I484Provider>,
    );

    expect(screen.getByText("1 / 2 complete")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mark Theme Pick theme 02 as complete" }),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("SystemStatusStrip", () => {
  it("switches states with cube dots and routes the inline action to open", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const { container } = render(<SystemStatusStrip onAction={onAction} />);

    expect(screen.getByRole("region", { name: "稼働・制作相談ステータス" })).toBeInTheDocument();
    const statusRegion = screen.getByRole("region", { name: "稼働・制作相談ステータス" });
    expect(within(statusRegion).getByText("稼働中")).toBeInTheDocument();
    const cubes = () => Array.from(container.querySelectorAll("[data-on]"));
    expect(cubes().map((cube) => cube.getAttribute("data-on"))).toEqual(["true", "true", "true"]);

    await user.click(screen.getByRole("button", { name: /メンテナンス/ }));
    expect(within(statusRegion).getByText("メンテナンス")).toBeInTheDocument();
    expect(cubes().map((cube) => cube.getAttribute("data-on"))).toEqual(["true", "false", "false"]);

    const link = screen.getByRole("link", { name: "制作を相談する" });
    expect(link).toHaveAttribute("href", "#consult");
    await user.click(link);
    expect(onAction).toHaveBeenCalled();
    expect(within(statusRegion).getByText("相談受付可")).toBeInTheDocument();
    expect(screen.getByText("相談受付可に切り替えました")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /相談受付可/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expectNoAxeViolations(container);
  });

  it("supports custom statuses and English labels", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <SystemStatusStrip
          defaultStatusId="busy"
          statuses={[
            {
              code: "01",
              cubes: [true, true, false],
              id: "busy",
              label: "In progress",
              note: "Replying shortly",
              tone: "ink",
            },
            {
              code: "02",
              cubes: [true, true, true],
              id: "open",
              label: "Open",
              note: "Taking inquiries",
              tone: "success",
            },
          ]}
        />
      </I484Provider>,
    );

    expect(
      within(screen.getByRole("region", { name: "Availability and inquiry status" })).getByText(
        "In progress",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Replying shortly")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("link", { name: "Start an inquiry" }));
    expect(screen.getByText("Taking inquiries")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("portfolio AI flows English defaults", () => {
  it("renders all eight components axe-clean in English", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <PromptBar defaultLog={[]} />
        <ThinkingTrace />
        <StreamTextBlock defaultStatus="done" tokens={["Hello"]} />
        <CitationChip />
        <ApprovalGate />
        <ShortcutSheet />
        <OnboardingChecklist />
        <SystemStatusStrip />
      </I484Provider>,
    );

    expect(screen.getByLabelText("Prompt")).toHaveAttribute(
      "placeholder",
      "Describe your request...",
    );
    expect(screen.getByText("Tool execution log")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Streaming response" })).toBeInTheDocument();
    expect(screen.getByText("3 sources")).toBeInTheDocument();
    expect(screen.getByText("Review before running")).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Search shortcuts" })).toBeInTheDocument();
    expect(screen.getByText("0 / 4 complete")).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Availability and inquiry status" })).getByText(
        "Available",
      ),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
