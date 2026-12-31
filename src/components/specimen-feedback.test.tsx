import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { I484Provider } from "./provider.tsx";
import {
  ComboClickCounter,
  CornerPulseFrame,
  FocusBracketTracker,
  MechanicalFlag,
  SlideUnlockBar,
} from "./specimen-feedback.tsx";

afterEach(() => {
  vi.useRealTimers();
});

describe("MechanicalFlag", () => {
  it("cycles states on viewport click and via state buttons", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<MechanicalFlag onChange={onChange} />);

    const viewport = screen.getByRole("button", {
      name: "現在の状態は IDLE（待機）。押して次の状態へ",
    });
    expect(viewport).toHaveAttribute("data-state", "idle");
    expect(screen.getByText("IDLE / 04")).toBeInTheDocument();
    expect(screen.getByText("待機中 — タブを押すと次の状態へ切り替わります")).toBeInTheDocument();

    await user.click(viewport);
    expect(onChange).toHaveBeenCalledWith("sync");
    expect(viewport).toHaveAttribute("data-state", "sync");
    expect(viewport).toHaveAttribute("data-tone", "warning");
    expect(screen.getByText("同期中 — データを送信しています")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "OK" }));
    expect(onChange).toHaveBeenLastCalledWith("ok");
    expect(viewport).toHaveAttribute("data-state", "ok");
    expect(viewport).toHaveAttribute("data-tone", "success");

    await user.click(screen.getByRole("button", { name: "ERR" }));
    expect(viewport).toHaveAttribute("data-tone", "danger");
    await user.click(viewport);
    expect(viewport).toHaveAttribute("data-state", "idle");

    await expectNoAxeViolations(container);
  });

  it("supports controlled value and custom states", async () => {
    const onChange = vi.fn();
    const states = [
      { id: "a", label: "ALPHA", sublabel: "甲", hint: "Alpha hint", tone: "neutral" as const },
      { id: "b", label: "BETA", sublabel: "乙", hint: "Beta hint", tone: "success" as const },
    ];
    const { rerender } = render(<MechanicalFlag onChange={onChange} states={states} value="a" />);
    const viewport = screen.getByRole("button", {
      name: "現在の状態は ALPHA（甲）。押して次の状態へ",
    });
    await userEvent.click(viewport);
    expect(onChange).toHaveBeenCalledWith("b");
    expect(viewport).toHaveAttribute("data-state", "a");

    rerender(<MechanicalFlag onChange={onChange} states={states} value="b" />);
    expect(viewport).toHaveAttribute("data-state", "b");
    expect(viewport).toHaveAttribute("data-tone", "success");
    expect(viewport).toHaveAccessibleName("現在の状態は BETA（乙）。押して次の状態へ");
  });
});

