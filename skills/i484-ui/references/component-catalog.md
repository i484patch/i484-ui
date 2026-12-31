# Component Catalog — `@i484patch/i484-ui` 全エクスポート一覧（Hard Nata v2）

> **最新の正典**: 全コンポーネントの API とキーボード仕様は [`docs/components.md`](../../../docs/components.md) を参照してください。本ファイルは v2 時点の補助一覧です。

`src/index.ts` からエクスポートされる全コンポーネント・シグネチャー粒（カタログ分類 98 種）・フック・サブパスの一覧です。

## レイアウト連続性（連動性の仕組み）

動的リストや状態切替の高さ変化は、次の 3 点でひと続きの「すーっ」に揃えます。

1. **動的リスト（追加・削除・並べ替え）** — `<GrainList>` + 安定した key 付きの `<GrainListItem>` で包みます。スワイプ解除カードには `<SwipeDismissCard managedLayout />` を組み合わせ、手動の高さ詰めを止めて `gap` と FLIP に収縮を委ねます。
2. **状態切替・可変高さの領域** — リスト ⇄ `EmptyState`、インラインの `UndoToastGrain`、条件付きパネルなどは `<AutoHeightGrain>` で包みます。
3. **共通のイージング** — 兄弟・コンテナのレイアウト連動はすべて `I484_SPRING_GLIDE`（すーっ、`bounce: 0`）で揃え、`will-change` は宣言しません。

---

## 1. テーマ・プロバイダー＆操作バー

| エクスポート                                       | 用途                                                                                                                  | 主要 Props / API                                                                                                                                                                                                                                                            |
| :------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `I484Provider`                                     | ルートプロバイダー。`<html>` 同期、`<LazyMotion features={domMax}>`、`<MotionConfig>`、View Transitions、Pigment Soak | `theme ("light"\|"dark")`, `accent` (無彩色の黒 `"black"` / `#000000`（ダーク時 `#FFFFFF`）または和顔料 12 色), `defaultTheme`, `defaultAccent` (既定 `#000000`), `onThemeChange`, `onAccentChange`, `printMode ("default"\|"paper-safe")`, `reducedMotion`, `syncDocument` |
| `useI484Theme` / `useOptionalI484Theme`            | テーマ状態と切替関数を取得するフック                                                                                  | `{ theme, accent, reducedMotion, setTheme, setAccent, setReducedMotion, startTransition }`                                                                                                                                                                                  |
| `ThemeBar`                                         | 1 行コンパクトなテーマ切替バー（2 土台・無彩色の黒 + 和顔料 12 色）                                                   | `theme`, `accent`, `onThemeChange`, `onAccentChange`, `useViewTransition`                                                                                                                                                                                                   |
| `PigmentPicker` / `AccentPicker` / `ThemeControls` | 無彩色の黒（`"black"`）+ 和顔料 12 色を選ぶピッカー（`ThemeControls` は土台テーマ切替付き）                           | `PigmentPicker`: `value`, `onChange`, `layout` / `AccentPicker`: `value`, `onValueChange`, `showHex`, `compact` / `ThemeControls`: `theme`, `accent`, callbacks                                                                                                             |
| `SwatchStrip`                                      | 無彩色の黒 + 和顔料 12 色の連結帯（`layoutId` 選択枠＋和名/HEX セル）                                                 | `value`, `onValueChange`, `accents`, `showActiveName`, `size ("sm"\|"md")`                                                                                                                                                                                                  |

---

## 2. 空間レイアウト・カード・アート・スライド

