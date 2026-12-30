import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import {
  getI484AccentDef,
  I484_DEFAULT_ACCENT,
  I484_NEUTRAL_ACCENT,
  I484_PALETTE,
  isI484AccentId,
  isI484PigmentId,
} from "../tokens/palette.ts";
import { I484Art } from "./art.tsx";
import { I484Provider, useI484Theme } from "./provider.tsx";
import { CameraStage } from "./slide-stage.tsx";
import { AccentPicker, ThemeControls } from "./structure.tsx";
import { SwatchStrip } from "./swatch-strip.tsx";
import { PigmentPicker, ThemeBar } from "./theme-controls.tsx";

const shu = I484_PALETTE.find((item) => item.id === "shu")!;
const ai = I484_PALETTE.find((item) => item.id === "ai")!;
const haicha = I484_PALETTE.find((item) => item.id === "haicha")!;

describe("palette accent ids", () => {
  it("keeps I484_PALETTE to the 12 chromatic pigments and exposes black as a neutral accent", () => {
    expect(I484_PALETTE).toHaveLength(12);
    expect(I484_PALETTE.every((item) => isI484PigmentId(item.id))).toBe(true);
    expect(isI484PigmentId("black")).toBe(false);
    expect(isI484AccentId("black")).toBe(true);
    for (const item of I484_PALETTE) {
      expect(isI484PigmentId(item.id)).toBe(true);
      expect(isI484AccentId(item.id)).toBe(true);
    }
    expect(I484_DEFAULT_ACCENT).toBe("#000000");
    expect(I484_NEUTRAL_ACCENT).toMatchObject({
      id: "black",
      name: "黒",
      hex: "#000000",
      ink: "#FFFFFF",
      highLightness: false,
      group: "neutral",
    });
    expect(getI484AccentDef("black")).toBe(I484_NEUTRAL_ACCENT);
    expect(getI484AccentDef("ai")).toMatchObject({ id: "ai", name: "藍", hex: "#255091" });
  });
});

const initialRoot = {
  dataset: { ...document.documentElement.dataset },
  dir: document.documentElement.getAttribute("dir"),
  lang: document.documentElement.getAttribute("lang"),
};

const syncedDatasetKeys = [
  "i484Accent",
  "i484HighLightness",
  "i484Print",
  "i484ReducedMotion",
  "i484Soaking",
  "i484Theme",
  "i484Transition",
];

afterEach(() => {
  const root = document.documentElement;
  for (const key of syncedDatasetKeys) {
    if (key in initialRoot.dataset) {
      const original = initialRoot.dataset[key as keyof typeof initialRoot.dataset];
      if (original !== undefined) {
        root.dataset[key] = original;
      }
    } else {
      delete root.dataset[key];
    }
  }
  if (initialRoot.lang === null) {
    root.removeAttribute("lang");
  } else {
    root.setAttribute("lang", initialRoot.lang);
  }
  if (initialRoot.dir === null) {
    root.removeAttribute("dir");
  } else {
    root.setAttribute("dir", initialRoot.dir);
  }
  for (const property of [
    "--_i484-accent-src",
    "--_i484-accent-ink-src",
    "--_i484-accent-hl",
    "--i484-vt-x",
    "--i484-vt-y",
    "--i484-vt-r",
  ]) {
    root.style.removeProperty(property);
  }
});

function ThemeProbe() {
  const { accent, setAccent, setTheme, theme } = useI484Theme();
  return (
    <div>
      <output data-testid="theme-probe">{`${theme}:${accent}`}</output>
      <button onClick={() => setTheme(theme === "light" ? "dark" : "light")} type="button">
        テーマ切替
      </button>
      <button onClick={() => setAccent("shu")} type="button">
        朱へ
      </button>
      <button onClick={() => setAccent("black")} type="button">
        黒IDへ
      </button>
      <button onClick={() => setAccent("#000000")} type="button">
        無彩の黒へ
      </button>
    </div>
  );
}

