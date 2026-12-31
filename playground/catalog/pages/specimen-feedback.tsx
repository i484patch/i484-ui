import { useState } from "react";

import {
  ComboClickCounter,
  CornerPulseFrame,
  FocusBracketTracker,
  MechanicalFlag,
  SlideUnlockBar,
} from "../../../src/components/specimen-feedback.tsx";
import type {
  ComboClickCounterState,
  FocusBracketTrackerItem,
  MechanicalFlagState,
} from "../../../src/components/specimen-feedback.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol, DemoRow } from "../ui.tsx";

const HINT_STYLE = {
  fontSize: "0.75rem",
  lineHeight: 1.6,
  color: "var(--i484-muted)",
} as const;

const READOUT_STYLE = {
  fontSize: "0.75rem",
  color: "var(--i484-muted)",
  fontVariantNumeric: "tabular-nums",
} as const;

/* ============================================================================
 * MechanicalFlag demos
 * ============================================================================ */

const CUSTOM_FLAG_STATES: readonly MechanicalFlagState[] = [
  {
    id: "offline",
    label: "OFF",
    sublabel: "停止",
    hint: "停止中 — 接続を待っています",
    tone: "neutral",
  },
  {
    id: "queued",
    label: "WAIT",
    sublabel: "待機列",
    hint: "送信待ちが 3 件あります",
    tone: "warning",
  },
  {
    id: "synced",
    label: "DONE",
    sublabel: "同期完了",
    hint: "すべての記録を同期しました",
    tone: "success",
  },
];

function MechanicalFlagDemo() {
  const [state, setState] = useState("idle");

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <MechanicalFlag onChange={setState} />
      <span aria-live="polite" style={READOUT_STYLE}>
        state: {state}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        フラグ板を押すか下のボタンで状態を切り替えます。プレートは 140ms の こりっ
        で軸を中心に倒れ込むように入れ替わります。
      </p>
    </DemoCol>
  );
}

function MechanicalFlagCustomDemo() {
  const [state, setState] = useState("queued");

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <MechanicalFlag
        defaultValue="queued"
        kicker="SYNC STATUS"
        onChange={setState}
        states={CUSTOM_FLAG_STATES}
        value={state}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        custom state: {state}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * FocusBracketTracker demos
 * ============================================================================ */

const CUSTOM_FOCUS_ITEMS: readonly FocusBracketTrackerItem[] = [
  { id: "frame", label: "枠" },
  { id: "text", label: "文字" },
  { id: "image", label: "画像" },
];

function FocusBracketTrackerDemo() {
  const [selected, setSelected] = useState(0);

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <FocusBracketTracker onSelectedChange={setSelected} />
      <span aria-live="polite" style={READOUT_STYLE}>
        selected: {selected}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        1px の 4 コーナー枠がホバー / フォーカス中のタイルに追従し、220ms の すーっ と ぴたっ
        で収まります。クリックで選択を固定します。
      </p>
    </DemoCol>
  );
}

function FocusBracketTrackerControlledDemo() {
  const [index, setIndex] = useState(1);

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <FocusBracketTracker
        hint="3 つのカスタムタイルを矢印キー / クリックで確認"
        items={CUSTOM_FOCUS_ITEMS}
        onSelectedChange={setIndex}
        selectedIndex={index}
      />
      <DemoRow>
        <span aria-live="polite" style={READOUT_STYLE}>
          controlled index: {index}
        </span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * SlideUnlockBar demos
 * ============================================================================ */

function SlideUnlockBarDemo() {
  const [locked, setLocked] = useState(false);
  const [events, setEvents] = useState(0);

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <SlideUnlockBar
        onConfirm={() => setEvents((count) => count + 1)}
        onLockedChange={setLocked}
        onReset={() => setEvents((count) => count + 1)}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        locked: {String(locked)} / events: {events}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        ハンドルを 86% の目盛りまで引く、または End キーで確定します。確定後はトラックが成功色に
        こりっと反転し、リセットで 0% へ戻ります。
      </p>
    </DemoCol>
  );
}