| エクスポート                                                                                                               | 用途                                                                                                                                                                                       | 主要 Props / API                                                                                                                                                             |
| :------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Card` / `CardBand` / `CardHeader` / `CardBody` / `CardWell` / `CardFooter` / `CardSpecFooter` / `CardSplit` / `CardMedia` | 粒立ちカード一式。`CardWell` は内側の枠なしウェル、`CardMedia` はホバーズーム禁止                                                                                                          | `Card`: `variant`, `surface`, `surfaceFill ("solid"\|"subtle")`, `accent`, `elevated`, `span`, `transitionId`, `interactive`, `selected`, `tone ("surface"\|"bg"\|"subtle")` |
| `CardDeck` / `useDeckNavigation`                                                                                           | レスポンシブ並列格子（`@container i484-deck`・CSS subgrid 行整列・2D キーボードナビ）                                                                                                      | `minCardWidth`, `maxColumns`, `density`, `packing`, `rhythm`, `alignRows`, `keyboardNavigation`                                                                              |
| `CardDetailSheet`                                                                                                          | カードから引き抜く詳細シート（View Transitions / `I484_SPRING_GLIDE` 対応）                                                                                                                | `open`, `onOpenChange`, `transitionId`, `accent`, `onPrev`, `onNext`                                                                                                         |
| `GrainList` / `GrainListItem`                                                                                              | 動的リストのレイアウト連続性コンテナ（`LayoutGroup` + `AnimatePresence` `popLayout` + `layout="position"` + `I484_SPRING_GLIDE`、`will-change` なし）                                      | `GrainList`: `gap ("sm"\|"md"\|"lg")`, `as ("div"\|"ul"\|"ol")`, `ariaLabel` / `GrainListItem`: `as ("div"\|"li")`                                                           |
| `ArtFrame` / `I484Art` / `prepareI484ArtSvg`                                                                               | 静止額装フレーム＆外部 SVG（`i484-svg-art` 等）の Light DOM 展開（自動サニタイズ＋`useId()` 名前空間化）。空状態アイコンは Phosphor `weight="bold"` を直接使用                             | `ArtFrame`: `plateCode`, `caption`, `detail`, `meta`（2 段キャプション） / `I484Art`: `svg`, `fit`, `aspectRatio`, `reveal`, `label`                                         |
| `SplitHero` / `SlideEmbed` / `CameraStage`                                                                                 | `i484-slides` 比率一致 2 分割ヒーロー、スライド埋め込み、空間カメラ解説ステージ                                                                                                            | `SplitHero`: `ratio`, `bleedSide`, `bleedTone`, `lead`, `media` / `CameraStage`: `stops`, `activeIndex`                                                                      |
| `ChapterOpener` / `Colophon`                                                                                               | Monograph 3-Piece Signature Kit の章扉（12 列 7:5、`--i484-display-xl`、30em リード、≤900px で 1 カラム）と奥付帯（4 列→モバイル 2 列、1px 上罫、10px モノラベル、任意の `edition` Stamp） | `ChapterOpener`: `chapter`, `title`, `lead`, `actions`, `visual`, `label`, `headingLevel`, `as` / `Colophon`: `project`, `role`, `year`, `medium`, `edition`, `labels`, `as` |

---

## 3. ボタン・フォーム・入力コントロール

| エクスポート                                                            | 用途                                                                                                        | 主要 Props / API                                                                       |
| :---------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
| `Button` / `IconButton`                                                 | 有粒（`primary` / `secondary` / `danger`）・単独復帰（`soft`）・無面（`ghost`）の 5 バリアント              | `variant`, `size ("sm"\|"md"\|"lg")`                                                   |
| `StatusButton` / `KororoLoader`                                         | 幅不変の状態遷移ボタン（`idle` / `loading` / `done` / `error`）＆3 粒カスケードローダー（回転スピナー代替） | `StatusButton`: `state` / `KororoLoader`: `size ("sm"\|"md"\|"lg")`, `label`           |
| `CopyButton`                                                            | 幅不変・その場 `こりっ` 確定 → `ぴたっ` 復帰のコピーボタン                                                  | `value`, `label`, `copiedLabel`                                                        |
| `SegmentedControl` / `ToggleGroup`                                      | 静かな溝（`--i484-track-shadow`）の中で有粒が `すーっ` と滑走する切替器                                     | `options`, `value`, `onValueChange`, `size`, `fullWidth`, `accent`                     |
| `Field` / `Input` / `Textarea` / `SearchInput` / `NumberInput`          | フォーム入力一式（`Field` は `status` エラーシェイク／正常チェック対応、`SearchInput` はクリア `×` 付き）   | `Field`: `label`, `hint`, `error`, `status`, `counter`                                 |
| `Checkbox` / `Switch` / `RadioGroup` / `Select` / `Combobox` / `Slider` | 日常トグル（`こりっ`）と選択系（`Menu`/`Select` は `ころっ` 展開）                                          | `Checkbox`: `checked`, `indeterminate` / `Select`: `options`, `value`, `onValueChange` |
| `FilterChip` / `FileDropzone`                                           | `FilterChip` は未選択＝破線 `1px` スロット → 選択＝実線 `1px` 有粒へ変身                                    | `FilterChip`: `selected`, `onClick`, `onRemove`, `count`, `dot`                        |

---

## 4. ナビゲーション・オーバーレイ・データ表示

| エクスポート                                                                                                                                                                                                                     | 用途                                                                                                                    | 主要 Props / API                                                                      |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------ |
| `Tabs` / `IndexRail` / `Accordion` / `Breadcrumb` / `Pagination`                                                                                                                                                                 | 溝レール型ナビゲーション＆方向付き切替（`IndexRail` は和顔料の色帯が滑走）                                              | `Tabs`: `items`, `value`, `onValueChange` / `IndexRail`: `items`, `value`, `onChange` |
| `Dialog` / `AlertDialog` / `Drawer` / `Popover` / `Menu` / `Tooltip`                                                                                                                                                             | 浮遊粒（`--i484-float`）オーバーレイ群。`AlertDialog` のキャンセルは無面 `ghost`、閉じる `×` は回転なし＋押下時動的凹み | `Dialog`: `open`, `onOpenChange`, `title`, `description`, `footer`, `bandCode`        |
| `CommandPalette`                                                                                                                                                                                                                 | キーボード `0ms` 即応コマンドパレット（`<mark>` 一致強調・`<Kbd>` ガイド）                                              | `open`, `onOpenChange`, `items`, `recentIds`, `showFooter`                            |
| `ToastProvider` / `useToast` / `ToastBanner` / `Alert`                                                                                                                                                                           | 中央グリッド配置で連打時も横ガクつきゼロのトースト＆アラート                                                            | `ToastBanner`: `message`, `accent` / `useToast`: `toast(...)`                         |
| `SpecGrid` / `SpecRow` / `RollingValue` / `ScaleProgress` / `Progress` / `Badge` / `Stamp` / `Table` / `Avatar` / `Kbd` / `Separator` / `ScrollArea` / `SectionHeader` / `SpecList` / `Skeleton` / `CardSkeleton` / `EmptyState` | データ表示・構造・ローディング骨格一式                                                                                  | `ScaleProgress`: `value`, `max`, `ticks`, `completeStamp`                             |

---

## 5. シグネチャー粒（カタログ 98 コンポーネント）

6 語彙モーション（くっ / すーっ / ぴたっ / こりっ / ころっ）とモバイル優先の「ちょいむず」インタラクションを標準装備した粒コンポーネント群です。

|  #   | コンポーネント          | モーション連句                                    | 用途・特徴                                                                                                                   |
| :--: | :---------------------- | :------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------- |
| S-01 | `HoldConfirmButton`     | くっ → すーっ → こりっ                            | 破壊的操作の長押し確定（iOS/Android 選択・コールアウト完全抑止）                                                             |
| S-02 | `ConfirmSwapButton`     | くっ → ぴたっ                                     | 2 段階安全確認（キャンセル列展開・自動リセット）                                                                             |
| S-03 | `CollapseGrain`         | すーっ                                            | CSS Grid `0fr ↔ 1fr` による滑らかな折りたたみ                                                                                |
| S-04 | `BottomSheet`           | すーっ                                            | モバイル親指操作向けボトムシート                                                                                             |
| S-05 | `StatusPill`            | すーっ + こりっ                                   | 待機時はコンパクト粒、進行・完了・エラー時だけ横へ伸長                                                                       |
| S-06 | `KororoStack`           | すーっ → ころっ                                   | 上限 6 粒のカスケード展開＆下向き粒こぼれコンテナ                                                                            |
| S-07 | `KachiReaction`         | くっ → こりっ                                     | 4 粒スパーク＋桁ズレなしカウンター付きリアクション粒                                                                         |
| S-08 | `KororoRating`          | ころっ → こりっ                                   | `44px` 粒が左から波打って点灯するレーティング                                                                                |
| S-09 | `DetentSlider`          | すーっ → ぴたっ                                   | 連続磁気追従ドラッグ＋離して `ぴたっ` 着地する目盛りスライダー                                                               |
| S-10 | `FlipGrainCard`         | くっ → すーっ → ぴたっ                            | `1px` 枠キューブのまま表裏反転する 3D カード                                                                                 |
| S-11 | `SwipeDismissCard`      | くっ → こりっ → すーっ                            | DOM ref 追従スワイプ＋閾値完了粒 `こりっ`＋WAAPI 実測高さ詰め（0px ジャンプ）。`managedLayout` で `GrainList` の FLIP へ委譲 |
| S-12 | `KineticCounter`        | すーっ + ぴたっ                                   | `M PLUS Rounded 1c` tabular-nums の桁独立縦ロールカウンター                                                                  |
| S-13 | `ThumbBloomAction`      | くっ → ころっ → こりっ                            | 親指タップで扇状に展開するアクション粒                                                                                       |
| S-14 | `PeelRevealCard`        | くっ → すーっ                                     | タップ／左スワイプでめくれるリビール粒                                                                                       |
| S-15 | `UndoToastGrain`        | ぴたっ + すーっ → こりっ                          | WAAPI `scaleX` 残時間ゲージ付き取り消しトースト（ホバー停止なし）                                                            |
| S-16 | `CompareCurtain`        | すーっ + くっ → ぴたっ                            | `clip-path`＋`pan-y` 対応の 2 面スライド比較カーテン                                                                         |
| S-17 | `ElasticOtpInput`       | くっ → こりっ → ころっ                            | 透過単一 `input`＋レスポンシブ 6 粒キューブ（完了時ころっ点灯）                                                              |
| S-18 | `BatchActionTray`       | こりっ → ころっ → すーっ                          | 複数選択で浮上する一括操作トレイ                                                                                             |
| S-19 | `ThumbSnapSheet`        | すーっ → ぴたっ → ころっ                          | 2 段階デテント吸着ボトムシート                                                                                               |
| S-20 | `AutoHeightGrain`       | すーっ                                            | `ResizeObserver` で中身サイズ変化に滑らか追従するコンテナ                                                                    |
| S-21 | `MechanicalStepper`     | くっ → こりっ → すーっ / ぴたっ → ぱつっ → ころっ | 硬いストッパー反動付きの数値ステッパー（入力・矢印キー・hidden input）                                                       |
| S-22 | `TactileNumpad`         | くっ → こりっ → ころっ                            | 3×4 メカニカルキーパッド。数字 / Backspace キー入力と送信・クリア状態に対応                                                  |
| S-23 | `SpecimenMeter`         | すーっ → こりっ                                   | 20 本セグメントの標本メータ。ピーク保持マーカー・プリセット・±10・レンジスライダー                                           |
| S-24 | `HairlineSparkline`     | ぴたっ → こりっ                                   | 1px 十字罫と階段罫で結ぶ標本推移グラフ。ホバー / 固定列切替と前月比読み上げ                                                  |
| S-25 | `HeatGrainStrip`        | こりっ                                            | 5 段階無彩色墨濃度のヒート帯。セル循環で行合計・総計をリアルタイム集計                                                       |
| S-26 | `TypographicStampClock` | こりっ                                            | 刻印タイムスタンプ時計。秒送りとスナップショット刻印（連番・曜日）                                                           |
| S-27 | `ShutterRevealCard`     | すーっ → こりっ                                   | 両開き硬質シャッターカード。中央内容の差し替えと開閉状態の制御・未制御                                                       |
| S-28 | `IndexPullCard`         | くっ → すーっ → ぴたっ                            | 1px スリーブからクリック / 上ドラッグで引き抜く索引カード                                                                    |
| S-29 | `TileShuffleGrid`       | すーっ → ぴたっ                                   | 2×2 格子タイルの隣接入れ替えと全体反転                                                                                       |
| S-30 | `SpecimenFoldCard`      | すーっ → ぱつっ                                   | 0fr → 1fr グリッド遷移で仕様シートを展開する 2 つ折りカード                                                                  |
| S-31 | `SplitLensCard`         | すーっ                                            | タブ切替と clip-path ワイプでレイヤーを切り替えるレンズカード                                                                |
| S-32 | `RedactedBlockReveal`   | ぱつっ → ころっ                                   | 黒塗りバーを個別 / 一括解除するマスキングブロック                                                                            |
| S-33 | `GrainDock`             | くっ → ぴたっ                                     | 水平アイコン立方体ドック。ホバーで 2px リフト＋硬い影、選択で沈み＋アクセントバー                                            |
| S-34 | `SpecimenStack`         | すーっ → ころっ                                   | 4px オフセットの標本カード束。クリック / ドラッグで先頭を背面へ送る                                                          |
| S-35 | `SnapPinRail`           | すーっ → ぴたっ                                   | ピン留めと並べ替えに対応するツール粒レール。1px 仕切りを越えて移動                                                           |
| S-36 | `LayerTabStack`         | ぴたっ                                            | バインダータブ付きシート束。クリックした背面シートを最前面へ                                                                 |
| S-37 | `MiniMapViewport`       | すーっ                                            | ドラッグ / ミニマップ / 矢印キーで動く 2 軸青写真ミニマップ                                                                  |
| S-38 | `DrawerTrayShelf`       | すーっ → ぴたっ → ぱつっ                          | 42px バーから開く仕切り付き工具棚。Escape / 再押下で閉じる                                                                   |
| S-39 | `CornerCoordHud`        | すーっ → ぴたっ                                   | 4 コーナーブラケット追従とアンカー吸着の座標パッド（モノスペース X, Y）                                                      |
| S-40 | `StepLadderRail`        | すーっ → こりっ                                   | 1px 背骨に沿ってアクセント角が滑る縦型工程レール                                                                             |
| S-41 | `MechanicalFlag`        | こりっ                                            | プレートが倒れ込むように切り替わる状態フラッグ（IDLE / SYNC / OK / ERR ほか）                                                |
| S-42 | `FocusBracketTracker`   | すーっ → ぴたっ                                   | 実測した 4 コーナー 1px レチールがホバー / フォーカスタイルへ追従                                                            |
| S-43 | `SlideUnlockBar`        | くっ → こりっ                                     | デテント 86% を越えると確定して成功色にロックするスライドバー                                                                |
| S-44 | `ComboClickCounter`     | くっ → ころっ → こりっ                            | 連続タップを数えて角張ったストリーク粒を埋め、閾値でバッジをロック                                                           |
| S-45 | `CornerPulseFrame`      | ぱつっ                                            | 押すたびに +6px 拡大して 140ms で消える 1px エコー枠付きアクション立方体                                                     |

### アップグレードした 3 コンポーネント

| コンポーネント | 変更点                                                                                          |
| :------------- | :---------------------------------------------------------------------------------------------- |
| `KororoLoader` | `state` プロップで `idle`（静止 3 粒）/ `running`（ころっ）/ `done`（アクセント固着）を切り替え |
| `CopyButton`   | `className` 対応に加え、コピー確定時に 1px エコー枠と粒がぱつっと離脱                           |
| `Accordion`    | `variant="deck"` で非アクティブ項目を 32px のインデックス見出しに圧縮し、`meta` スロットを追加  |

### Monograph 3-Piece Signature Kit

- `ChapterOpener` — 12 列 7:5 の建築的な章扉。`01 / CHAPTER` のモノ eyebrow、`--i484-display-xl` の Source Han Heavy 見出し、`16px / 1.9` で 30em に制限したリード、`actions` と右ビジュアルプレート、900px 以下で 1 カラム折り返し。
- `Colophon` — 1px の `--i484-hairline-strong` 上罫に載る 4 列（モバイル 2 列）の奥付帯。Project / Role / Year / Medium の 10px モノラベルと crisp な値、任意の `edition` Stamp スロット。
- `ArtFrame` — 既存の `caption` / `plateCode` に加え、`detail` / `meta` で 10px モノのミュージアム 2 段キャプションに対応（後方互換）。

### 構造シグネチャー 21 種（Structure Lab から製品化 / Wave 1・Wave 2）

`PushingBento`, `RulerSplitWorkbench`, `ProportionalBarGrid`, `AccordionColumns`, `MasonrySnapBoard`, `BranchTreeCanvas`, `TimelineLaneGrid`, `DiffMirrorPane`, `FilterPivotTable`, `KanbanSwimlane`, `MasterDetailRail`, `ComparisonLedger`, `MarginaliaDoc`, `MultiTierIndex`, `FoldoutBrochure`, `DrawerStackLayers`, `SpotlightCanvas`, `SplitTocReader`, `SpecimenCatalogSheet`, `StepFlowPipeline`, `PinnedSummaryHeader`.

|  #   | コンポーネント         | 分類         | 構造・モーション                                                           |
| :--: | :--------------------- | :----------- | :------------------------------------------------------------------------- |
| S-46 | `PushingBento`         | layout       | 2×2 押し合いベンツ盤（3.2fr ⇄ 1fr 1fr、すーっ）                            |
| S-47 | `RulerSplitWorkbench`  | layout       | 1/2/3 列の定規ペイン再配分（すーっ）                                       |
| S-48 | `ProportionalBarGrid`  | layout       | 1px 仕切りドラッグの比率連動バー区画（くっ → ぴたっ）                      |
| S-49 | `AccordionColumns`     | navigation   | 横開きアコーディオン列（開閉列 + 40px 索引、すーっ）                       |
| S-50 | `MasonrySnapBoard`     | layout       | 2 列高さ連動スナップ盤（すーっ → ぴたっ）                                  |
| S-51 | `BranchTreeCanvas`     | tree         | 直角分岐ツリー＋現在経路パンくず（すーっ）                                 |
| S-52 | `TimelineLaneGrid`     | data-display | 多段レーン・タイムライン（カーソル・ブロック選択連動）                     |
| S-53 | `DiffMirrorPane`       | data-display | 左右ミラー差分ペイン（ADD / DEL / MOD、1px ガター）                        |
| S-54 | `FilterPivotTable`     | data-display | フィルター・行↔列転置ピボット表（合計保持）                                |
| S-55 | `KanbanSwimlane`       | data-display | 2 軸スイムレーン・カンバン（列×レーン、1px 共有罫）                        |
| S-56 | `MasterDetailRail`     | layout       | マスター一覧→詳細シートの 1px ドッキング                                   |
| S-57 | `ComparisonLedger`     | data-display | 固定列・比較台帳（フィルター・ピン・並べ替え・差分のみ）                   |
| S-58 | `MarginaliaDoc`        | layout       | 本文×欄外注カードを 1px 水平リーダー罫で結ぶ同時強調                       |
| S-59 | `MultiTierIndex`       | navigation   | 章→節→項目の 3 列連鎖＋横ハイライト罫滑走（すーっ → ぴたっ）               |
| S-60 | `FoldoutBrochure`      | cards        | 1面→2面→3面の 3 つ折り共有罫ブローシュア（すーっ → ぴたっ）                |
| S-61 | `DrawerStackLayers`    | overlays     | 3 層引き出しスタック（背面 32px タブ→前面引き上げ、すーっ → ぴたっ）       |
| S-62 | `SpotlightCanvas`      | theming      | 2×2 俯瞰⇄詳細カメラ（パン＋ズーム 2.0×、すーっ → ぴたっ）                  |
| S-63 | `SplitTocReader`       | navigation   | 左レール⇄上部バー目次切替＋1px 読了進捗罫                                  |
| S-64 | `SpecimenCatalogSheet` | cards        | 3 列×2 行グリッドの行間割り込み詳細バンド（0fr→1fr、モーダルなし）         |
| S-65 | `StepFlowPipeline`     | navigation   | 01→02→03 の 1px ゲート＋上流 fail で下流連鎖ロック（ころっ）               |
| S-66 | `PinnedSummaryHeader`  | layout       | 148px 固定スロット＋44px 固定ストリップ（96→32px ヒステリシス、zero-jank） |

### ポートフォリオ・ショーケース 16 種（Portfolio & Showcase Lab から製品化 / Wave 1・Wave 2）

`VideoFrame`, `BrowserFrame`, `DeviceFrame`, `TerminalFrame`, `LinkEmbedCard`, `AudioPlate`, `CodeDiffFrame`, `ProjectIndexTable`, `MarqueeRibbon`, `ChangelogEntry`, `PricingLedger`, `SurveyBarList`, `QuoteSpecimen`, `KpiStrip`, `PropertyInspector`, `LayerList`

|  #   | コンポーネント      | 分類         | 用途・特徴                                                                                      |
| :--: | :------------------ | :----------- | :---------------------------------------------------------------------------------------------- |
| P-01 | `VideoFrame`        | cards        | 動画 1px 額装＋再生モーダル（src / youtubeId / オフラインデモ、速度・ミュート・全画面・シーク） |
| P-02 | `BrowserFrame`      | cards        | 1px ブラウザクローム。URL バー・戻る/進む・Desktop / Mobile 幅切替・children                    |
| P-03 | `DeviceFrame`       | cards        | Phone / Tablet 筐体＋縦横切替＋標本画面タブ（children 差替可）                                  |
| P-04 | `TerminalFrame`     | cards        | ターミナル額装。コマンドタブ・実行・行ストリーム出力・exit 0 表示                               |
| P-05 | `LinkEmbedCard`     | cards        | OGP リンクカード。Full / Compact 切替＋URL コピー                                               |
| P-06 | `AudioPlate`        | cards        | 粒波形オーディオプレート。再生・シーク・速度切替（1.0×/1.5×/2.0×）                              |
| P-07 | `CodeDiffFrame`     | cards        | コード差分額装。Unified / Split 切替・行番号・差分統計                                          |
| P-08 | `ProjectIndexTable` | cards        | プロジェクト索引テーブル。カテゴリフィルター・並び替え・選択詳細                                |
| P-09 | `MarqueeRibbon`     | layout       | 粒キューブ・ティッカー帯。方向・速度・再生停止・ホバー一時停止                                  |
| P-10 | `ChangelogEntry`    | data-display | 活動履歴ログ。種別フィルター・行展開詳細                                                        |
| P-11 | `PricingLedger`     | data-display | 1px 罫の料金比較台帳。月額 / 年額・差分ハイライト・プラン選択                                   |
| P-12 | `SurveyBarList`     | data-display | 横棒アンケート集計。選択肢押下で属性内訳へ切替                                                  |
| P-13 | `QuoteSpecimen`     | typography   | コーナー括弧の引用標本。番号・前後切替・出典メタ                                                |
| P-14 | `KpiStrip`          | data-display | 5 枠 KPI 帯。期間切替・セル選択で定義と期間別値                                                 |
| P-15 | `PropertyInspector` | forms        | 形状プロパティ欄。W/H/R スクラブ・数値入力・影 / アクセント切替                                 |
| P-16 | `LayerList`         | tree         | レイヤー一覧。表示・ロック・上下移動・選択＋重ね合わせプレビュー                                |

### AI & Flow 8 種（AI & Flow Lab から製品化 / Wave 2）

`PromptBar`, `ThinkingTrace`, `StreamTextBlock`, `CitationChip`, `ApprovalGate`, `ShortcutSheet`, `OnboardingChecklist`, `SystemStatusStrip`

|  #   | コンポーネント        | 分類         | 用途・特徴                                                                                    |
| :--: | :-------------------- | :----------- | :-------------------------------------------------------------------------------------------- |
| A-01 | `PromptBar`           | forms        | 1px 罫の AI 入力シャーシ。添付チップ・モード・文字数・⌘+Enter 送信（くっ → こりっ）・送信ログ |
| A-02 | `ThinkingTrace`       | data-display | 折りたたみ実行トレース。ステップ行・ms バッジ・ころっ再生・完了スタンプ                       |
| A-03 | `StreamTextBlock`     | typography   | トークンストリーミング。6×14px 直角カーソル・再生 / 停止・進捗罫・こりっ完了                  |
| A-04 | `CitationChip`        | typography   | 本文中の [1][2][3] チップ。ホバー / フォーカス preview・クリック固定・Esc 解除                |
| A-05 | `ApprovalGate`        | overlays     | 実行前承認カード。コマンド / 差分サマリ・承認（こりっ）/ 却下（ぱつっ）/ リセット             |
| A-06 | `ShortcutSheet`       | overlays     | 分類付き 2 列ショートカット一覧。検索 / 絞り込み・実キー押下ハイライト                        |
| A-07 | `OnboardingChecklist` | actions      | 進捗バー＋完了消去（GrainList / AutoHeightGrain）＋SETUP DONE パネル＋リセット                |
| A-08 | `SystemStatusStrip`   | data-display | 3 粒キューブ状態帯。4 状態切替（ころっ）＋相談インラインリンク                                |

---

## 6. サブパスエクスポート（`package.json`）

- `@i484patch/i484-ui` — React コンポーネント・フック・トークン・モーション一式
- `@i484patch/i484-ui/tokens` — `I484_DEFAULT_ACCENT`, `I484_NEUTRAL_ACCENT`, `I484_PALETTE`, `I484_THEMES`, `getRelativeLuminance`, `isI484AccentId`, `isI484PigmentId`, `I484PigmentId`, `I484NeutralAccentId`, `I484AccentId`
- `@i484patch/i484-ui/motion` — 6 語彙モーション定数・スプリング・`I484_CASCADE`・`I484_VARIANTS`
- `@i484patch/i484-ui/styles.css` — React コンポーネント用スタイル一式（`tokens.css` 内包）
- `@i484patch/i484-ui/tokens.css` — フレームワーク非依存トークン層単体
- `@i484patch/i484-ui/fonts.css` — 同梱フォント（`Source Han Sans JP Heavy` / `M PLUS Rounded 1c`）
- `@i484patch/i484-ui/print.css` — 印刷専用ユーティリティ層単体
- `@i484patch/i484-ui/bridges/svg-art.css` — `i484-svg-art` ブリッジ（2 土台 × 無彩色の黒 + 和顔料 12 色）
- `@i484patch/i484-ui/bridges/slides.css` — `i484-slides` トークン一括ブリッジ

---

## 7. v1 追加コンポーネント（2025〜）

| 分類                         | エクスポート                                                                                                                                                                  |
| :--------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| レイアウト・タイポグラフィ   | `Container`, `Stack`, `HStack`, `VStack`, `Grid`, `VisuallyHidden`, `Heading`, `Text`, `Link`, `Code`, `ResizableSplit`                                                       |
| ボタン・フィードバック       | `BackTop`, `Result`                                                                                                                                                           |
| フォーム・入力               | `MultiSelect`, `TagInput`, `RangeSlider`, `ColorPicker`, `Mentions`, `Transfer`                                                                                               |
| 日付・時刻                   | `Calendar`, `DatePicker`, `TimePicker`                                                                                                                                        |
| データ表示                   | `DataGrid`, `Descriptions`, `Statistic`, `Timeline`, `TreeView`, `TreeSelect`, `Cascader`, `Carousel`, `Watermark`, `ImagePreview`                                            |
| ナビゲーション・オーバーレイ | `ContextMenu`, `Menubar`, `NavigationMenu`, `Steps`, `Tour`                                                                                                                   |
| i18n / ユーティリティ        | `I484Provider` の `locale` / `dir` / `messages`, `useI484T`, `useI484I18n`, `useI484Locale`, `useI484Direction`, `createI484I18n`, `sanitizeImageSrc`, `sanitizeHref`（内部） |