describe("I484Provider theme context", () => {
  it("defaults to neutral black accent and mirrors uncontrolled theme/accent to documentElement", async () => {
    const user = userEvent.setup();
    const onAccentChange = vi.fn();
    const onThemeChange = vi.fn();
    const { container } = render(
      <I484Provider
        defaultTheme="light"
        onAccentChange={onAccentChange}
        onThemeChange={onThemeChange}
      >
        <ThemeProbe />
      </I484Provider>,
    );
    const root = document.documentElement;
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("light:#000000");
    expect(root).toHaveAttribute("lang", "ja");
    expect(root).toHaveAttribute("dir", "ltr");
    expect(root.dataset.i484Theme).toBe("light");
    expect(root.dataset.i484Accent).toBeUndefined();
    expect(root.style.getPropertyValue("--_i484-accent-src")).toBe("");

    await user.click(screen.getByRole("button", { name: "テーマ切替" }));
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:#000000");
    expect(onThemeChange).toHaveBeenLastCalledWith("dark");
    expect(root.dataset.i484Theme).toBe("dark");

    await user.click(screen.getByRole("button", { name: "朱へ" }));
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:shu");
    expect(onAccentChange).toHaveBeenLastCalledWith("shu");
    expect(root.dataset.i484Accent).toBe("shu");

    await user.click(screen.getByRole("button", { name: "無彩の黒へ" }));
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:#000000");
    expect(root.dataset.i484Accent).toBeUndefined();
    expect(root.style.getPropertyValue("--_i484-accent-src")).toBe("");

    await user.click(screen.getByRole("button", { name: "黒IDへ" }));
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:black");
    expect(onAccentChange).toHaveBeenLastCalledWith("black");
    expect(root.dataset.i484Accent).toBe("black");

    await user.click(screen.getByRole("button", { name: "無彩の黒へ" }));
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:#000000");
    expect(root.dataset.i484Accent).toBeUndefined();
    await expectNoAxeViolations(container);
  });

  it('handles explicit accent="black" with and without document sync', () => {
    const { rerender, container } = render(
      <I484Provider accent="black" syncDocument={false} theme="dark">
        <ThemeProbe />
      </I484Provider>,
    );
    const providerRoot = container.querySelector(".i484-root");
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:black");
    expect(providerRoot).toHaveAttribute("data-i484-accent", "black");
    expect(providerRoot).toHaveAttribute("data-i484-theme", "dark");

    rerender(
      <I484Provider accent="black" theme="light">
        <ThemeProbe />
      </I484Provider>,
    );
    expect(document.documentElement.dataset.i484Accent).toBe("black");
    expect(document.documentElement.dataset.i484Theme).toBe("light");
  });

  it("keeps controlled values until props change while notifying callbacks", async () => {
    const user = userEvent.setup();
    const onAccentChange = vi.fn();
    const onThemeChange = vi.fn();
    const { rerender } = render(
      <I484Provider
        accent="ai"
        onAccentChange={onAccentChange}
        onThemeChange={onThemeChange}
        theme="light"
      >
        <ThemeProbe />
      </I484Provider>,
    );
    const root = document.documentElement;
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("light:ai");

    await user.click(screen.getByRole("button", { name: "テーマ切替" }));
    await user.click(screen.getByRole("button", { name: "朱へ" }));
    expect(onThemeChange).toHaveBeenLastCalledWith("dark");
    expect(onAccentChange).toHaveBeenLastCalledWith("shu");
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("light:ai");
    expect(root.dataset.i484Theme).toBe("light");
    expect(root.dataset.i484Accent).toBe("ai");

    rerender(
      <I484Provider
        accent="shu"
        onAccentChange={onAccentChange}
        onThemeChange={onThemeChange}
        theme="dark"
      >
        <ThemeProbe />
      </I484Provider>,
    );
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:shu");
    expect(root.dataset.i484Theme).toBe("dark");
    expect(root.dataset.i484Accent).toBe("shu");
  });

  it("syncs locale and direction and can opt out with syncDocument=false", () => {
    const { container } = render(
      <I484Provider locale="en" syncDocument={false} theme="dark">
        <ThemeProbe />
      </I484Provider>,
    );
    const root = document.documentElement;
    expect(root.dataset.i484Theme).toBeUndefined();
    const providerRoot = container.querySelector(".i484-root");
    expect(providerRoot).toHaveAttribute("lang", "en");
    expect(providerRoot).toHaveAttribute("dir", "ltr");
    expect(providerRoot).toHaveAttribute("data-i484-theme", "dark");
    expect(providerRoot?.getAttributeNames().some((name) => name.includes("tint"))).toBe(false);
  });
});

