# Motion Spec — Hard Nata de Coco v2

`@i484patch/i484-ui` のモーションは **ぐにっ / すーっ / すとんっ / かちっ / ころっ** の 5 語彙（＋キーボード起点の `0ms` 即応）に限定します。回転スピナー、`transition: all`、ホバーズーム、`ease-in`、強いバウンスは使いません。

## 1. 5 語彙

| 語彙                   | 性格                                                | CSS トークン                                                                                          | Motion 定数                                                                              | 主な用途                                                                    |
| :--------------------- | :-------------------------------------------------- | :---------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| **ぐにっ（Press）**    | 遅延ゼロで指に吸い付く均一な沈み込み（0.98x、80ms） | `--i484-press-scale: 0.98` / `--i484-dur-press: 80ms`                                                 | `I484_PRESS_SCALE = 0.98`                                                                | 全ボタン・カード・チップ・スワイプ開始                                      |
| **すーっ（Glide）**    | バウンス 0 の滑らかな移動                           | `--i484-ease-glide: cubic-bezier(0.2, 0.9, 0.3, 1)`                                                   | `I484_SPRING_GLIDE` / `I484_EASE_GLIDE` (`bounce: 0`)                                    | 大面・パネル・レイアウトシフト・タブ滑走                                    |
| **すとんっ（Settle）** | 1 回だけ小さく収まる                                | `--i484-ease-settle: cubic-bezier(0.22, 1.12, 0.36, 1)` / `--i484-dur-settle: 220ms`                  | `I484_SPRING_SETTLE` (`bounce: 0.14`) / `I484_SPRING_SETTLE_CARD` (`bounce: 0.07`)       | ボタン復帰・カード・トースト・スライダー着地                                |
| **かちっ（Confirm）**  | 強すぎないバウンスで crisp に決まる                 | `--i484-ease-confirm: cubic-bezier(0.25, 1.06, 0.35, 1)` / `--i484-dur-confirm: 160ms`                | `I484_SPRING_CONFIRM` (`bounce: 0.08`) / `I484_CONFIRM_KEYFRAMES` (`[1, 0.96, 1.02, 1]`) | Switch / Checkbox / コピー / 保存完了 / リアクション                        |
| **ころっ（Cascade）**  | 複数の粒が連なる・こぼれる                          | `--i484-cascade-step: 30ms` / `--i484-cascade-drop-step: 22ms` / `--i484-cascade-max: 5`（最大 6 粒） | `I484_CASCADE` (`delay`, `dropDelay`, `enterTransition`, `exitTransition`)               | Menu / Select 展開・`KororoStack`・`KororoRating`・`KororoLoader`・OTP 完了 |

- バウンス上限は 0.14（すとんっ / かちっ とも）。`bounce > 0.14` は禁止。
- キーボード起点の操作は `0ms` 即応。

## 2. 2 拍子と WAAPI

- 親→子の 2 拍子は `combo.parent`（すーっ）→ `combo.accent(delay)`（すとんっ）。
- `SwipeDismissCard` は DOM ref 直接更新で 1:1 追従し、キャンセルは WAAPI ですとんっ復帰、確定時は実測 `height` + `marginBottom` を 0px に縮めてから `onDismiss()`。`managedLayout` 指定時は 150ms のフェード完了直後に `onDismiss()` を呼び、手動の高さ・余白縮小を行わず親のレイアウト系へ委ねる。
- `DetentSlider` はドラッグ中に磁気カーブで追従し、離した瞬間に `--i484-dur-settle` × `--i484-ease-settle` で着地。
- `CopyButton` / `StatusButton` は固定幅スロット内でその場かちっ確定 → すとんっ復帰。

## 3. レイアウト連続性（連動性の仕組み）

動的リストや状態切替の高さ変化は、個別のアニメーションを重ねず、次の 3 点でひと続きの「すーっ」として設計します。

| 対象                                                                                         | 仕組み                                                                                                                                          | 使うもの                                                                                                   |
| :------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| 動的リスト（追加・削除・並べ替え）                                                           | `LayoutGroup` + `AnimatePresence initial={false} mode="popLayout"` 内の `layout="position"` で兄弟の位置を FLIP 追従。各行は安定した key 付き。 | `<GrainList gap="sm"\|"md"\|"lg" as="div"\|"ul"\|"ol" ariaLabel>` + `<GrainListItem as="div"\|"li">`       |
| スワイプ解除カード                                                                           | Phase 1 の 150ms フェード完了後に即 `onDismiss()`。手動の高さ・margin 縮小と `swipeSlot` の margin-bottom を止め、`gap` と FLIP に委ねる。      | `<SwipeDismissCard managedLayout />`                                                                       |
| 状態切替・可変高さ領域（リスト ⇄ `EmptyState`、インライン `UndoToastGrain`、条件付きパネル） | `ResizeObserver` で実測し、外側の高さを すーっ で追従。                                                                                         | `<AutoHeightGrain>`                                                                                        |
| 兄弟・コンテナのレイアウト連動                                                               | すべて同じ すーっ のスプリング（bounce 0）で揃える。`will-change` は宣言しない。                                                                | `I484_SPRING_GLIDE`（`visualDuration: 0.22`, `bounce: 0`）/ CSS は `--i484-dur-base` + `--i484-ease-glide` |

- `GrainListItem` は `initial={{ opacity: 0, y: -6, scale: 0.98 }}`、`animate={{ opacity: 1, y: 0, scale: 1 }}`、`exit={{ opacity: 0, scale: 0.96, transition: I484_TRANSITION_EXIT }}`、`transition={{ layout: I484_SPRING_GLIDE, opacity: I484_TRANSITION_FAST, default: I484_SPRING_GLIDE }}` を使います。
- これらは `I484Provider` の `<MotionConfig reducedMotion>` 配下で動作するため、低モーション設定時も自動で抑制されます。個別の `will-change` や手製の height / margin トランジションは追加しません。

## 4. View Transitions

| kind        | 表現                            | 用途                                   |
| :---------- | :------------------------------ | :------------------------------------- |
| `"pigment"` | クリック起点の円形波紋（420ms） | 無彩色の黒・和顔料 12 色スウォッチ切替 |
| `"base"`    | ワイプ（320ms）                 | light / dark 土台切替                  |

## 5. Reduced Motion / Print

- `[data-i484-reduced-motion="true"]` と `@media (prefers-reduced-motion: reduce)` で全 `--i484-dur-*` / `--i484-cascade-*` を `0ms` にし、WAAPI 利用コンポーネントも `matchMedia` を参照。
- `@media print` で影・transition・animation を無効化し、`.i484-print-hide` / `.i484-screen-only` を非表示にする。
