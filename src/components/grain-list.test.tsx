import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionConfig } from "motion/react";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { GrainList, GrainListItem } from "./grain-list.tsx";
import { SwipeDismissCard } from "./signature-surfaces.tsx";

const COMPONENT_DIR = dirname(fileURLToPath(import.meta.url));

function readComponentFile(fileName: string): string {
  return readFileSync(join(COMPONENT_DIR, fileName), "utf8");
}

type AnimationOverrides = Partial<Omit<Animation, "finished">> & {
  finished?: Promise<unknown>;
};

function createAnimation(overrides: AnimationOverrides = {}): Animation {
  return {
    addEventListener: vi.fn(),
    cancel: vi.fn(),
    finish: vi.fn(),
    finished: Promise.resolve(),
    pause: vi.fn(),
    play: vi.fn(),
    removeEventListener: vi.fn(),
    ...overrides,
  } as unknown as Animation;
}

function ListHarness() {
  const [items, setItems] = useState([
    { id: "a", label: "Alpha" },
    { id: "b", label: "Beta" },
    { id: "c", label: "Gamma" },
  ]);

  return (
    <div>
      <button
        onClick={() => setItems((previous) => previous.filter((item) => item.id !== "b"))}
        type="button"
      >
        Beta を削除
      </button>
      <button
        onClick={() =>
          setItems((previous) => [
            ...previous,
            { id: "d", label: "Delta" },
            { id: "e", label: "Epsilon" },
          ])
        }
        type="button"
      >
        項目を追加
      </button>
      <GrainList ariaLabel="検証項目">
        {items.map((item) => (
          <GrainListItem key={item.id}>{item.label}</GrainListItem>
        ))}
      </GrainList>
    </div>
  );
}

function ManagedSwipeHarness() {
  const [items, setItems] = useState(["カード A", "カード B"]);

  return (
    <GrainList ariaLabel="解除できるカード">
      {items.map((item) => (
        <GrainListItem key={item}>
          <SwipeDismissCard
            dismissLabel={`${item}を閉じる`}
            managedLayout
            onDismiss={() => setItems((previous) => previous.filter((entry) => entry !== item))}
          >
            {item}
          </SwipeDismissCard>
        </GrainListItem>
      ))}
    </GrainList>
  );
}

describe("GrainList and GrainListItem", () => {
  it("renders semantic ul/li lists with gap tokens, classes and accessible names", async () => {
    const { container } = render(
      <GrainList ariaLabel="指摘一覧" as="ul" className="custom-list" gap="md">
        <GrainListItem as="li" className="custom-item" key="alpha">
          Alpha
        </GrainListItem>
        <GrainListItem as="li" key="beta">
          Beta
        </GrainListItem>
      </GrainList>,
    );

    const list = screen.getByRole("list", { name: "指摘一覧" });
    expect(list.tagName).toBe("UL");
    expect(list).toHaveClass("grainList", "custom-list");
    expect(list.style.getPropertyValue("--i484-grain-list-gap")).toBe("var(--i484-space-3)");

    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]?.tagName).toBe("LI");
    expect(items[0]).toHaveClass("grainListItem", "custom-item");
    expect(items[1]).toHaveTextContent("Beta");
    await expectNoAxeViolations(container);
  });

  it("defaults to a div list, supports ol and maps sm/lg gaps", async () => {
    const { container, rerender } = render(
      <GrainList ariaLabel="メモ">
        <GrainListItem>既定</GrainListItem>
      </GrainList>,
    );

    const divList = screen.getByRole("list", { name: "メモ" });
    expect(divList.tagName).toBe("DIV");
    expect(divList.style.getPropertyValue("--i484-grain-list-gap")).toBe("var(--i484-space-2)");
    expect(screen.getByRole("listitem")).toHaveTextContent("既定");
    await expectNoAxeViolations(container);

    rerender(
      <GrainList ariaLabel="手順" as="ol" gap="lg">
        <GrainListItem as="li">一</GrainListItem>
      </GrainList>,
    );
    const orderedList = screen.getByRole("list", { name: "手順" });
    expect(orderedList.tagName).toBe("OL");
    expect(orderedList.style.getPropertyValue("--i484-grain-list-gap")).toBe("var(--i484-space-4)");
    expect(within(orderedList).getByRole("listitem").tagName).toBe("LI");

    rerender(
      <GrainList gap="lg">
        <GrainListItem>ラベルなし</GrainListItem>
      </GrainList>,
    );
    expect(container.firstElementChild).not.toHaveAttribute("role");
    expect(container.firstElementChild).not.toHaveAttribute("aria-label");
  });

  it("keeps remaining items stable when items are removed and added", async () => {
    const user = userEvent.setup();
    render(<ListHarness />);

    expect(screen.getByRole("list", { name: "検証項目" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);

    await user.click(screen.getByRole("button", { name: "Beta を削除" }));
    await waitFor(() => {
      expect(screen.queryByText("Beta")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByText("Gamma")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "項目を追加" }));
    expect(await screen.findByText("Delta")).toBeInTheDocument();
    expect(screen.getByText("Epsilon")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getAllByRole("listitem")).toHaveLength(4);
    });
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Alpha",
      "Gamma",
      "Delta",
      "Epsilon",
    ]);
  });

  it("respects MotionConfig reducedMotion and never declares will-change", async () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <GrainList as="ul" gap="sm">
          <GrainListItem as="li">静かな項目</GrainListItem>
        </GrainList>
      </MotionConfig>,
    );

    expect(screen.getByText("静かな項目")).toBeInTheDocument();
    expect(container.querySelector("[style*='will-change']")).toBeNull();
    const css = readComponentFile("grain-list.module.css");
    const source = readComponentFile("grain-list.tsx");
    expect(css).not.toMatch(/will-change/u);
    expect(source).not.toMatch(/will-change|willChange/u);
    await expectNoAxeViolations(container);
  });

  it("forwards refs to the rendered item so popLayout can measure exiting rows", () => {
    const divRef = createRef<HTMLDivElement>();
    const { rerender } = render(<GrainListItem ref={divRef}>項目</GrainListItem>);
    expect(divRef.current).toBeInstanceOf(HTMLDivElement);
    expect(divRef.current).toHaveTextContent("項目");

    const liRef = createRef<HTMLLIElement>();
    rerender(
      <GrainList as="ul">
        <GrainListItem as="li" key="item" ref={liRef}>
          項目
        </GrainListItem>
      </GrainList>,
    );
    expect(liRef.current).toBeInstanceOf(HTMLLIElement);
    expect(liRef.current).toHaveTextContent("項目");
  });
});