function SlideUnlockBarLockedDemo() {
  const [locked, setLocked] = useState(true);

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <SlideUnlockBar
        defaultLocked
        hint="End キー / 右端ドラッグで確定"
        onLockedChange={setLocked}
        resetLabel="解除して戻す"
        locked={locked}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        initial locked: {String(locked)}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * ComboClickCounter demos
 * ============================================================================ */

function ComboClickCounterDemo() {
  const [state, setState] = useState<ComboClickCounterState>({
    streak: 0,
    total: 0,
    locked: false,
    filled: 0,
  });

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <ComboClickCounter onStateChange={setState} />
      <span aria-live="polite" style={READOUT_STYLE}>
        streak {state.streak} / total {state.total} / locked {String(state.locked)}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        1.6 秒以内に連続タップすると 5 粒のストリークメーターが ころっと 点灯し、 5
        回でアクセントのバッジにロックされます。
      </p>
    </DemoCol>
  );
}

function ComboClickCounterCustomDemo() {
  const [state, setState] = useState<ComboClickCounterState>({
    streak: 0,
    total: 0,
    locked: false,
    filled: 0,
  });

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <ComboClickCounter cubes={6} onStateChange={setState} resetMs={800} target={3} />
      <span aria-live="polite" style={READOUT_STYLE}>
        target 3 / cubes 6 / total {state.total}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * CornerPulseFrame demos
 * ============================================================================ */

function CornerPulseFrameDemo() {
  const [count, setCount] = useState(0);

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <CornerPulseFrame onPulse={setCount} />
      <span aria-live="polite" style={READOUT_STYLE}>
        pulses: {count}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        押すたびに 1px のエコー枠が外側へ +6px 広がり、140ms の ぱつっ で消えます。連打しても 最大 3
        枚まで同時に走ります。
      </p>
    </DemoCol>
  );
}

function CornerPulseFrameCustomDemo() {
  const [count, setCount] = useState(0);

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <CornerPulseFrame
        actionLabel="保存"
        ariaLabel="保存を実行"
        hint="children でキューブの中身を差し替えられます"
        kicker="SAVE ACTION"
        onPulse={setCount}
      >
        <span
          style={{
            fontFamily: "var(--i484-font-mono)",
            fontSize: "0.625rem",
            fontWeight: 700,
            letterSpacing: "var(--i484-tracking-wide)",
          }}
        >
          SAVE
        </span>
        <span style={{ fontSize: "0.6875rem", fontWeight: 600 }}>保存</span>
      </CornerPulseFrame>
      <span aria-live="polite" style={READOUT_STYLE}>
        custom pulses: {count}
      </span>
    </DemoCol>
  );
}

