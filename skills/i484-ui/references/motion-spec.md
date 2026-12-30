# Motion Spec — Hard Nata de Coco v2 / コリコリ感

`@i484patch/i484-ui` のモーションは **くっ / こりっ / すーっ / ぴたっ / ぱつっ / ころっ** の 6 語彙（＋キーボード起点の `0ms` 即応）に限定します。回転スピナー、`transition: all`、ホバーズーム、`ease-in`、強いバウンスは使いません。

## 1. 6 語彙

| 語彙                  | 性格                                            | CSS トークン                                                                                          | Motion 定数                                                                                                                           | 主な用途                                                                    |
| :-------------------- | :---------------------------------------------- | :---------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------- |
| **くっ（Press）**     | 1px 物理的に沈み込み、0.985x で押し込む（60ms） | `--i484-press-y: 1px` / `--i484-press-scale: 0.985` / `--i484-dur-press: 60ms`                        | `I484_PRESS_Y = 1` / `I484_PRESS_SCALE = 0.985`                                                                                       | 全ボタン・カード・チップ・クローズ・スワイプ開始                            |
| **こりっ（Detent）**  | 高剛性で crisp に決まる（120ms）                | `--i484-ease-detent: cubic-bezier(0.22, 1.04, 0.32, 1)` / `--i484-dur-detent: 120ms`                  | `I484_EASE_DETENT` / `I484_SPRING_DETENT` (`stiffness: 560, damping: 34, mass: 0.7`) / `I484_DETENT_KEYFRAMES` (`[1, 0.96, 1.02, 1]`) | Switch / Checkbox / コピー / 保存完了 / リアクション                        |
| **すーっ（Glide）**   | バウンス 0 の滑らかな移動                       | `--i484-ease-glide: cubic-bezier(0.2, 0.9, 0.3, 1)`                                                   | `I484_EASE_GLIDE` / `I484_SPRING_GLIDE` (`bounce: 0`)                                                                                 | 大面・パネル・レイアウトシフト・タブ滑走                                    |
| **ぴたっ（Settle）**  | 高密度に <1% オーバーシュートで着地             | `--i484-ease-settle: cubic-bezier(0.2, 1.01, 0.3, 1)` / `--i484-dur-settle: 220ms`                    | `I484_EASE_SETTLE` / `I484_SPRING_SETTLE` (`bounce: 0.04`) / `I484_SPRING_SETTLE_CARD` (`bounce: 0.02`)                               | ボタン復帰・カード・トースト・ポップアップ進入・スライダー着地              |
| **ぱつっ（Exit）**    | 余韻を残さない clean exit（110ms）              | `--i484-dur-exit: 110ms` / `--i484-ease-exit: cubic-bezier(0.2, 0.9, 0.3, 1)`                         | `I484_EASE_EXIT` / `I484_TRANSITION_EXIT` (`duration: 0.11`)                                                                          | パネル・ポップアップ・バックドロップ・トースト退出                          |
| **ころっ（Cascade）** | 複数の粒が連なる・こぼれる                      | `--i484-cascade-step: 30ms` / `--i484-cascade-drop-step: 22ms` / `--i484-cascade-max: 5`（最大 6 粒） | `I484_CASCADE` (`step: 0.03`, `maxIndex: 5`)                                                                                          | Menu / Select 展開・`KororoStack`・`KororoRating`・`KororoLoader`・OTP 完了 |

- オーバーシュート上限は 1% 未満（ぴたっ）。`transition: all` と `ease-in` は禁止。
- キーボード起点の操作は `0ms` 即応（`Tabs` / `SegmentedControl` のインジケーター、`Tabs` パネルと `AutoHeightGrain`、`DetentSlider` のサム、`Drawer` の ←/→ デッキ送り）。

## 2. 2 拍子と WAAPI

