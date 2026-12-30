# Grain Grammar — Hard Nata de Coco v2

## 1. 4 層サーフェス密度（定性的ガイド）

固定の色配合式やシロップ濃度プリセットは持ちません。実際の色はプロジェクトごとに AI が画面の役割・内容から選びます。

| トークン                            | 役割                                     | 相対密度                                                          |
| :---------------------------------- | :--------------------------------------- | :---------------------------------------------------------------- |
| `--i484-bg`（互換: `--i484-syrup`） | Base（ページ土台）                       | 4 層でもっとも軽い。ニュートラルまたはごく淡い下地。              |
| `--i484-surface` / `--i484-grain`   | Grain（カード・パネル）                  | Base から独立した純白／ニュートラル面。`1px` ヘアライン＋接地影。 |
| `--i484-subtle` / `--i484-well`     | Well（メディア・データ・トラック）       | Grain より一段深い凹み面。                                        |
| `--i484-float`                      | Float（Dialog / Popover / Menu / Toast） | 純白／ニュートラル面＋接地したエレベーション影。                  |

- 4 層は明度差・`1px` ヘアライン・余白で分け、強い色面やグラデーションで層を作らない。
- 使える色は無彩色の黒（`black` / `#000000`）+ 和顔料 12 色 + ニュートラル + 状態専用 semantic signal のみ（任意 `#RRGGBB` アクセント禁止）。

## 2. ニュートラル既定値

- Light: bg `#FFFFFF`, surface `#FFFFFF`, subtle `#F7F7F7`, ink `#121212`, muted `#595959`, hairline `#E5E5E5`, strong hairline `#D4D4D4`
- Dark: bg `#121212`, surface `#1C1C1C`, subtle `#141414`, ink `#F5F5F5`, muted `#A3A3A3`, hairline `#2E2E2E`, strong hairline `#3F3F3F`
- 既定アクセントは無彩色の黒 `#000000`（ライト）/ `#FFFFFF`（ダーク）。`"black"`（`I484_NEUTRAL_ACCENT`）を `accent` prop や `data-i484-accent="black"` に指定しても同じく自動反転する。

## 3. 無彩色の黒 + 和顔料 12 色（全色 WCAG AA >= 4.5:1 検証済み）

| id           | 和名 | hex                             | ink                             |
| :----------- | :--- | :------------------------------ | :------------------------------ |
| `black`      | 黒   | `#000000`（ダーク時 `#FFFFFF`） | `#FFFFFF`（ダーク時 `#000000`） |
| `shu`        | 朱   | `#C23B2B`                       | `#FFFFFF`                       |
| `koubai`     | 紅梅 | `#D13267`                       | `#FFFFFF`                       |
| `kaki`       | 柿   | `#B8542C`                       | `#FFFFFF`                       |
| `oudo`       | 黄土 | `#D6941E`                       | `#161616`                       |
| `kihada`     | 黄蘗 | `#DFDF24`                       | `#161616`                       |
| `wakakusa`   | 若草 | `#537D25`                       | `#FFFFFF`                       |
| `fukamidori` | 深緑 | `#22734E`                       | `#FFFFFF`                       |
| `seiji`      | 青磁 | `#1F7578`                       | `#FFFFFF`                       |
| `asagi`      | 浅葱 | `#2C749E`                       | `#FFFFFF`                       |
| `ai`         | 藍   | `#255091`                       | `#FFFFFF`                       |
| `fujizumi`   | 藤墨 | `#5F518A`                       | `#FFFFFF`                       |
| `haicha`     | 灰茶 | `#6B6054`                       | `#FFFFFF`                       |

- `I484_PALETTE` は 12 色の和顔料のみを保ち、無彩色の黒は `I484_NEUTRAL_ACCENT`（`id: "black"`）として別枠。
- `"black"` は `I484AccentId` に含まれ、`accent="black"` / `data-i484-accent="black"` として Card / Stamp / SplitHero / EmptyState / SectionHeader / Toast / CardDetailSheet / SwatchStrip / AccentPicker / PigmentPicker / `<I484Provider accent="black">` など和顔料を受け付ける場所すべてに置ける。`[data-i484-accent="black"]` は画面のグローバルテーマ（例: `ai`）に影響されず、ライトで `#000000` ＋白文字、ダークで `#FFFFFF` ＋黒文字へ自動反転する。

- アクセントはベタ面（`surface="accent" surfaceFill="solid"`）のみ。淡いティント面は作らない。
- 高輝度顔料 `oudo` / `kihada` は墨文字（`#161616`）と `--i484-accent-ui` のコントラスト調整を使う。
- `danger` / `success` / `warning` は状態専用。装飾に使わない。
- 1 画面の顔料ファミリーは面積加重で最大 2。並列カードは 1 カード = 1 顔料。
- コンテンツ画像はパレット制限の対象外。

## 4. 書体設計

- **見出し**: `Source Han Sans JP Heavy`（SIL OFL 1.1、セルフホスト WOFF2）
- **本文**: `"YuGothic", "Yu Gothic", "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Noto Sans JP", sans-serif`
- **数値・等幅**: `M PLUS Rounded 1c`（Medium 500 / Bold 700、SIL OFL 1.1、セルフホスト WOFF2）＋ `font-variant-numeric: tabular-nums`。本文には使わず、数値・日付・ID・HEX・コード等の実データアクセントに限定する。
- ライセンスノート: `src/fonts/README.md`, `src/fonts/SourceHanSans-LICENSE.txt`, `src/fonts/OFL-MPLUSRounded1c.txt`

## 5. アクション文法とモバイルタッチ衛生

- 有粒: `1px solid var(--i484-grain-outline)` + `--i484-control-shadow`（前進・確定・アクティブ）
- 無面: transparent + muted、hover で `--i484-ghost-hover-bg` / ring、`:active` で `--i484-press-recess-shadow`
- モバイル操作面は誤選択・コールアウト・タップ発光を抑止し、本文・表・コード・入力は選択可能にする。
