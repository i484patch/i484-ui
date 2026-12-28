# Motion Spec — Hard Nata de Coco v2

`@ishibashi/i484-ui` のモーションは **ぐにっ / すーっ / すとんっ / かちっ / ころっ** の 5 語彙（＋キーボード起点の `0ms` 即応）に限定します。回転スピナー、`transition: all`、ホバーズーム、`ease-in`、強いバウンスは使いません。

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
- `SwipeDismissCard` は DOM ref 直接更新で 1:1 追従し、キャンセルは WAAPI ですとんっ復帰、確定時は実測 `height` + `marginBottom` を 0px に縮めてから `onDismiss()`。
- `DetentSlider` はドラッグ中に磁気カーブで追従し、離した瞬間に `--i484-dur-settle` × `--i484-ease-settle` で着地。
- `CopyButton` / `StatusButton` は固定幅スロット内でその場かちっ確定 → すとんっ復帰。

## 3. View Transitions

| kind        | 表現                            | 用途                    |
| :---------- | :------------------------------ | :---------------------- |
| `"pigment"` | クリック起点の円形波紋（420ms） | 12 和顔料スウォッチ切替 |
| `"base"`    | ワイプ（320ms）                 | light / dark 土台切替   |

## 4. Reduced Motion / Print

- `[data-i484-reduced-motion="true"]` と `@media (prefers-reduced-motion: reduce)` で全 `--i484-dur-*` / `--i484-cascade-*` を `0ms` にし、WAAPI 利用コンポーネントも `matchMedia` を参照。
- `@media print` で影・transition・animation を無効化し、`.i484-print-hide` / `.i484-screen-only` を非表示にする。
