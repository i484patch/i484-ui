import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { ThumbBloomAction, type ThumbBloomItem } from "./signature-surfaces.tsx";

const ITEMS: readonly ThumbBloomItem[] = [
  { icon: <span>camera</span>, id: "camera", label: "写真", onSelect: () => {} },
  { icon: <span>copy</span>, id: "copy", label: "コピー", onSelect: () => {} },
  { icon: <span>send</span>, id: "send", label: "送信", onSelect: () => {} },
];

describe("ThumbBloomAction", () => {
  afterEach(() => {
    vi.useRealTimers();
    delete document.documentElement.dataset.i484ReducedMotion;
  });

  it("rolls cubes out from the trigger origin at a 35ms stagger and exits after 110ms", () => {
    vi.useFakeTimers();
    const { container } = render(<ThumbBloomAction items={ITEMS} />);
    const trigger = screen.getByRole("button", { name: "アクションを展開" });

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const first = screen.getByRole("button", { name: "写真" });
    const middle = screen.getByRole("button", { name: "コピー" });
    const last = screen.getByRole("button", { name: "送信" });
    expect(first).toHaveClass("bloomPetal");
    expect(first).toHaveStyle({ "--i484-i": "0" });
    expect(middle).toHaveStyle({ "--i484-i": "1" });
    expect(last).toHaveStyle({ "--i484-i": "2" });
    expect(first.style.getPropertyValue("--bloom-roll-start")).toBe("90deg");
    expect(middle.style.getPropertyValue("--bloom-roll-start")).toBe("-90deg");
    expect(last.style.getPropertyValue("--bloom-roll-start")).toBe("-90deg");
    expect(first.style.getPropertyValue("--bloom-ox")).not.toBe("0px");
    expect(last.style.getPropertyValue("--bloom-ox")).not.toBe("0px");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(first).toHaveClass("bloomPetalClosing");
    expect(first).toBeDisabled();
    expect(first).toHaveAttribute("aria-hidden", "true");

    act(() => {
      vi.advanceTimersByTime(109);
    });
    expect(container.querySelector('button[title="写真"]')).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(container.querySelector('button[title="写真"]')).toBeNull();
  });

  it("passes axe when open", async () => {
    const { container } = render(<ThumbBloomAction items={ITEMS} />);
    fireEvent.click(screen.getByRole("button", { name: "アクションを展開" }));
    await expectNoAxeViolations(container);
  });

  it("closes on Escape and returns focus to the trigger", () => {
    vi.useFakeTimers();
    render(<ThumbBloomAction items={ITEMS} />);
    const trigger = screen.getByRole("button", { name: "アクションを展開" });

    fireEvent.click(trigger);
    const first = screen.getByRole("button", { name: "写真" });
    first.focus();
    fireEvent.keyDown(first, { key: "Escape" });

    expect(trigger).toHaveFocus();
    act(() => {
      vi.advanceTimersByTime(110);
    });
    expect(screen.queryByRole("button", { name: "写真" })).toBeNull();
  });

  it("shows and hides instantly at 0deg under reduced motion", () => {
    document.documentElement.dataset.i484ReducedMotion = "true";
    render(<ThumbBloomAction items={ITEMS} />);
    const trigger = screen.getByRole("button", { name: "アクションを展開" });

    fireEvent.click(trigger);
    const first = screen.getByRole("button", { name: "写真" });
    expect(first).toHaveClass("bloomPetalReduced");
    expect(first).not.toHaveClass("bloomPetalClosing");

    fireEvent.click(trigger);
    expect(screen.queryByRole("button", { name: "写真" })).toBeNull();
  });
});
