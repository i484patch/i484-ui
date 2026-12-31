import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useCompletionEcho } from "./completion-echo.ts";
import { useInputModality } from "./input-modality.ts";

function EchoProbe({ maxEchoes = 1 }: { maxEchoes?: number }) {
  const targetRef = useRef<HTMLButtonElement | null>(null);
  const echo = useCompletionEcho(targetRef, { maxEchoes, cleanupMs: 200 });
  return (
    <div>
      <button
        onClick={() => {
          echo.trigger();
        }}
        ref={targetRef}
        type="button"
      >
        trigger
      </button>
      <span data-testid="active">{String(echo.active)}</span>
      {echo.echoes.map((key) => (
        <span
          data-key={key}
          data-testid="echo"
          key={key}
          onAnimationEnd={() => echo.handleAnimationEnd(key)}
        />
      ))}
    </div>
  );
}

describe("useCompletionEcho", () => {
  afterEach(() => {
    vi.useRealTimers();
    delete document.documentElement.dataset.i484ReducedMotion;
  });

  it("fires single-shot echoes, cleans up on animation end and caps stacked echoes", () => {
    const { container } = render(<EchoProbe maxEchoes={3} />);
    const button = screen.getByRole("button", { name: "trigger" });
    fireEvent.click(button);
    expect(screen.getAllByTestId("echo")).toHaveLength(1);
    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.click(button);
    expect(screen.getAllByTestId("echo")).toHaveLength(3);
    const first = container.querySelector('[data-testid="echo"]') as Element;
    fireEvent.animationEnd(first);
    expect(screen.getAllByTestId("echo")).toHaveLength(2);
  });

  it("cleans up on the fallback timeout and suppresses echoes under reduced motion", () => {
    vi.useFakeTimers();
    render(<EchoProbe />);
    const button = screen.getByRole("button", { name: "trigger" });
    fireEvent.click(button);
    expect(screen.getAllByTestId("echo")).toHaveLength(1);
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.queryByTestId("echo")).toBeNull();

    document.documentElement.dataset.i484ReducedMotion = "true";
    fireEvent.click(button);
    expect(screen.queryByTestId("echo")).toBeNull();
  });
});

describe("useInputModality", () => {
  it("tracks keyboard instant vs pointer glide modality", () => {
    const { result } = renderHook(() => useInputModality());
    expect(result.current.modality).toBe("pointer");
    expect(result.current.instant).toBe(false);

    act(() => {
      result.current.markKeyboard();
    });
    expect(result.current.instant).toBe(true);
    expect(result.current.readModality()).toBe("keyboard");

    act(() => {
      result.current.containerProps.onPointerDownCapture();
    });
    expect(result.current.modality).toBe("pointer");
    expect(result.current.instant).toBe(false);
  });
});
