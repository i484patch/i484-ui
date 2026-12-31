import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { ArtFrame } from "./art-frame.tsx";
import { ChapterOpener, Colophon } from "./monograph.tsx";
import { I484Provider } from "./provider.tsx";

describe("ChapterOpener", () => {
  it("renders the 01 / CHAPTER eyebrow, title, lead, actions and visual plate", async () => {
    const { container } = render(
      <ChapterOpener
        actions={<button type="button">章を読む</button>}
        chapter="01"
        lead={<p>紙面の骨格を整えるモノグラフの導入文。</p>}
        title="紙の文法"
        visual={<span data-testid="plate">PLATE</span>}
      />,
    );

    expect(screen.getByText("01 / CHAPTER")).toBeInTheDocument();
    const heading = screen.getByRole("heading", { level: 2, name: "紙の文法" });
    expect(heading).toBeInTheDocument();
    expect(screen.getByText("紙面の骨格を整えるモノグラフの導入文。")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "章を読む" })).toBeInTheDocument();
    expect(screen.getByTestId("plate")).toBeInTheDocument();
    const region = container.querySelector("section");
    expect(region).toHaveAttribute("aria-labelledby", heading.id);
    await expectNoAxeViolations(container);
  });

  it("supports English i18n defaults, custom labels, heading levels and omits an empty visual slot", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <ChapterOpener
          as="article"
          chapter="02"
          headingLevel={3}
          label="ESSAY"
          lead="Monograph lead."
          title="Margins and measure"
        />
      </I484Provider>,
    );

    expect(screen.getByText("02 / ESSAY")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Margins and measure" })).toBeVisible();
    expect(container.querySelector("article")).toBeInTheDocument();
    expect(container.querySelector('[data-i484-surface="well"]')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it("uses the English CHAPTER default", () => {
    render(
      <I484Provider locale="en">
        <ChapterOpener chapter="03" title="Colophon chapter" />
      </I484Provider>,
    );
    expect(screen.getByText("03 / CHAPTER")).toBeInTheDocument();
  });
});

describe("Colophon", () => {
  it("renders four labeled columns, crisp values and the optional edition slot", async () => {
    const colophonProps = {
      edition: <span data-testid="edition">ED. 01 / 250</span>,
      medium: "Offset ink on paper",
      project: "Paper Grammar",
      role: "Editorial design",
      year: "2026",
    };
    const { container } = render(<Colophon {...colophonProps} />);

    for (const label of ["Project", "Role", "Year", "Medium"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.getByText("Paper Grammar")).toBeInTheDocument();
    expect(screen.getByText("Editorial design")).toBeInTheDocument();
    expect(screen.getByText("2026")).toBeInTheDocument();
    expect(screen.getByText("Offset ink on paper")).toBeInTheDocument();
    expect(screen.getByTestId("edition")).toBeInTheDocument();
    const band = container.querySelector("section");
    expect(band).toHaveAttribute("aria-label", "書誌情報");
    expect(container.querySelectorAll("dt")).toHaveLength(4);
    expect(container.querySelectorAll("dd")).toHaveLength(4);
    await expectNoAxeViolations(container);
  });

  it("supports footer rendering, custom labels, fallbacks and English aria label", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <Colophon
          as="footer"
          labels={{ project: "Title", role: "Author", year: "Date", medium: "Print" }}
          medium="Risograph"
          project="Atlas"
          year="2025"
        />
      </I484Provider>,
    );

    expect(container.querySelector("footer")).toBeInTheDocument();
    expect(screen.getByText("Title")).toBeInTheDocument();
    expect(screen.getByText("Author")).toBeInTheDocument();
    expect(screen.getByText("Date")).toBeInTheDocument();
    expect(screen.getByText("Print")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("ArtFrame two-tier plate caption", () => {
  it("keeps the legacy single caption bar backward compatible", async () => {
    const { container } = render(
      <ArtFrame caption="標準プレート" plateCode="FIG.01" ratio="16/10">
        <span>media</span>
      </ArtFrame>,
    );

    expect(screen.getByText("FIG.01")).toBeInTheDocument();
    expect(screen.getByText("標準プレート")).toBeInTheDocument();
    expect(container.querySelectorAll(".captionBar")).toHaveLength(1);
    expect(container.querySelectorAll(".captionStack")).toHaveLength(0);
    expect(container.querySelectorAll(".captionMetaRow")).toHaveLength(0);
    await expectNoAxeViolations(container);
  });

  it("renders a museum two-tier caption with detail and meta lines", async () => {
    const { container } = render(
      <ArtFrame
        caption="額装された標本"
        detail="Archival pigment print, 2026"
        mat="gallery"
        meta="Collection of the artist"
        plateCode="FIG. 01"
        ratio="4/3"
      >
        <span>media</span>
      </ArtFrame>,
    );

    expect(screen.getByText("FIG. 01")).toBeInTheDocument();
    expect(screen.getByText("額装された標本")).toBeInTheDocument();
    expect(screen.getByText("Archival pigment print, 2026")).toBeInTheDocument();
    expect(screen.getByText("Collection of the artist")).toBeInTheDocument();
    expect(container.querySelectorAll(".captionStack")).toHaveLength(1);
    expect(container.querySelectorAll(".captionBar")).toHaveLength(1);
    expect(container.querySelectorAll(".captionMetaRow")).toHaveLength(1);
    await expectNoAxeViolations(container);
  });
});