describe("FocusBracketTracker", () => {
  it("selects tiles with clicks and follows hover/focus with the corner reticle", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const { container } = render(<FocusBracketTracker onSelectedChange={onSelectedChange} />);

    expect(screen.getByRole("group", { name: "ツール" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "選択" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("選択: 選択")).toBeInTheDocument();
    expect(container.querySelector('[class*="focusReticle"]')).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "描画" }));
    expect(onSelectedChange).toHaveBeenCalledWith(1);
    expect(screen.getByRole("button", { name: "描画" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("選択: 描画")).toBeInTheDocument();
    expect(
      screen.getByText(/ホバー \/ フォーカスで 1px コーナー枠が追従（描画）/u),
    ).toBeInTheDocument();

    fireEvent.pointerEnter(screen.getByRole("button", { name: "拡大" }));
    expect(screen.getByText(/（拡大）/u)).toBeInTheDocument();
    fireEvent.pointerLeave(screen.getByRole("button", { name: "拡大" }));
    expect(screen.getByText(/（描画）/u)).toBeInTheDocument();

    fireEvent.focus(screen.getByRole("button", { name: "移動" }));
    expect(screen.getByText(/（移動）/u)).toBeInTheDocument();
    fireEvent.blur(screen.getByRole("button", { name: "移動" }));
    expect(screen.getByText(/（描画）/u)).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled selection and custom items", async () => {
    const onSelectedChange = vi.fn();
    const items = [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ];
    const { rerender } = render(
      <FocusBracketTracker items={items} onSelectedChange={onSelectedChange} selectedIndex={0} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Beta" }));
    expect(onSelectedChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("選択: Alpha")).toBeInTheDocument();

    rerender(
      <FocusBracketTracker items={items} onSelectedChange={onSelectedChange} selectedIndex={1} />,
    );
    expect(screen.getByRole("button", { name: "Beta" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("選択: Beta")).toBeInTheDocument();
  });
});

describe("SlideUnlockBar", () => {
  it("locks when the range passes the detent and resets", async () => {
    const onLockedChange = vi.fn();
    const onConfirm = vi.fn();
    const onReset = vi.fn();
    const { container } = render(
      <SlideUnlockBar onConfirm={onConfirm} onLockedChange={onLockedChange} onReset={onReset} />,
    );

    const slider = screen.getByRole("slider", { name: "右へスライドして確定" });
    expect(slider).toHaveAttribute("aria-valuetext", "スライド 0%");
    expect(screen.getByRole("button", { name: "リセット" })).toBeDisabled();

    fireEvent.change(slider, { target: { value: "50" } });
    expect(slider).toHaveAttribute("aria-valuetext", "スライド 50%");
    expect(onLockedChange).not.toHaveBeenCalled();

    fireEvent.change(slider, { target: { value: "90" } });
    expect(onLockedChange).toHaveBeenCalledWith(true);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(slider).toBeDisabled();
    expect(slider).toHaveAttribute("aria-valuetext", "確定済み");
    expect(screen.getByText("確定済み — ロックしました")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "リセット" }));
    expect(onLockedChange).toHaveBeenLastCalledWith(false);
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(slider).not.toBeDisabled();
    expect(slider).toHaveAttribute("aria-valuetext", "スライド 0%");

    await expectNoAxeViolations(container);
  });

  it("supports keyboard confirmation and controlled lock state", () => {
    const onLockedChange = vi.fn();
    const { rerender } = render(<SlideUnlockBar onLockedChange={onLockedChange} />);
    const slider = screen.getByRole("slider", { name: "右へスライドして確定" });
    for (let index = 0; index < 7; index += 1) {
      fireEvent.keyDown(slider, { key: "ArrowRight" });
    }
    expect(slider).toHaveAttribute("aria-valuetext", "スライド 84%");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onLockedChange).toHaveBeenCalledWith(true);
    expect(slider).toBeDisabled();

    rerender(<SlideUnlockBar locked={false} onLockedChange={onLockedChange} step={12} />);
    const controlledSlider = screen.getByRole("slider", { name: "右へスライドして確定" });
    fireEvent.keyDown(controlledSlider, { key: "End" });
    expect(onLockedChange).toHaveBeenLastCalledWith(true);
    expect(controlledSlider).not.toBeDisabled();
    expect(controlledSlider).toHaveAttribute("aria-valuetext", "スライド 100%");

    rerender(<SlideUnlockBar locked onLockedChange={onLockedChange} />);
    expect(screen.getByRole("slider", { name: "右へスライドして確定" })).toBeDisabled();
    expect(screen.getByText("確定済み — ロックしました")).toBeInTheDocument();
  });

  it("fires the completion echo after locking but not when mounted already locked", () => {
    const lockedInitial = render(<SlideUnlockBar defaultLocked />);
    expect(lockedInitial.container.querySelector('[class*="slideEcho"]')).toBeNull();
    lockedInitial.unmount();

    const unlocked = render(<SlideUnlockBar />);
    const slider = screen.getByRole("slider", { name: "右へスライドして確定" });
    fireEvent.change(slider, { target: { value: "90" } });
    const echo = unlocked.container.querySelector('[class*="slideEcho"]');
    expect(echo).not.toBeNull();
    expect(echo).toHaveAttribute("aria-hidden", "true");

    fireEvent.click(screen.getByRole("button", { name: "リセット" }));
    expect(unlocked.container.querySelector('[class*="slideEcho"]')).toBeNull();
  });

  it("suppresses the SlideUnlockBar completion echo under reduced motion", () => {
    document.documentElement.dataset.i484ReducedMotion = "true";
    try {
      const { container } = render(<SlideUnlockBar />);
      fireEvent.change(screen.getByRole("slider", { name: "右へスライドして確定" }), {
        target: { value: "90" },
      });
      expect(container.querySelector('[class*="slideEcho"]')).toBeNull();
    } finally {
      delete document.documentElement.dataset.i484ReducedMotion;
    }
  });
});