describe("SwipeDismissCard managedLayout", () => {
  it("waits for the phase-one swipe-out and skips the manual collapse animation", async () => {
    const animateMock = vi.mocked(Element.prototype.animate);
    animateMock.mockClear();
    let finishPhaseOne: (() => void) | undefined;
    const finished = new Promise<void>((resolve) => {
      finishPhaseOne = resolve;
    });
    animateMock.mockImplementationOnce(() =>
      createAnimation({
        finished,
      }),
    );

    const onDismiss = vi.fn();
    const { container } = render(
      <SwipeDismissCard managedLayout onDismiss={onDismiss}>
        お知らせ
      </SwipeDismissCard>,
    );
    expect(container.querySelector(".swipeSlot")).toHaveClass("swipeSlotManaged");

    await userEvent.click(screen.getByRole("button", { name: "完了" }));
    expect(animateMock).toHaveBeenCalledTimes(1);
    const collapseCalls = animateMock.mock.calls.filter((call) => {
      const keyframes = call[0] as Array<Record<string, unknown>> | undefined;
      return Array.isArray(keyframes) && keyframes.some((frame) => "height" in frame);
    });
    expect(collapseCalls).toHaveLength(0);
    expect(onDismiss).not.toHaveBeenCalled();

    act(() => {
      finishPhaseOne?.();
    });
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));
    expect(animateMock).toHaveBeenCalledTimes(1);
  });

  it("keeps the legacy manual collapse path when managedLayout is false", async () => {
    const animateMock = vi.mocked(Element.prototype.animate);
    animateMock.mockClear();
    const onDismiss = vi.fn();
    const { container } = render(
      <SwipeDismissCard onDismiss={onDismiss}>お知らせ</SwipeDismissCard>,
    );
    expect(container.querySelector(".swipeSlot")).not.toHaveClass("swipeSlotManaged");

    await userEvent.click(screen.getByRole("button", { name: "完了" }));
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));
    const collapseCalls = animateMock.mock.calls.filter((call) => {
      const keyframes = call[0] as Array<Record<string, unknown>> | undefined;
      return Array.isArray(keyframes) && keyframes.some((frame) => "height" in frame);
    });
    expect(collapseCalls.length).toBeGreaterThan(0);
  });

  it("removes a managed swipe card from a GrainList without a height snap", async () => {
    const user = userEvent.setup();
    const { container } = render(<ManagedSwipeHarness />);
    expect(container.querySelectorAll(".swipeSlotManaged")).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "カード Aを閉じる" }));
    await waitFor(() => {
      expect(screen.queryByText("カード A")).not.toBeInTheDocument();
    });
    expect(screen.getByText("カード B")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("removes the extra swipeSlot margin only in managed mode", () => {
    const css = readComponentFile("signature-grains.module.css");
    const match = /\.swipeSlotManaged\s*\{([^}]*)\}/u.exec(css);
    expect(match?.[1]).toContain("margin-bottom: 0");
  });
});
