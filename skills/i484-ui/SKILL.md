---
name: i484-ui
description: Build clean, modular React or framework-agnostic UIs using @ishibashi/i484-ui (Hard Nata de Coco v2 design system: neutral 4-layer surfaces, 2 base themes, 12 Japanese matte pigments, solid matte accents, 8/6/4px rounded-cube geometry, Source Han Sans JP Heavy + Yu Gothic + M PLUS Rounded 1c house fonts, @phosphor-icons/react, and 5-vocabulary motion: ぐにっ / すーっ / すとんっ / かちっ / ころっ). Use when building or extending personal web apps, dashboards, portfolios, or design-system surfaces aligned with the i484 family (i484-ui / i484-docs / i484-slides / i484-svg-art).
---
# i484-ui

`@ishibashi/i484-ui` を用いて、**Hard Nata de Coco v2**（マットな 12 和顔料 × ニュートラル 4 層 × 5 語彙モーション）の UI を設計・実装するためのスキルです。

## 1. モード判定（React Mode vs Token-Only Mode）

対象プロジェクトのスタックを確認し、導入層を決めます。

```text
対象プロジェクトは React 19+ を使っているか？
├─ YES → 【React Mode】
│        - `@ishibashi/i484-ui` + `@ishibashi/i484-ui/styles.css`
│        - ルートを `<I484Provider>` でラップ（`useI484Theme()`・`<MotionConfig reducedMotion="user">`・View Transitions 自動有効）
│        - 必要に応じて `@ishibashi/i484-ui/bridges/svg-art.css` / `bridges/slides.css` を追加
│
└─ NO（Astro / 素の HTML / Vue / Svelte / Slidev 等）
         → 【Token-Only Mode】
         - `@ishibashi/i484-ui/tokens.css` 単体で完全動作（React / JS 非依存）
         - `<html data-i484-theme="light|dark" data-i484-accent="ai">` を付与（accent 省略時はインク #121212）
         - 印刷用途があれば `@ishibashi/i484-ui/print.css`、SVG 連携は `bridges/svg-art.css`、スライド連携は `bridges/slides.css` を追加
```

## 2. Hard Bans（禁止リスト）

1. **`transition: all` / `ease-in` / 強いバウンス（bounce > 0.14）禁止**：対象プロパティを明示する。回転スピナー禁止（`KororoLoader` を使う）。ホバーズーム禁止。
2. **過度な角丸・浮遊シャドウ禁止**：基本は `8px` カード / `6px` コントロール / `4px` 小（`--i484-radius-*`）＋ `1px` ヘアライン。影は Float の接地エレベーションに限定。
3. **淡いシロップのティント面禁止**：面はニュートラル 4 層（Base / Grain / Well / Float）で分ける。顔料はベタ面（`surface="accent" surfaceFill="solid"`）のみ。既定アクセントはインク `#121212`。
4. **強いグラデーション・ガラス・ブラー・グロス禁止**：マット塗り。`linear-gradient` / `radial-gradient` / `backdrop-filter` / `blur()` / `sheen` を使わない。
5. **意味のない多色使い禁止**：色は 12 和顔料 + ニュートラル + 状態専用の semantic signal（danger/success/warning）のみ。1 画面の顔料ファミリーは面積加重で最大 2。並列カードは 1 カード = 1 顔料。
6. **装飾だけの ALL-CAPS 英語キッカー禁止**：`M PLUS Rounded 1c`（数値・日付・ID・HEX・コード等の実データ用）を飾り見出しに使わない。
7. **Shadow DOM 封じ込め＆レイアウトシフト禁止**：`<I484Art>` は Light DOM に展開。状態遷移で幅を変えない。

## 3. 制作手順

1. **基盤・テーマ設計**：React Mode / Token-Only Mode を決め、2 ニュートラル土台（`light` / `dark`）と必要な場合のみ 12 和顔料からアクセントを選ぶ。4 層の密度設計は [docs/surface-density.md](../../docs/surface-density.md) と [references/grain-grammar.md](references/grain-grammar.md)。
2. **P3 骨格の組み立て**：`SplitHero`、`CardDeck`（`alignRows` / `keyboardNavigation`）、`Card` + `CardBand` + `CardSpecFooter`、`SpecGrid`、`IndexRail` 等から選ぶ。詳細は [references/component-catalog.md](references/component-catalog.md)。
3. **色と視認性の検証**：フォーカスリング・区切り線・エッジ強調には `--i484-accent` ではなく `--i484-accent-ui` を使う。`oudo` / `kihada` は墨文字ペア。WCAG AA（4.5:1）を守る。
4. **5 語彙モーションと 3 部作連携**：触れる（**ぐにっ**）→ 運ぶ（**すーっ**）→ 収まる（**すとんっ**）／決まる（**かちっ**）／連なる（**ころっ**）。詳細は [references/motion-spec.md](references/motion-spec.md)、[references/trilogy-bridges.md](references/trilogy-bridges.md)。
5. **自動監査と実画面 QA**：[scripts/audit-tokens.mjs](scripts/audit-tokens.mjs) で禁止 CSS・パレット・旧トークンを検査し、[scripts/qa-ui.mjs](scripts/qa-ui.mjs) で `light` / `dark` × 12 顔料 × `@media print` × mobile 390 を検証する。

## 4. 審美 3 問ゲート（完了前チェック）

1. **「構造を 1 色に落としても情報が読めるか？」** — モノクロ既定でも 4 層の密度差・ヘアライン・余白だけで階層と操作対象が明確か。
2. **「すべての動きに 5 語彙の理由があるか？」** — ぐにっ / すーっ / すとんっ / かちっ / ころっに分類でき、無駄な跳ね・回転・ズームがないか。
3. **「`dark`・`kihada`・`@media print` の最悪条件で崩れないか？」** — コントラスト、4 層の順序、印刷時の影・画面専用 UI の消え方を確認したか。

## 5. リファレンス＆スクリプト一覧

### References

- [references/grain-grammar.md](references/grain-grammar.md) — ニュートラル 4 層、12 和顔料、4 層密度ガイド、書体設計、モバイルタッチ衛生
- [references/component-catalog.md](references/component-catalog.md) — 全エクスポートコンポーネント＆フックの完全カタログ
- [references/motion-spec.md](references/motion-spec.md) — 5 語彙（ぐにっ / すーっ / すとんっ / かちっ / ころっ）、View Transitions、Reduced Motion / Print
- [references/trilogy-bridges.md](references/trilogy-bridges.md) — `i484-ui` × `bridges/svg-art.css` × `bridges/slides.css` × `i484-svg-art` × `i484-slides` トークン対応表

### Scripts

- [scripts/audit-tokens.mjs](scripts/audit-tokens.mjs) — 依存ゼロの Node ESM 静的監査（`transition: all`・ホバーズーム・グラデーション/blur・パレット外れ色・旧モーション/ティントトークン）
- [scripts/qa-ui.mjs](scripts/qa-ui.mjs) — Playwright ESM 実画面 QA（light/dark × 12 顔料 × print × 390px、パレット/コントラスト/4 層階層、スクリーンショット＋コンタクトシート）