export const specimenFeedbackPages: CatalogPage[] = [
  {
    slug: "mechanical-flag",
    title: "MechanicalFlag",
    subtitle: "硬質フリップ状態フラッグ",
    group: "data-display",
    signature: true,
    description:
      "状態フリップフラッグです。IDLE / SYNC / OK / ERR などをプレートを押して順送りし、状態ごとに硬い色面とアイコンで示します。",
    components: ["MechanicalFlag"],
    keywords: ["flag", "status", "state", "flip", "フラグ", "状態", "切替", "ステータス"],
    examples: [
      {
        id: "basic",
        title: "IDLE / SYNC / OK / ERR を切り替える",
        description:
          "既定の 4 状態を表示します。プレートのクリックで次の状態へ進み、下の 4 ボタンで直接選べます。",
        code: `function MechanicalFlagDemo() {
  const [state, setState] = useState("idle");

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <MechanicalFlag onChange={setState} />
      <span>state: {state}</span>
    </DemoCol>
  );
}`,
        render: () => <MechanicalFlagDemo />,
      },
      {
        id: "custom",
        title: "カスタム状態と制御 value",
        description:
          "states で任意の id / label / sublabel / hint / tone を渡し、value を制御しています。",
        code: `const STATES = [
  { id: "offline", label: "OFF", sublabel: "停止", hint: "停止中", tone: "neutral" },
  { id: "queued", label: "WAIT", sublabel: "待機列", hint: "送信待ち", tone: "warning" },
  { id: "synced", label: "DONE", sublabel: "同期完了", hint: "同期済み", tone: "success" },
];

function MechanicalFlagCustomDemo() {
  const [state, setState] = useState("queued");

  return (
    <MechanicalFlag
      states={STATES}
      value={state}
      onChange={setState}
      kicker="SYNC STATUS"
    />
  );
}`,
        render: () => <MechanicalFlagCustomDemo />,
      },
    ],
    props: [
      {
        name: "states",
        type: "readonly MechanicalFlagState[]",
        description:
          "状態配列。各項目は id / label と任意の sublabel / hint / icon / tone を持ちます。省略時は IDLE / SYNC / OK / ERR です。",
      },
      {
        name: "value",
        type: "string",
        description: "制御用の状態 id。",
      },
      {
        name: "defaultValue",
        type: "string",
        description: "未制御時の初期状態 id。省略時は先頭の状態です。",
      },
      {
        name: "onChange",
        type: "(id: string) => void",
        description: "プレートまたは状態ボタンで状態が変わるときに id を通知します。",
      },
      {
        name: "kicker",
        type: "string",
        defaultValue: '"MECHANICAL FLAG"',
        description: "ヘッダー左の小さな見出し。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "プレートはネイティブ button で、aria-label に現在のラベル・サブレーベル・操作説明を含みます。",
      "状態ボタン群は fieldset（aria-label 付き）にまとめ、各ボタンは aria-pressed に選択状態を持ちます。",
      'ヒント文は aria-live="polite" で更新され、状態遷移を読み上げます。',
      "tone は neutral / warning / success / danger に対応し、色だけでなくラベル・アイコン・サブレーベルでも状態を伝えます。",
      "プレートの入れ替えは 140ms の detent アニメーションで、prefers-reduced-motion では無効になります。",
    ],
    notes: [
      "tone を省略すると neutral として扱い、Clock アイコンが既定になります。",
      "value を渡すと制御になり、クリックしても内部状態は更新されません。",
      "状態数が 1 件でも順送りで同じ状態が選ばれます。",
    ],
    related: ["status-pill", "status-button", "badge"],
  },
  {
    slug: "focus-bracket-tracker",
    title: "FocusBracketTracker",
    subtitle: "フォーカス追跡コーナー枠",
    group: "actions",
    signature: true,
    description:
      "フォーカス追跡レチールです。タイル上をホバー / フォーカスすると、実測した 4 コーナーの 1px アクセント枠が滑って追従します。",
    components: ["FocusBracketTracker"],
    keywords: ["focus", "reticle", "bracket", "tile", "tool", "フォーカス", "枠", "追従", "タイル"],
    examples: [
      {
        id: "basic",
        title: "4 つのツールタイルを追従",
        description:
          "既定の 選択 / 描画 / 拡大 / 移動 を表示します。ホバー・フォーカスで枠が移動し、クリックで選択を固定します。",
        code: `function FocusBracketTrackerDemo() {
  const [selected, setSelected] = useState(0);

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <FocusBracketTracker onSelectedChange={setSelected} />
      <span>selected: {selected}</span>
    </DemoCol>
  );
}`,
        render: () => <FocusBracketTrackerDemo />,
      },
      {
        id: "controlled",
        title: "制御 selectedIndex とカスタムタイル",
        description: "items を 3 つに差し替え、selectedIndex を親で制御しています。",
        code: `const ITEMS = [
  { id: "frame", label: "枠" },
  { id: "text", label: "文字" },
  { id: "image", label: "画像" },
];

function FocusBracketTrackerControlledDemo() {
  const [index, setIndex] = useState(1);

  return (
    <FocusBracketTracker
      items={ITEMS}
      selectedIndex={index}
      onSelectedChange={setIndex}
      hint="3 つのカスタムタイルを確認"
    />
  );
}`,
        render: () => <FocusBracketTrackerControlledDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly FocusBracketTrackerItem[]",
        description:
          "タイル配列。各項目は id / label と任意の icon を持ちます。省略時は 4 つのツールを表示します。",
      },
      {
        name: "selectedIndex",
        type: "number",
        description: "制御用の選択タイル index。",
      },
      {
        name: "defaultSelectedIndex",
        type: "number",
        defaultValue: "0",
        description: "未制御時の初期選択 index。",
      },
      {
        name: "onSelectedChange",
        type: "(index: number) => void",
        description: "タイルをクリックして選択を固定したときに index を通知します。",
      },
      {
        name: "kicker",
        type: "string",
        defaultValue: '"FOCUS BRACKET"',
        description: "ヘッダー左の小さな見出し。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue:
          'i18n 既定 "ホバー / フォーカスで 1px コーナー枠が追従（{label}）— クリックで選択を固定"',
        description: "フッターの補足テキスト。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "ツール"',
        description: "タイルグループのアクセシブル名。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      'タイル群は role="group" と aria-label を持ち、各タイルはネイティブ button で aria-pressed に選択状態を持ちます。',
      "ホバー・フォーカス・選択の優先順位でアクティブタイルを決め、フォーカスが外れると選択タイルへ戻ります。",
      "レチールは aria-hidden の装飾で、実測した left / top / width / height に 3px のパディングを足して描画します。",
      "prefers-reduced-motion ではレチールと切り替えの遷移を無効にします。",
    ],
    notes: [
      "枠の位置は useLayoutEffect と ResizeObserver で実測し、同じ寸法のときは再描画を避けます。",
      "selectedIndex を渡すと制御、省略すると defaultSelectedIndex を初期値とする未制御になります。",
      "items が空のときは枠を描画しません。",
    ],
    related: ["grain-dock", "segmented-control", "tabs"],
  },
  {
    slug: "slide-unlock-bar",
    title: "SlideUnlockBar",
    subtitle: "スライド確定バー",
    group: "actions",
    signature: true,
    description:
      "スライド確定バーです。レンジ入力を 86% のデテントまで滑らせると確定状態にロックし、成功色のキューブとチェックに切り替わります。",
    components: ["SlideUnlockBar"],
    keywords: ["unlock", "slide", "confirm", "slider", "スライド", "確定", "ロック", "解除"],
    examples: [
      {
        id: "basic",
        title: "スライドして確定しリセットする",
        description:
          "ハンドルを右へスライドするか、フォーカスして End キーを押すと確定します。確定後はリセットボタンが有効になります。",
        code: `function SlideUnlockBarDemo() {
  const [locked, setLocked] = useState(false);
  const [events, setEvents] = useState(0);

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <SlideUnlockBar
        onLockedChange={setLocked}
        onConfirm={() => setEvents((count) => count + 1)}
        onReset={() => setEvents((count) => count + 1)}
      />
      <span>locked: {String(locked)} / events: {events}</span>
    </DemoCol>
  );
}`,
        render: () => <SlideUnlockBarDemo />,
      },
      {
        id: "locked",
        title: "初期ロック状態と制御 locked",
        description:
          "defaultLocked でロック済みから始め、locked を制御しています。リセットラベルも変更しています。",
        code: `function SlideUnlockBarLockedDemo() {
  const [locked, setLocked] = useState(true);

  return (
    <SlideUnlockBar
      defaultLocked
      locked={locked}
      onLockedChange={setLocked}
      resetLabel="解除して戻す"
      hint="End キー / 右端ドラッグで確定"
    />
  );
}`,
        render: () => <SlideUnlockBarLockedDemo />,
      },
    ],
    props: [
      {
        name: "threshold",
        type: "number",
        defaultValue: "86",
        description: "確定と判定するレンジ値（1〜100 にクランプ）。",
      },
      {
        name: "step",
        type: "number",
        defaultValue: "12",
        description: "矢印キー 1 回の移動量。",
      },
      {
        name: "locked",
        type: "boolean",
        description: "制御用の確定状態。",
      },
      {
        name: "defaultLocked",
        type: "boolean",
        defaultValue: "false",
        description: "未制御時の初期確定状態。",
      },
      {
        name: "onLockedChange",
        type: "(locked: boolean) => void",
        description: "確定またはリセットで状態が変わるときに通知します。",
      },
      {
        name: "onConfirm",
        type: "() => void",
        description: "デテントを越えて確定したときに呼ばれます。",
      },
      {
        name: "onReset",
        type: "() => void",
        description: "確定後にリセットされたときに呼ばれます。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "右へスライドして確定"',
        description: "レンジ入力のアクセシブル名。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: 'i18n 既定 "右端までドラッグ / End キーで確定"',
        description: "未確定時のステータス文言。",
      },
      {
        name: "resetLabel",
        type: "string",
        defaultValue: 'i18n 既定 "リセット"',
        description: "リセットボタンの表示文字。",
      },
      {
        name: "kicker",
        type: "string",
        defaultValue: '"SLIDE UNLOCK"',
        description: "ヘッダー左の小さな見出し。",
      },
      {
        name: "lockedLabel",
        type: "string",
        defaultValue: '"LOCKED"',
        description: "確定時のヘッダー右の読み出し。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "実体はネイティブの input[type=range] で、aria-label と aria-valuetext（スライド n% / 確定済み）を持ちます。タッチ操作向けに透明化しつつ 44px の操作域を確保しています。",
      "ArrowRight / ArrowUp で step ずつ進み、End で即確定、ArrowLeft / ArrowDown で戻り、Home / Escape で 0% に戻ります。",
      "確定するとレンジ入力は disabled になり、リセットボタンが有効になります。",
      'ステータスは aria-live="polite" で確定を読み上げます。',
      "確定時の色面とハンドルは 120ms の detent で反転し、prefers-reduced-motion では無効になります。",
    ],
    notes: [
      "確定時は内部値が 100 に固定され、--slide-ratio が 1 になります。",
      "locked を渡すと制御になり、内部状態は更新しません。",
      "ポインタ操作はレンジ入力のドラッグをそのまま利用し、離した時点でデテント未満なら 0 に戻ります。",
    ],
    related: ["hold-confirm-button", "confirm-swap-button", "detent-slider"],
  },
  {
    slug: "combo-click-counter",
    title: "ComboClickCounter",
    subtitle: "連続クリックコンボ計",
    group: "actions",
    signature: true,
    description:
      "連続タップカウンターです。素早いタップを数えて角張った 5 粒のストリークメーターを埋め、閾値でアクセントバッジにロックします。",
    components: ["ComboClickCounter"],
    keywords: [
      "combo",
      "counter",
      "streak",
      "tap",
      "click",
      "コンボ",
      "連打",
      "カウント",
      "ストリーク",
    ],
    examples: [
      {
        id: "basic",
        title: "5 連打でロックする",
        description:
          "既定は 5 回・1.6 秒リセットです。素早く 5 回タップするとロックされ、リセットボタンで 0 に戻ります。",
        code: `function ComboClickCounterDemo() {
  const [state, setState] = useState({ streak: 0, total: 0, locked: false, filled: 0 });

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <ComboClickCounter onStateChange={setState} />
      <span>streak {state.streak} / total {state.total} / locked {String(state.locked)}</span>
    </DemoCol>
  );
}`,
        render: () => <ComboClickCounterDemo />,
      },
      {
        id: "custom",
        title: "3 回ターゲット・6 粒・0.8 秒",
        description: "target=3、cubes=6、resetMs=800 に変更した例です。",
        code: `<ComboClickCounter target={3} cubes={6} resetMs={800} onStateChange={setState} />`,
        render: () => <ComboClickCounterCustomDemo />,
      },
    ],
    props: [
      {
        name: "target",
        type: "number",
        defaultValue: "5",
        description: "ロックに必要な連続タップ数（1〜12 にクランプ）。",
      },
      {
        name: "cubes",
        type: "number",
        defaultValue: "target と同じ",
        description: "ストリークメーターの粒数（1〜12 にクランプ）。",
      },
      {
        name: "resetMs",
        type: "number",
        defaultValue: "1600",
        description: "無操作でストリークをリセットするまでの時間（ミリ秒）。",
      },
      {
        name: "onStateChange",
        type: "(state: ComboClickCounterState) => void",
        description:
          "タップ・リセット・タイマー満了時に streak / total / locked / filled を通知します。",
      },
      {
        name: "kicker",
        type: "string",
        defaultValue: '"COMBO COUNTER"',
        description: "ヘッダー左の小さな見出し。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "タップ対象は aria-label 付きのネイティブ button で、現在の連続数は大きな数字とバッジで表示します。",
      "粒メーターは aria-hidden の装飾で、バッジとメーター値のテキストが状態を伝えます。",
      "リセットボタンは未操作時に disabled、ロック後も押せます。",
      "粒の点灯とバッジのスナップは 120ms の detent、カスケード遅延は --i484-cascade-step を使います。prefers-reduced-motion で無効になります。",
    ],
    notes: [
      "タイマー満了時は streak のみ 0 に戻り、累計回数 total は保持します。",
      "ロック後はタイマーを停止し、追加タップでも streak と total は増え続けます。",
      "コンポーネントのアンマウント時にリセットタイマーを解放します。",
    ],
    related: ["kachi-reaction", "kinetic-counter", "status-button"],
  },
  {
    slug: "corner-pulse-frame",
    title: "CornerPulseFrame",
    subtitle: "1px 枠拡張クリック反応",
    group: "actions",
    signature: true,
    description:
      "1px 枠エコーアクションです。アクション立方体を押すと、外側へ +6px 広がる 1px のヘアライン枠が 140ms のぱつっで消えます。",
    components: ["CornerPulseFrame"],
    keywords: ["pulse", "echo", "frame", "action", "click", "パルス", "エコー", "枠", "アクション"],
    examples: [
      {
        id: "basic",
        title: "PING でエコー枠を放つ",
        description:
          "アクション立方体を押すと PING カウンターが増え、エコー枠が最大 3 枚まで同時に広がります。",
        code: `function CornerPulseFrameDemo() {
  const [count, setCount] = useState(0);

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <CornerPulseFrame onPulse={setCount} />
      <span>pulses: {count}</span>
    </DemoCol>
  );
}`,
        render: () => <CornerPulseFrameDemo />,
      },
      {
        id: "custom",
        title: "children でキューブ内容を差し替える",
        description:
          "actionLabel / ariaLabel / kicker / hint を変更し、children に独自の表示を入れています。",
        code: `<CornerPulseFrame
  kicker="SAVE ACTION"
  actionLabel="保存"
  ariaLabel="保存を実行"
  hint="children でキューブの中身を差し替えられます"
  onPulse={setCount}
>
  <span>SAVE</span>
  <span>保存</span>
</CornerPulseFrame>`,
        render: () => <CornerPulseFrameCustomDemo />,
      },
    ],
    props: [
      {
        name: "children",
        type: "ReactNode",
        description:
          "キューブ内の任意コンテンツ。省略時は Target アイコンと actionLabel を表示します。",
      },
      {
        name: "actionLabel",
        type: "string",
        defaultValue: '"PING"',
        description: "既定コンテンツの下部ラベル。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "アクションを実行"',
        description: "アクションボタンのアクセシブル名。",
      },
      {
        name: "kicker",
        type: "string",
        defaultValue: '"CORNER PULSE"',
        description: "ヘッダー左の小さな見出し。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: 'i18n 既定 "クリックで 1px エコー枠が +6px 拡張 — 140ms で消滅"',
        description: "下部の補足テキスト。",
      },
      {
        name: "onPulse",
        type: "(count: number) => void",
        description: "押した回数（1 始まり）を通知します。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "アクション立方体は aria-label 付きのネイティブ button で、Enter / Space からも実行できます。",
      'PING 回数は aria-live="polite" の <output> で読み上げます。',
      "エコー枠は aria-hidden の装飾で、animationend で自身を除去します。",
      "エコーは 140ms の exit（ぱつっ）で拡張し、prefers-reduced-motion では即時になります。",
    ],
    notes: [
      "エコーは直近 2 枚 + 新しい 1 枚の最大 3 枚まで同時に保持します。",
      "onPulse は押した回数を 1, 2, 3... と通知します。",
      "children を渡すと既定のアイコンとラベルは描画されません。",
    ],
    related: ["button", "copy-button", "card"],
  },
];