- 親→子の 2 拍子は `combo.parent`（すーっ）→ `combo.accent(delay)`（ぴたっ）。
- `ThumbSnapSheet` / `BottomSheet` はポインターサンプルから解放速度（px/ms）を算出し、`Math.abs(velocity) > 0.11` または距離閾値でスナップ／退出。境界外は `0.24` のラバーバンド抵抗。解放時はライブのインライン transform から WAAPI（ぴたっ / ぱつっ）でシームレスに接続し、`[data-ending-style]` は `110ms` ぱつっ。
- `SwipeDismissCard` は DOM ref 直接更新で 1:1 追従し、デッドゾーン後の `velocity < -0.35 px/ms` または距離閾値で確定。キャンセルは WAAPI でぴたっ復帰、確定時はぱつっ（`110ms`）で抜けてから実測 `height` + `marginBottom` を 0px に縮めて `onDismiss()`。`managedLayout` 指定時はフェード完了直後に `onDismiss()` を呼び、手動の高さ・余白縮小を行わず親のレイアウト系へ委ねる。
- `DetentSlider` はドラッグ中に磁気カーブで追従し、離した瞬間にぴたっ（`--i484-dur-settle` × `--i484-ease-settle`）で着地。キーボード操作時はサムの CSS スライドと `playThumbSettle` を省略して `0ms`。
- `CopyButton` / `StatusButton` は固定幅スロット内でその場こりっ確定 → ぴたっ復帰。
- サイド対応ポップアップ（`Popover` / `Menu` / `Tooltip` / `Select` / `Combobox` / `MultiSelect` / `DatePicker`）は `[data-side="bottom"|"top"|"left"|"right"]` から 4px 分の進入・退出オフセットを決め、`--transform-origin` を基準に拡大縮小。進入は `--i484-dur-fast` × ぴたっ、退出は `--i484-dur-exit` × ぱつっ。

## 3. レイアウト連続性（連動性の仕組み）

動的リストや状態切替の高さ変化は、個別のアニメーションを重ねず、次の 3 点でひと続きの「すーっ」として設計します。

| 対象                                                                                         | 仕組み                                                                                                                                          | 使うもの                                                                                                   |
| :------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| 動的リスト（追加・削除・並べ替え）                                                           | `LayoutGroup` + `AnimatePresence initial={false} mode="popLayout"` 内の `layout="position"` で兄弟の位置を FLIP 追従。各行は安定した key 付き。 | `<GrainList gap="sm"\|"md"\|"lg" as="div"\|"ul"\|"ol" ariaLabel>` + `<GrainListItem as="div"\|"li">`       |
| スワイプ解除カード                                                                           | Phase 1 のぱつっ完了後に即 `onDismiss()`。手動の高さ・margin 縮小と `swipeSlot` の margin-bottom を止め、`gap` と FLIP に委ねる。               | `<SwipeDismissCard managedLayout />`                                                                       |
| 状態切替・可変高さ領域（リスト ⇄ `EmptyState`、インライン `UndoToastGrain`、条件付きパネル） | `ResizeObserver` で実測し、外側の高さを すーっ で追従。キーボード起点時は `instant` で遷移を省略。                                              | `<AutoHeightGrain>`                                                                                        |
| 兄弟・コンテナのレイアウト連動                                                               | すべて同じ すーっ のスプリング（bounce 0）で揃える。`will-change` は宣言しない。                                                                | `I484_SPRING_GLIDE`（`visualDuration: 0.22`, `bounce: 0`）/ CSS は `--i484-dur-base` + `--i484-ease-glide` |

- `GrainListItem` は `initial={{ opacity: 0, y: -6, scale: 0.98 }}`、`animate={{ opacity: 1, y: 0, scale: 1 }}`、`exit={{ opacity: 0, scale: 0.96, transition: I484_TRANSITION_EXIT }}`、`transition={{ layout: I484_SPRING_GLIDE, opacity: I484_TRANSITION_FAST, default: I484_SPRING_GLIDE }}` を使います。
- これらは `I484Provider` の `<MotionConfig reducedMotion>` 配下で動作するため、低モーション設定時も自動で抑制されます。個別の `will-change` や手製の height / margin トランジションは追加しません。

## 4. View Transitions

| kind        | 表現                            | 用途                                   |
| :---------- | :------------------------------ | :------------------------------------- |
| `"pigment"` | クリック起点の円形波紋（420ms） | 無彩色の黒・和顔料 12 色スウォッチ切替 |
| `"base"`    | ワイプ（320ms）                 | light / dark 土台切替                  |

## 5. Reduced Motion / Print

- `[data-i484-reduced-motion="true"]` と `@media (prefers-reduced-motion: reduce)` で全 `--i484-dur-*` / `--i484-cascade-*` を `0ms`、`--i484-press-y: 0px`、`--i484-press-scale: 1` にし、WAAPI 利用コンポーネントも `prefersReducedMotion()` を参照。
- `@media print` で影・transition・animation を無効化し、`.i484-print-hide` / `.i484-screen-only` を非表示にする。