describe("AccentPicker and PigmentPicker", () => {
  it("AccentPicker renders neutral black plus 12 pigments with aria-pressed and click selection", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<AccentPicker onValueChange={onValueChange} showHex value="ai" />);
    const group = screen.getByRole("group", { name: "和顔料アクセント" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons).toHaveLength(13);
    expect(buttons[0]).toHaveAttribute("data-i484-accent", "black");
    expect(buttons[0]).toHaveAttribute("aria-pressed", "false");
    expect(I484_PALETTE).toHaveLength(12);
    expect(I484_PALETTE[0]).toMatchObject({
      id: "shu",
      name: "朱",
      hex: "#C23B2B",
      ink: "#FFFFFF",
    });
    expect(within(group).getByRole("button", { name: new RegExp(`^${ai.name}`) })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(group).getByRole("button", { name: new RegExp(`^${shu.name}`) })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await user.click(within(group).getByRole("button", { name: new RegExp(`^${shu.name}`) }));
    expect(onValueChange).toHaveBeenCalledWith("shu");
    await user.click(within(group).getByRole("button", { name: /^黒/ }));
    expect(onValueChange).toHaveBeenLastCalledWith("black");
    await expectNoAxeViolations(container);
  });

  it("AccentPicker marks black active when value is black", () => {
    render(<AccentPicker onValueChange={vi.fn()} value="black" />);
    const group = screen.getByRole("group", { name: "和顔料アクセント" });
    expect(within(group).getByRole("button", { name: "黒" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("PigmentPicker renders standalone neutral black plus 12 matte Japanese pigments", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <PigmentPicker ariaLabel="アクセント" onChange={onChange} value="ai" />,
    );
    const group = screen.getByRole("group", { name: "アクセント" });
    expect(within(group).getAllByRole("button")).toHaveLength(13);
    const buttons = within(group).getAllByRole("button");
    expect(buttons[0]).toHaveAccessibleName("黒（無彩）（#000000）");
    expect(buttons[0]).toHaveAttribute("aria-pressed", "false");
    expect(within(group).getByRole("button", { name: `${ai.name}（${ai.hex}）` })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(within(group).getByRole("button", { name: `${shu.name}（${shu.hex}）` }));
    expect(onChange).toHaveBeenCalledWith("shu", {
      clientX: expect.any(Number),
      clientY: expect.any(Number),
    });

    await user.click(buttons[0] as HTMLElement);
    expect(onChange).toHaveBeenLastCalledWith("#000000", {
      clientX: expect.any(Number),
      clientY: expect.any(Number),
    });
    await expectNoAxeViolations(container);
  });

  it.each([I484_DEFAULT_ACCENT, "black"] as const)(
    "treats neutral black (%s) as the active standalone swatch",
    async (value) => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(
        <PigmentPicker ariaLabel="アクセント" onChange={onChange} value={value} />,
      );
      const group = screen.getByRole("group", { name: "アクセント" });
      const neutralButton = within(group).getByRole("button", {
        name: "黒（無彩）（#000000）",
      });
      expect(neutralButton).toHaveAttribute("aria-pressed", "true");
      await user.click(neutralButton);
      expect(onChange).toHaveBeenCalledWith("#000000", {
        clientX: expect.any(Number),
        clientY: expect.any(Number),
      });
      await expectNoAxeViolations(container);
    },
  );
});

describe("ThemeBar and ThemeControls", () => {
  it("ThemeBar exposes theme, neutral black and 12 pigments without a density control", async () => {
    const user = userEvent.setup();
    const onAccentChange = vi.fn();
    const onThemeChange = vi.fn();
    const { container } = render(
      <ThemeBar
        accent="ai"
        onAccentChange={onAccentChange}
        onThemeChange={onThemeChange}
        theme="light"
      />,
    );
    expect(
      screen.getByRole("region", { name: "i484 テーマ・和顔料コントロール" }),
    ).toBeInTheDocument();
    const themeGroup = screen.getByRole("group", { name: "土台テーマ" });
    expect(within(themeGroup).getByRole("button", { name: "ライト" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(within(themeGroup).getByRole("button", { name: "ダーク" }));
    expect(onThemeChange).toHaveBeenCalledWith("dark");
    expect(screen.queryByRole("group", { name: "色寄せ濃度" })).not.toBeInTheDocument();

    const pigmentGroup = screen.getByRole("group", { name: "和顔料アクセント選択" });
    expect(within(pigmentGroup).getAllByRole("button")).toHaveLength(13);
    await user.click(within(pigmentGroup).getByRole("button", { name: "黒（無彩）（#000000）" }));
    expect(onAccentChange).toHaveBeenCalledWith("#000000");
    await user.click(
      within(pigmentGroup).getByRole("button", { name: `${shu.name}（${shu.hex}）` }),
    );
    expect(onAccentChange).toHaveBeenCalledWith("shu");
    await expectNoAxeViolations(container);
  });

  it("ThemeBar supports an ariaLabel override", () => {
    render(
      <ThemeBar
        accent="ai"
        ariaLabel="カスタムテーマ操作"
        onAccentChange={vi.fn()}
        onThemeChange={vi.fn()}
        theme="light"
      />,
    );
    expect(screen.getByRole("region", { name: "カスタムテーマ操作" })).toBeInTheDocument();
  });

  it("ThemeControls switches theme, black and accent", async () => {
    const user = userEvent.setup();
    const onAccentChange = vi.fn();
    const onThemeChange = vi.fn();
    const { container } = render(
      <ThemeControls
        accent="ai"
        onAccentChange={onAccentChange}
        onThemeChange={onThemeChange}
        theme="light"
      />,
    );
    await user.click(screen.getByRole("button", { name: "ダーク" }));
    expect(onThemeChange).toHaveBeenCalledWith("dark");
    await user.click(screen.getByRole("button", { name: "黒" }));
    expect(onAccentChange).toHaveBeenCalledWith("black");
    await user.click(screen.getByRole("button", { name: shu.name }));
    expect(onAccentChange).toHaveBeenCalledWith("shu");
    await expectNoAxeViolations(container);
  });
});

describe("SwatchStrip", () => {
  it("includes neutral black first with a divider before the 12 pigments", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<SwatchStrip onValueChange={onValueChange} value="black" />);
    const group = screen.getByRole("group", { name: "和顔料パレット" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons).toHaveLength(13);
    expect(buttons[0]).toHaveAccessibleName("黒 (#000000)");
    expect(buttons[0]).toHaveAttribute("aria-pressed", "true");
    expect(buttons[0]).toHaveAttribute("data-i484-accent", "black");
    expect(buttons[1]).toHaveAccessibleName(`${shu.name} (${shu.hex})`);
    expect(group.querySelector(".divider")).not.toBeNull();
    expect(container.querySelector(".infoName")).toHaveTextContent("黒");

    await user.click(buttons[0] as HTMLElement);
    expect(onValueChange).toHaveBeenLastCalledWith("black", expect.anything());
    await expectNoAxeViolations(container);
  });

  it("places black first when explicitly requested alongside pigments", () => {
    render(
      <SwatchStrip
        accents={["ai", "black", "shu"]}
        onValueChange={vi.fn()}
        showActiveName={false}
        value="ai"
      />,
    );
    const group = screen.getByRole("group", { name: "和顔料パレット" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0]).toHaveAccessibleName("黒 (#000000)");
    expect(group.querySelector(".divider")).not.toBeNull();
  });

  it("supports click selection and roving arrow-key navigation", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const accents = ["shu", "ai", "haicha"] as const;
    const { container } = render(
      <SwatchStrip accents={accents} onValueChange={onValueChange} value="ai" />,
    );
    const group = screen.getByRole("group", { name: "和顔料パレット" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0]).toHaveClass("swatch");
    const aiButton = within(group).getByRole("button", { name: `${ai.name} (${ai.hex})` });
    const shuButton = within(group).getByRole("button", { name: `${shu.name} (${shu.hex})` });
    const haichaButton = within(group).getByRole("button", {
      name: `${haicha.name} (${haicha.hex})`,
    });
    expect(aiButton).toHaveAttribute("aria-pressed", "true");
    expect(aiButton).toHaveAttribute("tabindex", "0");
    expect(shuButton).toHaveAttribute("tabindex", "-1");
    expect(container.querySelector(".infoName")).toHaveTextContent(ai.name);

    aiButton.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith("haicha");
    expect(haichaButton).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith("shu");
    expect(shuButton).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(onValueChange).toHaveBeenLastCalledWith("haicha");

    await user.click(shuButton);
    expect(onValueChange).toHaveBeenLastCalledWith("shu", expect.anything());
    await expectNoAxeViolations(container);
  });
});

describe("I484Art sanitized SVG container", () => {
  it("renders sanitized SVG with role img when labeled and hides unlabeled art", async () => {
    const sampleSvg =
      '<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="90" fill="var(--i484-accent)" /></svg>';
    const { container } = render(
      <div>
        <I484Art label="幾何学アート" svg={sampleSvg} />
        <I484Art svg={sampleSvg} />
      </div>,
    );
    const art = screen.getByRole("img", { name: "幾何学アート" });
    expect(art).toHaveAttribute("role", "img");
    expect(art).not.toHaveAttribute("aria-hidden");
    expect(art.querySelector("svg")).not.toBeNull();
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(container.querySelector("[aria-hidden='true'] svg")).not.toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe("CameraStage", () => {
  const stops = [
    { id: "overview", label: "全体", scale: 1, x: 0, y: 0 },
    { id: "detail", label: "詳細", scale: 1.2, x: 40, y: 10 },
    { id: "edge", label: "外周" },
  ];

  it("navigates stops with HUD buttons, dots and keyboard in uncontrolled mode", async () => {
    const user = userEvent.setup();
    const onActiveIndexChange = vi.fn();
    const { container } = render(
      <CameraStage onActiveIndexChange={onActiveIndexChange} stops={stops}>
        <div>ステージ内容</div>
      </CameraStage>,
    );
    const stage = screen.getByRole("region", { name: "カメラステージ: 全体" });
    expect(stage).toHaveAttribute("aria-roledescription", "camera stage");
    expect(screen.getByText("ステージ内容")).toBeInTheDocument();

    const prev = screen.getByRole("button", { name: "前の視点 (←)" });
    const next = screen.getByRole("button", { name: "次の視点 (→)" });
    expect(prev).toBeDisabled();
    expect(next).toBeEnabled();
    expect(screen.getByText("01/03")).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getAllByRole("tab")[0]).toHaveClass("hudDot");
    expect(prev).toHaveClass("hudBtn");

    await user.click(next);
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole("region", { name: "カメラステージ: 詳細" })).toBeInTheDocument();
    expect(screen.getByText("02/03")).toBeInTheDocument();
    expect(screen.getAllByRole("tab")[1]).toHaveAttribute("aria-selected", "true");

    const dots = screen.getAllByRole("tab");
    await user.click(dots[2] as HTMLElement);
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("region", { name: "カメラステージ: 外周" })).toBeInTheDocument();
    expect(next).toBeDisabled();

    await user.click(prev);
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(1);

    stage.focus();
    await user.keyboard("{Home}");
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(0);
    await user.keyboard("{End}");
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(2);
    await user.keyboard("{ArrowLeft}");
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(1);
    await expectNoAxeViolations(container);
  });

  it("respects a controlled activeIndex", async () => {
    const user = userEvent.setup();
    const onActiveIndexChange = vi.fn();
    const { rerender } = render(
      <CameraStage activeIndex={0} onActiveIndexChange={onActiveIndexChange} stops={stops}>
        <div />
      </CameraStage>,
    );
    await user.click(screen.getByRole("button", { name: "次の視点 (→)" }));
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByText("01/03")).toBeInTheDocument();
    rerender(
      <CameraStage activeIndex={1} onActiveIndexChange={onActiveIndexChange} stops={stops}>
        <div />
      </CameraStage>,
    );
    expect(screen.getByText("02/03")).toBeInTheDocument();
  });
});
