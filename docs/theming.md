# Theming — `@i484patch/i484-ui`

## Model

- **2 neutral base themes**: `light` / `dark` (`data-i484-theme`)
- **12 Japanese matte pigments**: `shu` 朱, `koubai` 紅梅, `kaki` 柿, `oudo` 黄土, `kihada` 黄蘗,
  `wakakusa` 若草, `fukamidori` 深緑, `seiji` 青磁, `asagi` 浅葱, `ai` 藍, `fujizumi` 藤墨,
  `haicha` 灰茶 (`data-i484-accent` / `accent` prop)
- **Default accent**: standalone neutral black `#000000` in light mode with `#FFFFFF` ink; it flips
  to `#FFFFFF` with `#000000` ink in dark mode. It is not one of the 12 pigments. Pigments are solid
  matte, never pastel surface tints. v2 uses neutral surfaces only; the legacy five-step density
  presets are removed.
- **Neutral accent id**: `"black"` (`I484_NEUTRAL_ACCENT` / `data-i484-accent="black"`) is the
  addressable form of the same neutral accent. It is a member of `I484AccentId`, so `"black"` works
  anywhere a pigment accent is accepted (`<Card accent="black">`, `<Stamp accent="black">`, local
  `data-i484-accent="black"`). `I484_PALETTE` remains strictly the 12 chromatic Japanese pigments.

All 12 pigments and the neutral black accent are verified to meet WCAG AA (≥ 4.5:1) against their
paired ink (including hover states and the light/dark flip) with
`pnpm check:contrast`. High-lightness pigments (`oudo`, `kihada`) use `#161616` ink and a
contrast-safe `--i484-accent-ui`.

Neutral defaults:

| Token                    | Light     | Dark      |
| :----------------------- | :-------- | :-------- |
| `--i484-bg`              | `#FFFFFF` | `#121212` |
| `--i484-surface`         | `#FFFFFF` | `#1C1C1C` |
| `--i484-subtle`          | `#F7F7F7` | `#141414` |
| `--i484-ink`             | `#121212` | `#F5F5F5` |
| `--i484-muted`           | `#595959` | `#A3A3A3` |
| `--i484-hairline`        | `#E5E5E5` | `#2E2E2E` |
| `--i484-hairline-strong` | `#D4D4D4` | `#3F3F3F` |

The qualitative 4-layer surface guide and guardrails live in
[surface-density.md](./surface-density.md).

## React

```tsx
<I484Provider theme="dark" accent="kihada">
  …
</I484Provider>
```

Controlled usage:

```tsx
const [theme, setTheme] = useState<I484ThemeId>("light");
const [accent, setAccent] = useState<I484AccentValue>("#000000");

<I484Provider accent={accent} onAccentChange={setAccent} onThemeChange={setTheme} theme={theme}>
  …
</I484Provider>;
```

Omit `accent` (or use `"black"` / `#000000`) for the neutral black default (`#FFFFFF` in dark
mode). Only the 12 matte Japanese pigments and the neutral black accent are accepted (arbitrary
`#RRGGBB` values are rejected to preserve WCAG AA contrast guarantees). Prefer local
`data-i484-accent` / `<Card accent="…">` overrides for
multi-colour layouts (one card = one pigment, max 2 pigment families per screen area-weighted).
Solid matte accent surfaces use `surface="accent" surfaceFill="solid"`.

## Token-Only CSS

Set the theme (and optional accent) data attributes on `<html>` (or any ancestor) and use the
variables directly:

```html
<html lang="ja" data-i484-theme="light">
  <!-- default accent is neutral black #000000 (#FFFFFF in dark); data-i484-accent="black" or "ai" for 藍 -->
</html>
```

```css
.panel {
  background: var(--i484-surface);
  border: 1px solid var(--i484-hairline);
  border-radius: var(--i484-radius-card);
  color: var(--i484-ink);
  padding: var(--i484-space-5);
}
```

Key variable families:

- Surfaces: `--i484-bg`, `--i484-surface`, `--i484-subtle`, `--i484-float`
  (role aliases: `--i484-syrup`, `--i484-grain`, `--i484-well`)
- Ink / lines: `--i484-ink`, `--i484-muted`, `--i484-hairline`, `--i484-hairline-strong`,
  `--i484-grain-outline`
- Accent: `--i484-accent`, `--i484-accent-ui` (contrast-safe accent for UI controls),
  `--i484-accent-ink`; `--i484-accent-soft` resolves to neutral subtle
- Semantic signals (state-only): `--i484-success-*`, `--i484-warning-*`, `--i484-danger-*`
- Shape: `--i484-radius-sm` (4px), `--i484-radius-control` (6px), `--i484-radius-card` (8px)
- Spacing / type / motion: `--i484-space-*`, `--i484-text-*`, `--i484-dur-*`, `--i484-ease-*`
- Fonts: `--i484-font-heading` (`Source Han Sans JP Heavy`), `--i484-font-sans` (YuGothic stack),
  `--i484-font-mono` (`M PLUS Rounded 1c`, tabular numerals)

Full definitions live in `src/tokens/tokens.css`.

## Motion tokens

- くっ (`--i484-press-y: 1px`, `--i484-press-scale: 0.985`, `--i484-dur-press: 60ms`)
- こりっ (`--i484-ease-detent: cubic-bezier(0.22, 1.04, 0.32, 1)`, `--i484-dur-detent: 120ms`, crisp lock)
- すーっ (`--i484-ease-glide: cubic-bezier(0.2, 0.9, 0.3, 1)`, bounce 0)
- ぴたっ (`--i484-ease-settle: cubic-bezier(0.2, 1.01, 0.3, 1)`, <1% overshoot)
- ぱつっ (`--i484-ease-exit: cubic-bezier(0.2, 0.9, 0.3, 1)`, `--i484-dur-exit: 110ms`)
- ころっ (`--i484-cascade-step: 30ms`, max 6 grains)

## Print

- `@media print` rules are included in `tokens.css`; `print.css` is a standalone utility layer.
- Use `printMode="paper-safe"` on `I484Provider` to force a light paper base while printing from
  dark mode. Add `.i484-print-hide` / `.i484-screen-only` to hide interactive chrome.

## Design Tokens JSON (DTCG / Figma)

`pnpm build` generates machine-readable exports:

- `dist/tokens.json` — W3C Design Tokens Community Group format (12 pigments with metadata,
  neutral/semantic colours, typography, spacing, radii, sizing, motion durations/easings; v2
  springs in `$extensions.com.i484.springs`).
- `dist/tokens.figma.json` — Tokens Studio (Figma plugin) single-set (`global`) format.

Import `dist/tokens.figma.json` in Tokens Studio / Figma Variables tooling when you need the
design side in sync. The CSS token layer remains the single runtime source of truth.
