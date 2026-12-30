import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { I484Provider } from "./provider.tsx";
import {
  HairlineSparkline,
  HeatGrainStrip,
  MechanicalStepper,
  SpecimenMeter,
  TactileNumpad,
  TypographicStampClock,
} from "./specimen-inputs-data.tsx";

afterEach(() => {
  vi.useRealTimers();
});

describe("MechanicalStepper", () => {
  it("supports uncontrolled stepping, hard-stop recoil and the hidden input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <MechanicalStepper defaultValue={7} max={8} min={0} name="qty" onChange={onChange} />,
    );

    expect(screen.getByRole("group", { name: "数値ステッパー" })).toBeInTheDocument();
    expect(screen.getByText("07")).toBeInTheDocument();
    expect(container.querySelector('input[name="qty"]')).toHaveValue("7");

    await user.click(screen.getByRole("button", { name: "1 増やす" }));
    expect(onChange).toHaveBeenCalledWith(8);
    expect(screen.getByText("08")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "1 増やす" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(container.querySelector("[data-recoil]")).toHaveAttribute("data-recoil", "max");

    await expectNoAxeViolations(container);
  });

  it("supports a controlled value and keyboard stepping", async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <MechanicalStepper value={3} min={0} max={5} onChange={onChange} />,
    );

    fireEvent.keyDown(screen.getByRole("button", { name: "1 増やす" }), { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledWith(4);
    expect(screen.getByText("03")).toBeInTheDocument();

    rerender(<MechanicalStepper value={4} min={0} max={5} onChange={onChange} />);
    expect(screen.getByText("04")).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole("button", { name: "1 減らす" }), { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByText("04")).toBeInTheDocument();
  });
});

describe("TactileNumpad", () => {
  it("accepts keypad clicks, keyboard digits, Backspace, clear and submit", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onSubmit = vi.fn();
    const { container } = render(
      <TactileNumpad label="CODE" maxLength={4} onChange={onChange} onSubmit={onSubmit} />,
    );

    expect(screen.getByRole("group", { name: "CODE" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "数字 1" }));
    await user.click(screen.getByRole("button", { name: "数字 2" }));
    expect(onChange).toHaveBeenLastCalledWith("12");
    expect(screen.getByText("12")).toBeInTheDocument();

    const keyOne = screen.getByRole("button", { name: "数字 1" });
    fireEvent.keyDown(keyOne, { key: "3" });
    expect(onChange).toHaveBeenLastCalledWith("123");
    fireEvent.keyDown(keyOne, { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith("12");

    await user.click(screen.getByRole("button", { name: "クリア" }));
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(screen.getByText("0", { selector: "output" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "数字 4" }));
    await user.click(screen.getByRole("button", { name: "数字 5" }));
    await user.click(screen.getByRole("button", { name: "送信" }));
    expect(onSubmit).toHaveBeenCalledWith("45");
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(screen.getByText("45 を送信")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "送信" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(screen.getByText("未入力")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports a controlled value and disabled state", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<TactileNumpad value="5" maxLength={3} onChange={onChange} />);

    await userEvent.click(screen.getByRole("button", { name: "数字 6" }));
    expect(onChange).toHaveBeenCalledWith("56");
    expect(screen.getByText("5", { selector: "output" })).toBeInTheDocument();

    rerender(<TactileNumpad value="56" disabled maxLength={3} onChange={onChange} />);
    expect(screen.getByText("56", { selector: "output" })).toBeInTheDocument();
    const disabledKey = screen.getByRole("button", { name: "数字 7" });
    expect(disabledKey).toBeDisabled();
    fireEvent.keyDown(disabledKey, { key: "8" });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe("SpecimenMeter", () => {
  it("reports target values from presets, steppers and the range slider", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<SpecimenMeter defaultValue={36} onValueChange={onValueChange} />);

    expect(screen.getByText("ピーク保持 36")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "標本メータの値" })).toHaveValue("36");

    await user.click(screen.getByRole("button", { name: "中 46" }));
    expect(onValueChange).toHaveBeenCalledWith(46);

    fireEvent.change(screen.getByRole("slider", { name: "標本メータの値" }), {
      target: { value: "80" },
    });
    expect(onValueChange).toHaveBeenLastCalledWith(80);

    await user.click(screen.getByRole("button", { name: "10 下げる" }));
    expect(onValueChange).toHaveBeenLastCalledWith(70);

    await expectNoAxeViolations(container);
  });

  it("supports controlled values and hiding controls", () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<SpecimenMeter value={20} onValueChange={onValueChange} />);

    fireEvent.change(screen.getByRole("slider", { name: "標本メータの値" }), {
      target: { value: "20" },
    });
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "最大 94" }));
    expect(onValueChange).toHaveBeenCalledWith(94);
    expect(screen.getByRole("slider", { name: "標本メータの値" })).toHaveValue("20");

    rerender(<SpecimenMeter showControls={false} value={20} onValueChange={onValueChange} />);
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "最大 94" })).not.toBeInTheDocument();
  });
});

