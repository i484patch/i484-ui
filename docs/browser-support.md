# Browser Support

## Target environments

- **Evergreen desktop & mobile**: latest two major versions of Chrome / Edge, Safari / iOS
  Safari, Firefox. No Internet Explorer support.
- **Node / SSR**: Node.js 20+ for builds; runtime is browser-oriented for React components.

## Progressive enhancement & fallbacks

| Feature used                                      | Fallback / behaviour                                                                                                               |
| :------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------- |
| `color-mix()`                                     | Neutral and solid pigment tokens are plain hex/CSS custom properties; `color-mix()` is used only for subtle state/alpha derivation |
| `corner-shape: squircle`                          | Plain `border-radius` tokens remain valid                                                                                          |
| Container queries (`@container`)                  | Layout also uses grid minmax / media fallbacks where practical                                                                     |
| CSS `subgrid` (CardDeck alignment)                | Content still lays out without subgrid; row alignment is progressive enhancement                                                   |
| View Transitions (`document.startViewTransition`) | Falls back immediately to state update without transition                                                                          |
| `:has()` / modern selectors                       | Used only as enhancement; core states also carry data/ARIA attributes                                                              |
| Pointer Events / `setPointerCapture`              | Drag surfaces are pointer-based; keyboard/button alternatives exist                                                                |
| `prefers-reduced-motion` / `prefers-contrast`     | Honoured; animations collapse to 0ms and contrast increases                                                                        |
| Print                                             | `@media print` strips shadows/animations and supports `paper-safe` light fallback                                                  |

## Fonts

The bundled `fonts.css` self-hosts `Source Han Sans JP Heavy` (heading, 1 WOFF2) and
`M PLUS Rounded 1c` Medium/Bold (numeric/mono accent, 2 WOFF2). Body copy uses the system
Japanese gothic stack (`YuGothic`, `Yu Gothic`, `Hiragino Kaku Gothic ProN`, `Hiragino Sans`,
`Noto Sans JP`, sans-serif), so browsers without WOFF2 support still render readable text.

## Verifying changes

- Run `pnpm test` and `pnpm build` before committing.
- Run `pnpm test:e2e` (Playwright Chromium desktop + Pixel 7 viewport) and, for visual changes,
  `pnpm qa:ui --url http://localhost:4320` for light/dark × neutral/shu/kihada / print checks, palette/contrast, 4-layer hierarchy, and screenshots/contact sheet.
- Avoid raising CSS/Sass browser requirements without updating this document.
