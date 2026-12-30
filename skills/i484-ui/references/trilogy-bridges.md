# Trilogy Bridges — i484-ui v2

3 部作（Web UI / 幾何学 SVG アート / Slidev プレゼン）で、**2 ニュートラル土台（`light` / `dark`）× 無彩色の黒 + 和顔料 12 色** を疎結合 CSS ブリッジで同期させる仕様です。淡いティント濃度プリセットはありません。

## 1. `tokens.css` が出力するブリッジ変数

`:root, [data-i484-theme], [data-i484-accent]` に以下を出力します。

| 変数                  | 値                                                                        | 備考                                             |
| :-------------------- | :------------------------------------------------------------------------ | :----------------------------------------------- |
| `--art-bg`            | `var(--i484-bg)`                                                          | Base / Syrup 面                                  |
| `--art-light`         | `var(--i484-surface)`                                                     | Grain 面                                         |
| `--art-seed`          | `var(--i484-accent)`                                                      | 既定は無彩色の黒 `#000000`（ダーク時 `#FFFFFF`） |
| `--art-2`             | `var(--i484-accent)`                                                      | 主顔料                                           |
| `--art-1`             | `color-mix(in srgb, var(--i484-accent) 30%, var(--i484-surface))`         | 淡い近傍面                                       |
| `--art-3`             | `color-mix(in srgb, var(--i484-accent) 58%, var(--i484-hairline-strong))` | 暖寄りアクセント面                               |
| `--art-4`             | `color-mix(in srgb, var(--i484-accent) 46%, var(--i484-muted))`           | 補色寄りの抑え面                                 |
| `--art-5`             | `color-mix(in srgb, var(--i484-accent) 66%, var(--i484-ink))`             | 深影・構造面（dark は base-bg 寄り）             |
| `--art-shade-ink`     | `color-mix(in srgb, var(--i484-accent) 30%, var(--i484-ink))`             | 濃影インキ                                       |
| `--art-haze-opacity`  | light `0.16` / dark `0.1`                                                 | 霞の不透明度                                     |
| `--art-grain-opacity` | `0.04`（print `0`）                                                       | 粒子の不透明度                                   |
| `--art-grain-blend`   | light `multiply` / dark `soft-light`                                      | 粒子ブレンド                                     |

## 2. `bridges/svg-art.css`

`.i484-art-slot` を付与すると、`i484-svg-art` の 5 面色と霞・粒子を上記トークンから導出します。OKLCH 相対色やティント濃度マトリクスは使いません。ダークは `[data-i484-theme="dark"] .i484-art-slot` で深影とブレンドを調整します。

## 3. `bridges/slides.css`

| 変数                                                     | 値                                                      | 役割                               |
| :------------------------------------------------------- | :------------------------------------------------------ | :--------------------------------- |
| `--slide-bg`                                             | `var(--i484-bg)`                                        | スライド背景                       |
| `--slide-surface`                                        | `var(--i484-surface)`                                   | サーフェス                         |
| `--slide-surface-subtle`                                 | `var(--i484-subtle)`                                    | ウェル面                           |
| `--slide-fg` / `--slide-fg-muted`                        | `var(--i484-ink)` / `var(--i484-muted)`                 | 本文・補助文字                     |
| `--slide-accent`                                         | `var(--i484-accent)`                                    | アクセント（既定は無彩色の黒）     |
| `--slide-accent-soft`                                    | `var(--i484-subtle)`                                    | ニュートラル補助面                 |
| `--slide-accent-contrast`                                | `var(--i484-accent-ink)`                                | アクセント面上の文字               |
| `--slide-border` / `--slide-border-strong`               | `var(--i484-hairline)` / `var(--i484-hairline-strong)`  | ヘアライン                         |
| `--slide-success` / `--slide-warning` / `--slide-danger` | semantic signals                                        | 状態専用                           |
| `--slide-font-sans`                                      | `var(--i484-font-sans)`                                 | 本文（YuGothic 系）                |
| `--slide-font-display`                                   | `var(--i484-font-heading)`                              | 見出し（Source Han Sans JP Heavy） |
| `--slide-font-mono`                                      | `var(--i484-font-mono)`                                 | 数値（M PLUS Rounded 1c）          |
| `--slide-radius` / `--slide-radius-sm`                   | `var(--i484-radius-outer)` / `var(--i484-radius-inner)` | 角丸                               |
| `--slide-ease`                                           | `var(--i484-ease)`                                      | すーっ easing                      |
