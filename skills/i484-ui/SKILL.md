---
name: i484-ui
description: Build clean, modular React or framework-agnostic UIs using @i484patch/i484-ui (Hard Nata de Coco v2 design system: neutral 4-layer surfaces, 2 base themes, neutral black accent #000000 / dark #FFFFFF + 12 Japanese matte pigments, solid matte accents, 8/6/4px rounded-cube geometry, Source Han Sans JP Heavy + Yu Gothic + M PLUS Rounded 1c house fonts, @phosphor-icons/react, and 6-vocabulary motion: くっ / こりっ / すーっ / ぴたっ / ぱつっ / ころっ). Use when building or extending personal web apps, dashboards, portfolios, or design-system surfaces aligned with the i484 family (i484-ui / i484-docs / i484-slides / i484-svg-art).
---

# i484-ui

`@i484patch/i484-ui` を用いて、**Hard Nata de Coco v2**（無彩色の黒 `black` / `#000000`（ダーク時 `#FFFFFF`）＋和顔料 12 色 × ニュートラル 4 層 × 6 語彙モーション）の UI を設計・実装するためのスキルです。

## 1. モード判定（React Mode vs Token-Only Mode）

対象プロジェクトのスタックを確認し、導入層を決めます。

```text
対象プロジェクトは React 19+ を使っているか？
├─ YES → 【React Mode】
│        - フル: `@i484patch/i484-ui` + `@i484patch/i484-ui/styles.css`
│        - 分割: `core` + `core.css` を土台に、必要な `specimen` / `structure` / `portfolio` と各 CSS を追加
│        - ルートを `<I484Provider>` でラップ（`useI484Theme()`・`<MotionConfig reducedMotion="user">`・View Transitions 自動有効）
│        - 必要に応じて `@i484patch/i484-ui/bridges/svg-art.css` / `bridges/slides.css` を追加
│
└─ NO（Astro / 素の HTML / Vue / Svelte / Slidev 等）
         → 【Token-Only Mode】
         - `@i484patch/i484-ui/tokens.css` 単体で完全動作（React / JS 非依存）
         - `<html data-i484-theme="light|dark" data-i484-accent="ai">` を付与（accent 省略時は無彩色の黒 #000000 / ダーク時 #FFFFFF。`data-i484-accent="black"` も同じ黒アクセントとして使える）
         - 印刷用途があれば `@i484patch/i484-ui/print.css`、SVG 連携は `bridges/svg-art.css`、スライド連携は `bridges/slides.css` を追加
```

### インストール（npm 未公開環境を含む導入経路）

- **GitHub 直参照（推奨）**：`pnpm add github:i484patch/i484-ui`
- **ローカル参照（開発端末内）**：`pnpm add file:/Users/koudai/Workspace/Projects/i484-ui`（または相対パス）
- **React Mode 必須 peer 依存**：`react` / `react-dom` / `@base-ui/react` / `motion` / `@phosphor-icons/react`
- React プロジェクトでは自前で似た UI を書き直さず、必ずパッケージのコンポーネントと `@i484patch/i484-ui/styles.css` をそのままインポートして使う。

### モジュール別インポート（サブパス分割）

フル構成は従来どおり `@i484patch/i484-ui` + `styles.css` です。必要なモジュールだけを使う場合は、`core` + `core.css` を土台に、`specimen` / `structure` / `portfolio` と対応する CSS を追加します（各モジュール CSS は自身のルールのみ、`core.css` がトークンを 1 回だけ所有）。

```tsx
// フル構成
import "@i484patch/i484-ui/styles.css";
import { Button, PromptBar } from "@i484patch/i484-ui";

// モジュール構成（core + portfolio の例）
import "@i484patch/i484-ui/core.css";
import "@i484patch/i484-ui/portfolio.css";
import { Button, I484Provider } from "@i484patch/i484-ui/core";
import { PromptBar } from "@i484patch/i484-ui/portfolio";
```

実測 CSS サイズ（minify 済み、`gzip -c`）: `i484-ui.css` 670,766 B / 86,974 B gzip、`core.css` 281,709 B / 39,835 B gzip、`specimen.css` 104,396 B / 13,322 B gzip、`structure.css` 116,997 B / 14,596 B gzip、`portfolio.css` 167,664 B / 21,883 B gzip。

## 2. Hard Bans（禁止リスト）

1. **`transition: all` / `ease-in` / 強いバウンス（bounce > 0.14）禁止**：対象プロパティを明示する。回転スピナー禁止（`KororoLoader` を使う）。ホバーズーム禁止。
2. **過度な角丸・浮遊シャドウ禁止**：基本は `8px` カード / `6px` コントロール / `4px` 小（`--i484-radius-*`）＋ `1px` ヘアライン。カード・粒は接地する硬い影（`0 1px 0` / `0 2px 0`）、Float もぼかし 8px 以下の接地影に限定。
3. **淡いシロップのティント面禁止**：面はニュートラル 4 層（Base / Grain / Well / Float）で分ける。顔料はベタ面（`surface="accent" surfaceFill="solid"`）のみ。既定アクセントは無彩色の黒 `black` / `#000000`（ダーク時 `#FFFFFF`）。
4. **強いグラデーション・ガラス・ブラー・グロス禁止**：マット塗り。`linear-gradient` / `radial-gradient` / `backdrop-filter` / `blur()` / `sheen` を使わない。
5. **意味のない多色使い禁止**：色は無彩色の黒（`black` / `#000000`）+ 和顔料 12 色 + ニュートラル + 状態専用の semantic signal（danger/success/warning）のみ（任意 `#RRGGBB` アクセント禁止）。1 画面の顔料ファミリーは面積加重で最大 2。並列カードは 1 カード = 1 顔料。
6. **装飾だけの ALL-CAPS 英語キッカー禁止**：`M PLUS Rounded 1c`（数値・日付・ID・HEX・コード等の実データ用）を飾り見出しに使わない。
7. **自作 SVG アイコン乱立＆Shadow DOM 封じ込め禁止**：UI アイコンおよび `EmptyState` のアイコンは **`@phosphor-icons/react` の `weight="bold"`** を直接使う（手書き SVG アイコンを書かない）。`<I484Art>` は外部 SVG（`i484-svg-art` 等）のサニタイズ展開専用とし、Light DOM に展開する。状態遷移で幅を変えない。

## 3. 制作手順

1. **基盤・テーマ設計**：React Mode / Token-Only Mode を決め、2 ニュートラル土台（`light` / `dark`）と必要な場合のみ無彩色の黒・和顔料 12 色からアクセントを選ぶ。`accent` prop と `data-i484-accent` は和顔料 12 色の ID に加えて `"black"`（`I484_NEUTRAL_ACCENT`）を受け付け、Card / Stamp など和顔料を置ける場所すべてに `"black"` を指定できる（`I484_PALETTE` は 12 色の和顔料のみ）。4 層の密度設計は [references/grain-grammar.md](references/grain-grammar.md)。
2. **P3 骨格の組み立て**：`SplitHero`、`CardDeck`（`alignRows` / `keyboardNavigation`）、`Card` + `CardBand` + `CardSpecFooter`、`SpecGrid`、`IndexRail` 等から選ぶ。詳細は [references/component-catalog.md](references/component-catalog.md)。
3. **色と視認性の検証**：フォーカスリング・区切り線・エッジ強調には `--i484-accent` ではなく `--i484-accent-ui` を使う。`oudo` / `kihada` は墨文字ペア。WCAG AA（4.5:1）を守る。
4. **6 語彙モーションと 3 部作連携**：触れる（**くっ**）→ 決まる（**こりっ**）→ 運ぶ（**すーっ**）→ 収まる（**ぴたっ**）／抜ける（**ぱつっ**）／連なる（**ころっ**）。詳細は [references/motion-spec.md](references/motion-spec.md)、[references/trilogy-bridges.md](references/trilogy-bridges.md)。
5. **引き算チェック（distill）**：初版仕上げ時に `impeccable` の `distill` / `clarify` の観点で、
   - 自明な操作の補足文・見出しの言い換えリード文・カードの入れ子・重複メタを削る。
   - 見た目の美学（4 層サーフェス・硬い影・8/6/4px 角丸・純黒＋和顔料 12 色・6 語彙モーション）は `i484-ui` を優先し、`impeccable` 既定のソフト影・ピル型・blur で上書きしない。
6. **自動監査と実画面 QA**：[scripts/audit-tokens.mjs](scripts/audit-tokens.mjs) で禁止 CSS・パレット・旧トークンを検査し、[scripts/qa-ui.mjs](scripts/qa-ui.mjs) で `light` / `dark` × 無彩色の黒 + 和顔料 12 色 × `@media print` × mobile 390 を検証する。

### レイアウト連続性（連動性の仕組み）

動的リストや状態切替で高さが変わる領域は、親子のレイアウトを別々にアニメーションさせず、必ず次の 3 点でひと続きの「すーっ」にします。

1. **動的リスト（追加・削除・並べ替え）** — `<GrainList>` と安定した key 付きの `<GrainListItem>` で包みます。スワイプで解除できるカードには `<SwipeDismissCard managedLayout />` を指定し、手動の height / marginBottom 縮小を止めて `<GrainList>` の `gap` と FLIP（`layout="position"`）へ収縮を委ねます。
2. **状態切替・可変高さの領域** — リスト ⇄ `EmptyState`、インラインの `UndoToastGrain`、条件付きパネルなどは `<AutoHeightGrain>` で包み、外側の高さ変化を滑らかに追従させます。
3. **共通のイージング** — 兄弟要素とコンテナのレイアウト連動はすべて `I484_SPRING_GLIDE`（すーっ、`bounce: 0`）で揃えます。`will-change` を足したり、独自の `height` / `margin` トランジションを併用したりしません。

```tsx
<AutoHeightGrain>
  {items.length === 0 ? (
    <EmptyState title="指摘はすべて解消" />
  ) : (
    <GrainList ariaLabel="指摘" gap="sm">
      {items.map((item) => (
        <GrainListItem key={item.id}>
          <SwipeDismissCard managedLayout onDismiss={() => dismiss(item.id)}>
            {item.title}
          </SwipeDismissCard>
        </GrainListItem>
      ))}
    </GrainList>
  )}
  <UndoToastGrain
    inline
    message={undoIssue ? `「${undoIssue.title}」を確認済み` : ""}
    onDismiss={clearUndo}
    onUndo={undo}
    open={undoOpen}
  />
</AutoHeightGrain>
```

## 4. 審美 3 問ゲート（完了前チェック）

1. **「構造を 1 色に落としても情報が読めるか？」** — モノクロ既定でも 4 層の密度差・ヘアライン・余白だけで階層と操作対象が明確か。
2. **「すべての動きに 6 語彙の理由があるか？」** — くっ / こりっ / すーっ / ぴたっ / ぱつっ / ころっに分類でき、無駄な跳ね・回転・ズームがないか。
3. **「`dark`・`kihada`・`@media print` の最悪条件で崩れないか？」** — コントラスト、4 層の順序、印刷時の影・画面専用 UI の消え方を確認したか。

## 5. リファレンス＆スクリプト一覧

### References

- [references/grain-grammar.md](references/grain-grammar.md) — ニュートラル 4 層、無彩色の黒（`"black"`）+ 和顔料 12 色、4 層密度ガイド、書体設計、モバイルタッチ衛生
- [references/component-catalog.md](references/component-catalog.md) — 全エクスポートコンポーネント＆フックの完全カタログ
- [references/motion-spec.md](references/motion-spec.md) — 6 語彙（くっ / こりっ / すーっ / ぴたっ / ぱつっ / ころっ）、View Transitions、Reduced Motion / Print
- [references/trilogy-bridges.md](references/trilogy-bridges.md) — `i484-ui` × `bridges/svg-art.css` × `bridges/slides.css` × `i484-svg-art` × `i484-slides` トークン対応表

### Scripts

- [scripts/audit-tokens.mjs](scripts/audit-tokens.mjs) — 依存ゼロの Node ESM 静的監査（`transition: all`・ホバーズーム・グラデーション/blur・パレット外れ色・旧モーション/ティントトークン）
- [scripts/qa-ui.mjs](scripts/qa-ui.mjs) — Playwright ESM 実画面 QA（light/dark × 無彩色の黒 + 和顔料 12 色 × print × 390px、パレット/コントラスト/4 層階層、スクリーンショット＋コンタクトシート）