describe("HairlineSparkline", () => {
  const DATA = [
    { id: "a", label: "A", value: 10 },
    { id: "b", label: "B", value: 20 },
    { id: "c", label: "C", value: 15 },
  ] as const;

  it("pins columns by click and previews hovered/focused columns", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <HairlineSparkline data={DATA} defaultActiveIndex={1} unit="pt" />,
    );

    expect(screen.getByText("B の標本値")).toBeInTheDocument();
    expect(screen.getByText("前月比 +10")).toBeInTheDocument();

    const buttonC = screen.getByRole("button", { name: "C 15pt" });
    await user.click(buttonC);
    expect(buttonC).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("C の標本値")).toBeInTheDocument();
    expect(screen.getByText("前月比 −5")).toBeInTheDocument();

    const buttonA = screen.getByRole("button", { name: "A 10pt" });
    fireEvent.focus(buttonA);
    expect(screen.getByText("A の標本値")).toBeInTheDocument();
    expect(screen.getByText("ホバー")).toBeInTheDocument();
    fireEvent.blur(buttonA);
    expect(screen.getByText("C の標本値")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled activeIndex, empty data and axis scaling", () => {
    const onActiveIndexChange = vi.fn();
    const { rerender } = render(
      <HairlineSparkline activeIndex={0} data={DATA} onActiveIndexChange={onActiveIndexChange} />,
    );
    expect(screen.getByText("A の標本値")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "B 20" }));
    expect(onActiveIndexChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("A の標本値")).toBeInTheDocument();

    rerender(<HairlineSparkline activeIndex={1} data={DATA} />);
    expect(screen.getByText("B の標本値")).toBeInTheDocument();
    expect(screen.getAllByText("20").length).toBeGreaterThanOrEqual(1);

    rerender(<HairlineSparkline data={[]} />);
    expect(screen.getByText("データがありません")).toBeInTheDocument();
  });
});

describe("HeatGrainStrip", () => {
  const ROWS = [
    { id: "r1", label: "行1", values: [0, 1, 2] },
    { id: "r2", label: "行2", values: [2, 1, 0] },
  ] as const;
  const COLUMNS = ["A", "B", "C"] as const;

  it("cycles levels on click and updates totals", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <HeatGrainStrip columns={COLUMNS} maxLevel={2} onChange={onChange} rows={ROWS} />,
    );

    const cell = screen.getByRole("button", { name: "行1 A 墨濃度 0 / 2" });
    await user.click(cell);
    expect(onChange).toHaveBeenCalledWith([
      [1, 1, 2],
      [2, 1, 0],
    ]);
    expect(screen.getByRole("button", { name: "行1 A 墨濃度 1 / 2" })).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("supports controlled values and read-only mode", async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <HeatGrainStrip
        columns={COLUMNS}
        maxLevel={2}
        onChange={onChange}
        rows={ROWS}
        value={[
          [0, 0, 0],
          [0, 0, 0],
        ]}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "行2 C 墨濃度 0 / 2" }));
    expect(onChange).toHaveBeenCalledWith([
      [0, 0, 0],
      [0, 0, 1],
    ]);
    expect(screen.getByRole("button", { name: "行2 C 墨濃度 0 / 2" })).toBeInTheDocument();

    rerender(
      <HeatGrainStrip
        columns={COLUMNS}
        interactive={false}
        maxLevel={2}
        onChange={onChange}
        rows={ROWS}
      />,
    );
    expect(screen.getByRole("button", { name: /行1 A 墨濃度/ })).toBeDisabled();
  });
});

describe("TypographicStampClock", () => {
  const FIXED = new Date(2026, 0, 15, 9, 41, 7);

  it("renders the fixed time and captures stamped snapshots", async () => {
    const user = userEvent.setup();
    const onStamp = vi.fn();
    const { container } = render(
      <TypographicStampClock live={false} now={FIXED} onStamp={onStamp} />,
    );

    expect(screen.getByText("2026.01.15")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "現在時刻 09:41:07" })).toBeInTheDocument();
    expect(screen.getByText("09")).toBeInTheDocument();
    expect(screen.getByText("41")).toBeInTheDocument();
    expect(screen.getByText("07")).toBeInTheDocument();
    expect(screen.getByText(/未刻印/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "現在時刻を刻印" }));
    expect(onStamp).toHaveBeenCalledWith(FIXED);
    expect(screen.getByText("No. 001")).toBeInTheDocument();
    expect(screen.getByText("2026.01.15 09:41:07")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "現在時刻を刻印" }));
    expect(screen.getByText("No. 002")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("ticks the live clock every second and hides snapshots when requested", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 15, 9, 41, 7));
    const { unmount } = render(<TypographicStampClock live showSnapshot={false} />);

    expect(screen.getByText("07")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText("08")).toBeInTheDocument();
    expect(screen.queryByText(/未刻印/)).not.toBeInTheDocument();
    unmount();
  });
});

describe("specimen inputs and data English defaults", () => {
  it("renders English labels through the provider", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <MechanicalStepper value={1} onChange={vi.fn()} />
        <TactileNumpad />
      </I484Provider>,
    );

    expect(screen.getByRole("group", { name: "Numeric stepper" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Increase by 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Digit 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Submit" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