describe("ComboClickCounter", () => {
  it("counts taps, fills cubes, locks at the threshold and resets", () => {
    vi.useFakeTimers();
    const onStateChange = vi.fn();
    render(<ComboClickCounter onStateChange={onStateChange} />);

    const target = screen.getByRole("button", {
      name: "0 TAP COMBO — タップしてコンボを数える",
    });
    expect(screen.getByText("STREAK 0/5")).toBeInTheDocument();
    expect(screen.getByText("累計 0 回 / 1.6 秒でリセット")).toBeInTheDocument();

    fireEvent.click(target);
    fireEvent.click(target);
    fireEvent.click(target);
    expect(screen.getByText("STREAK 3/5")).toBeInTheDocument();
    expect(screen.getByText("累計 3 回 / 1.6 秒でリセット")).toBeInTheDocument();
    expect(
      Array.from(document.querySelectorAll('[class*="comboCube"]')).filter(
        (cube) => cube.getAttribute("data-filled") === "true",
      ),
    ).toHaveLength(3);
    expect(onStateChange).toHaveBeenLastCalledWith({
      streak: 3,
      total: 3,
      locked: false,
      filled: 3,
    });

    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(screen.getByText("STREAK 0/5")).toBeInTheDocument();
    expect(screen.getByText("累計 3 回 / 1.6 秒でリセット")).toBeInTheDocument();

    fireEvent.click(target);
    fireEvent.click(target);
    fireEvent.click(target);
    fireEvent.click(target);
    fireEvent.click(target);
    expect(screen.getByText("5+ LOCKED")).toBeInTheDocument();
    expect(screen.getByText("5/5")).toBeInTheDocument();
    expect(onStateChange).toHaveBeenLastCalledWith({
      streak: 5,
      total: 8,
      locked: true,
      filled: 5,
    });

    fireEvent.click(screen.getByRole("button", { name: "リセット" }));
    expect(screen.getByText("STREAK 0/5")).toBeInTheDocument();
    expect(screen.getByText("累計 0 回 / 1.6 秒でリセット")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "リセット" })).toBeDisabled();
  });

  it("supports a custom target and reset interval", async () => {
    const onStateChange = vi.fn();
    const { container } = render(
      <ComboClickCounter onStateChange={onStateChange} resetMs={800} target={3} />,
    );
    const target = screen.getByRole("button", {
      name: "0 TAP COMBO — タップしてコンボを数える",
    });
    fireEvent.click(target);
    fireEvent.click(target);
    fireEvent.click(target);
    expect(screen.getByText("3+ LOCKED")).toBeInTheDocument();
    expect(screen.getAllByText("3/3")).toHaveLength(1);
    expect(screen.getByText("累計 3 回 / 0.8 秒でリセット")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("CornerPulseFrame", () => {
  it("spawns up to three echo frames, counts pings and removes echoes on animation end", async () => {
    const user = userEvent.setup();
    const onPulse = vi.fn();
    const { container } = render(<CornerPulseFrame onPulse={onPulse} />);

    const button = screen.getByRole("button", { name: "PING — アクションを実行" });
    expect(screen.getByText("PING 00")).toBeInTheDocument();

    await user.click(button);
    expect(onPulse).toHaveBeenCalledWith(1);
    expect(screen.getByText("PING 01")).toBeInTheDocument();
    const echoes = container.querySelectorAll('[class*="echoFrame"]');
    expect(echoes).toHaveLength(1);

    await user.click(button);
    await user.click(button);
    await user.click(button);
    expect(screen.getByText("PING 04")).toBeInTheDocument();
    const cappedEchoes = container.querySelectorAll('[class*="echoFrame"]');
    expect(cappedEchoes).toHaveLength(3);

    fireEvent.animationEnd(cappedEchoes[0] as Element);
    expect(container.querySelectorAll('[class*="echoFrame"]')).toHaveLength(2);

    await expectNoAxeViolations(container);
  });

  it("supports custom content, labels and controlled pulse callback", async () => {
    const user = userEvent.setup();
    const onPulse = vi.fn();
    render(
      <CornerPulseFrame
        actionLabel="GO"
        ariaLabel="Run"
        hint="Custom hint"
        kicker="CUSTOM"
        onPulse={onPulse}
      >
        <span>GO</span>
      </CornerPulseFrame>,
    );
    expect(screen.getByText("CUSTOM")).toBeInTheDocument();
    expect(screen.getByText("Custom hint")).toBeInTheDocument();
    const button = screen.getByRole("button", { name: "Run" });
    await user.click(button);
    expect(onPulse).toHaveBeenCalledWith(1);
    expect(screen.getByText("GO")).toBeInTheDocument();
  });
});

describe("specimen feedback English defaults", () => {
  it("renders English labels through the provider", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <MechanicalFlag />
        <FocusBracketTracker />
        <SlideUnlockBar />
        <ComboClickCounter />
        <CornerPulseFrame />
      </I484Provider>,
    );

    expect(
      screen.getByRole("button", { name: /Current state is IDLE \(Idle\)/u }),
    ).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Tools" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Slide right to confirm" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "0 TAP COMBO — Tap to build combo" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "PING — Run action" })).toBeInTheDocument();
    expect(screen.getByText("Total 0 taps / resets after 1.6s")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
