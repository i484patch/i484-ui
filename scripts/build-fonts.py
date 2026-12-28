"""Validate and describe the self-hosted i484-ui v2 web fonts.

The package bundles pre-built WOFF2 subsets (committed in src/fonts/):
- Source Han Sans JP Heavy (SIL OFL 1.1) — heading
- M PLUS Rounded 1c Medium/Bold (SIL OFL 1.1) — numeric / mono accent
Body copy uses the system Japanese gothic stack (YuGothic / Yu Gothic /
Hiragino Kaku Gothic ProN / Hiragino Sans / Noto Sans JP).

This helper only verifies the assets and writes src/fonts/fonts.css so the
font-face declarations stay in sync with the bundled files. To refresh the
subsets, replace the WOFF2 files from their upstream OFL sources and keep the
license notes in this directory.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONT_DIR = ROOT / "src" / "fonts"

REQUIRED = [
    "SourceHanSansJP-Heavy.woff2",
    "MPLUSRounded1c-Medium.woff2",
    "MPLUSRounded1c-Bold.woff2",
    "SourceHanSans-LICENSE.txt",
    "OFL-MPLUSRounded1c.txt",
    "README.md",
]

CSS = """/* ============================================================================
 * i484-ui / fonts.css (optional)
 * Heading: Source Han Sans JP Heavy (SIL OFL 1.1) — self-hosted subset
 *   from Source Han Sans JP v2.005R (Copyright 2014-2025 Adobe).
 *   See ./SourceHanSans-LICENSE.txt.
 * Numeric / mono accent: M PLUS Rounded 1c Medium 500 / Bold 700
 *   (SIL OFL 1.1, M+ FONTS PROJECT). See ./OFL-MPLUSRounded1c.txt.
 * Body: system Japanese gothic stack (YuGothic / Yu Gothic /
 *   Hiragino Kaku Gothic ProN / Hiragino Sans / Noto Sans JP).
 * ============================================================================ */

@font-face {
  font-family: "Source Han Sans JP Heavy";
  font-style: normal;
  font-weight: 400 900;
  font-display: swap;
  src: url("./SourceHanSansJP-Heavy.woff2") format("woff2");
}

@font-face {
  font-family: "M PLUS Rounded 1c";
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url("./MPLUSRounded1c-Medium.woff2") format("woff2");
}

@font-face {
  font-family: "M PLUS Rounded 1c";
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url("./MPLUSRounded1c-Bold.woff2") format("woff2");
}
"""


def main() -> None:
    missing = [name for name in REQUIRED if not (FONT_DIR / name).exists()]
    if missing:
        raise SystemExit(f"Missing font assets in {FONT_DIR}: {', '.join(missing)}")
    (FONT_DIR / "fonts.css").write_text(CSS, encoding="utf-8")
    print("fonts.css written; all v2 font assets verified")


if __name__ == "__main__":
    main()
