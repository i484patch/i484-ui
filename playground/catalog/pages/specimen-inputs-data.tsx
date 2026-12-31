import { useState } from "react";

import { Button } from "../../../src/components/button.tsx";
import {
  HairlineSparkline,
  HeatGrainStrip,
  MechanicalStepper,
  SpecimenMeter,
  TactileNumpad,
  TypographicStampClock,
} from "../../../src/components/specimen-inputs-data.tsx";
import type { HairlineSparklinePoint } from "../../../src/components/specimen-inputs-data.tsx";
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
 * MechanicalStepper demos
 * ============================================================================ */

function MechanicalStepperDemo() {
  const [value, setValue] = useState(7);

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <MechanicalStepper
        label="COUNTER / 0–20"
        max={20}
        min={0}
        step={1}
        value={value}
        onChange={(next) => setValue(next)}
      />
      <DemoRow>
        <Button onClick={() => setValue(0)} size="sm" variant="soft">
          0 に戻す
        </Button>
        <span aria-live="polite" style={READOUT_STYLE}>
          value: {value}
        </span>
      </DemoRow>
      <p className="docs-demoNote" style={HINT_STYLE}>
        クリック / 矢印キーで ±1。min / max の端では 120ms
        の硬いストッパー反動（リコイル）が返ります。
      </p>
    </DemoCol>
  );
}

function MechanicalStepperBoundsDemo() {
  const [value, setValue] = useState(5);

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <MechanicalStepper
        defaultValue={5}
        formatValue={(current) => `${current} 個`}
        label="STOCK"
        max={5}
        min={-5}
        step={1}
        value={value}
        onChange={setValue}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        value: {value}（範囲 -5〜5）
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * TactileNumpad demos
 * ============================================================================ */

function TactileNumpadDemo() {
  const [entry, setEntry] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <DemoCol style={{ maxWidth: 280 }}>
      <TactileNumpad
        label="CODE"
        maxLength={6}
        onChange={setEntry}
        onSubmit={setSubmitted}
        value={entry}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        value: {entry || "（空）"} / 送信: {submitted ?? "未送信"}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        3×4 のメカニカルキー。数字キーと Backspace
        のキーボード入力にも対応し、桁が埋まると入力は止まります。
      </p>
    </DemoCol>
  );
}

function TactileNumpadUncontrolledDemo() {
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <DemoCol style={{ maxWidth: 280 }}>
      <TactileNumpad
        label="PIN"
        maxLength={4}
        onSubmit={(value) => setSubmitted(value)}
        submitLabel="確定"
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        最後の送信: {submitted ?? "まだ送信していません"}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        未制御の例です。送信すると表示がクリアされ、送信値が onSubmit
        に渡されます。空のまま送信すると「未入力」状態になります。
      </p>
    </DemoCol>
  );
}

/* ============================================================================
 * SpecimenMeter demos
 * ============================================================================ */

function SpecimenMeterDemo() {
  const [value, setValue] = useState(36);

  return (
    <DemoCol>
      <SpecimenMeter defaultValue={36} onValueChange={setValue} />
      <span aria-live="polite" style={READOUT_STYLE}>
        target value: {value} / 20 bars
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        20 本のマットなセグメントが値に追従し、ピークはピーク保持マーカーとして 1
        秒間残ってから静かに落ちます。
      </p>
    </DemoCol>
  );
}

function SpecimenMeterCustomDemo() {
  const [value, setValue] = useState(72);

  return (
    <DemoCol>
      <SpecimenMeter
        bars={10}
        label="CUSTOM METER"
        onValueChange={setValue}
        peakHoldMs={600}
        presets={[
          { label: "START", value: 10 },
          { label: "MID", value: 50 },
          { label: "FULL", value: 100 },
        ]}
        unit="%"
        value={value}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        value: {value}% / bars: 10 / peakHoldMs: 600
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * HairlineSparkline demos
 * ============================================================================ */

const SPARK_DATA: readonly HairlineSparklinePoint[] = [
  { id: "m1", label: "1月", shortLabel: "1", value: 42 },
  { id: "m2", label: "2月", shortLabel: "2", value: 58 },
  { id: "m3", label: "3月", shortLabel: "3", value: 51 },
  { id: "m4", label: "4月", shortLabel: "4", value: 67 },
  { id: "m5", label: "5月", shortLabel: "5", value: 74 },
  { id: "m6", label: "6月", shortLabel: "6", value: 63 },
  { id: "m7", label: "7月", shortLabel: "7", value: 81 },
  { id: "m8", label: "8月", shortLabel: "8", value: 72 },
  { id: "m9", label: "9月", shortLabel: "9", value: 90 },
  { id: "m10", label: "10月", shortLabel: "10", value: 86 },
  { id: "m11", label: "11月", shortLabel: "11", value: 95 },
  { id: "m12", label: "12月", shortLabel: "12", value: 88 },
];

function HairlineSparklineDemo() {
  const [activeIndex, setActiveIndex] = useState(8);

  return (
    <DemoCol>
      <HairlineSparkline
        activeIndex={activeIndex}
        data={SPARK_DATA}
        defaultActiveIndex={8}
        label="SPECIMEN TREND / 12ヶ月"
        onActiveIndexChange={setActiveIndex}
        unit="pt"
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        pinned index: {activeIndex}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        列をホバーすると 1px の十字罫がぴたっと吸着し、クリックで表示を固定します。棒の間は 1px
        の階段罫でつながります。
      </p>
    </DemoCol>
  );
}

function HairlineSparklineCompactDemo() {
  const data: readonly HairlineSparklinePoint[] = [
    { label: "Q1", value: 12 },
    { label: "Q2", value: 28 },
    { label: "Q3", value: 21 },
    { label: "Q4", value: 35 },
  ];

  return (
    <DemoCol style={{ maxWidth: 420 }}>
      <HairlineSparkline data={data} defaultActiveIndex={3} label="QUARTERLY" unit="件" />
      <p className="docs-demoNote" style={HINT_STYLE}>
        4 点の少データ例。max を省略すると値の最大値から余白のある目盛りを自動計算します。
      </p>
    </DemoCol>
  );
}

/* ============================================================================
 * HeatGrainStrip demos
 * ============================================================================ */

const HEAT_COLUMNS = ["月", "火", "水", "木", "金", "土", "日"] as const;
const HEAT_ROWS = [
  { id: "morning", label: "朝", values: [1, 2, 2, 3, 2, 1, 0] },
  { id: "noon", label: "昼", values: [2, 3, 4, 3, 4, 2, 1] },
  { id: "night", label: "夜", values: [0, 1, 2, 2, 3, 3, 2] },
] as const;

function HeatGrainStripDemo() {
  const [rows, setRows] = useState<number[][]>(() => HEAT_ROWS.map((row) => [...row.values]));

  return (
    <DemoCol style={{ maxWidth: 520 }}>
      <HeatGrainStrip columns={HEAT_COLUMNS} onChange={setRows} rows={HEAT_ROWS} value={rows} />
      <p className="docs-demoNote" style={HINT_STYLE}>
        各粒をクリックすると墨濃度が 0 → 4 で循環し、行合計と総計がリアルタイムに更新されます。
      </p>
    </DemoCol>
  );
}

function HeatGrainStripReadOnlyDemo() {
  return (
    <DemoCol style={{ maxWidth: 420 }}>
      <HeatGrainStrip
        columns={["A", "B", "C", "D", "E"]}
        interactive={false}
        maxLevel={2}
        rows={[
          { id: "a", label: "上段", values: [0, 1, 2, 1, 0] },
          { id: "b", label: "下段", values: [2, 2, 1, 0, 1] },
        ]}
      />
      <p className="docs-demoNote" style={HINT_STYLE}>
        読み取り専用・5 列・3 段階（maxLevel=2）の例です。interactive=false でセルを無効化します。
      </p>
    </DemoCol>
  );
}

/* ============================================================================
 * TypographicStampClock demos
 * ============================================================================ */

const FIXED_STAMP_DATE = new Date(2026, 0, 15, 9, 41, 7);

function TypographicStampClockDemo() {
  const [lastStamp, setLastStamp] = useState<string | null>(null);

  return (
    <DemoCol style={{ maxWidth: 420 }}>
      <TypographicStampClock
        hint="秒は毎秒こりっと送り、刻印は下に固定されます。"
        onStamp={(timestamp) => setLastStamp(timestamp.toTimeString().slice(0, 8))}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        最後に刻印した時刻: {lastStamp ?? "まだありません"}
      </span>
    </DemoCol>
  );
}

function TypographicStampClockFixedDemo() {
  const [stamps, setStamps] = useState(0);

  return (
    <DemoCol style={{ maxWidth: 420 }}>
      <TypographicStampClock
        live={false}
        now={FIXED_STAMP_DATE}
        onStamp={() => setStamps((count) => count + 1)}
        stampLabel="この時刻を刻印"
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        刻印回数: {stamps}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        now と live=false で時刻を固定した例です。now
        を渡すとタイマーは動かず、ボタンの刻印もその時刻を保存します。
      </p>
    </DemoCol>
  );
}

export const specimenInputsDataPages: CatalogPage[] = [
  {
    slug: "mechanical-stepper",
    title: "MechanicalStepper",
    subtitle: "クリック式メカニカルステッパー",
    group: "forms",
    signature: true,
    description:
      "クリック式の数値ステッパーです。下まで沈む押し込みボタン（くっ）と、min / max の端で返る硬いストッパー反動（こりっ）を備え、制御・未制御の value / defaultValue / onChange に対応します。",
    components: ["MechanicalStepper"],
    keywords: [
      "stepper",
      "number",
      "counter",
      "ステッパー",
      "数値",
      "増減",
      "min",
      "max",
      "recoil",
    ],
    examples: [
      {
        id: "controlled",
        title: "制御値と 0〜20 の範囲",
        description:
          "value / onChange で値を制御しています。左右のボタンは押し込むと 2px 沈み、矢印キーでも同じステップ幅で増減できます。",
        code: `function MechanicalStepperDemo() {
  const [value, setValue] = useState(7);

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <MechanicalStepper
        label="COUNTER / 0–20"
        min={0}
        max={20}
        step={1}
        value={value}
        onChange={setValue}
      />
      <span>value: {value}</span>
    </DemoCol>
  );
}`,
        render: () => <MechanicalStepperDemo />,
      },
      {
        id: "bounds",
        title: "負の範囲と端のハードストッパー",
        description:
          "min=-5 / max=5 の範囲と formatValue による表示整形の例です。端に達した状態でさらに押すと、入力窓が硬質に 3px リコイルします。",
        code: `function MechanicalStepperBoundsDemo() {
  const [value, setValue] = useState(5);

  return (
    <MechanicalStepper
      label="STOCK"
      min={-5}
      max={5}
      step={1}
      formatValue={(current) => current + " 個"}
      value={value}
      onChange={setValue}
    />
  );
}`,
        render: () => <MechanicalStepperBoundsDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "number",
        description: "制御用の現在値。省略時は defaultValue から始まる未制御になります。",
      },
      {
        name: "defaultValue",
        type: "number",
        defaultValue: "min",
        description: "未制御時の初期値。min〜max にクランプされます。",
      },
      {
        name: "onChange",
        type: "(value: number) => void",
        description: "増減で値が変わるときに、クランプ済みの新しい値で呼ばれます。",
      },
      {
        name: "min",
        type: "number",
        defaultValue: "0",
        description: "最小値。端を超えて減少させると min 側へリコイルします。",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "20",
        description: "最大値。端を超えて増加させると max 側へリコイルします。",
      },
      {
        name: "step",
        type: "number",
        defaultValue: "1",
        description: "1 クリック / 1 キー操作あたりの増減幅。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "カウンター"',
        description: "ヘッダーに表示するラベル。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "数値ステッパー"',
        description: "グループ要素に付与するアクセシブル名。",
      },
      {
        name: "decrementLabel",
        type: "string",
        defaultValue: 'i18n 既定 "{step} 減らす"',
        description: "減少ボタンの aria-label。",
      },
      {
        name: "incrementLabel",
        type: "string",
        defaultValue: 'i18n 既定 "{step} 増やす"',
        description: "増加ボタンの aria-label。",
      },
      {
        name: "formatValue",
        type: "(value: number) => string",
        defaultValue: "2 桁ゼロ埋め",
        description: "表示値の整形関数。",
      },
      {
        name: "name",
        type: "string",
        description: "指定すると hidden input を追加し、ネイティブフォーム送信に対応します。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "ルートは role=group で、aria-label に ariaLabel（既定は i18n の「数値ステッパー」）を持ちます。",
      "増減ボタンはネイティブ button で、Enter / Space でクリックできます。フォーカス中は ArrowUp / ArrowRight で増加、ArrowDown / ArrowLeft で減少、Home / End で最小 / 最大へ移動します。",
      "現在値は aria-live=polite の <output> で表示され、変更が読み上げ対象になります。",
      "端で反動したときは値が変わらないため onChange は呼ばれません。",
      "押し込みとリコイルは transform と border-color のみで、prefers-reduced-motion ではアニメーションが無効になります。",
    ],
    notes: [
      "min > max が渡された場合は小さい方を min、大きい方を max として扱います。",
      "0〜20 の整数範囲など 41 段階以内のときだけ目盛り（ticks）を描画します。",
      "端の反動は 120ms の detent イージングで、key の更新により同じ端を連打しても毎回再生されます。",
    ],
    related: ["tactile-numpad", "detent-slider", "number-input"],
  },
  {
    slug: "tactile-numpad",
    title: "TactileNumpad",
    subtitle: "硬質テンキーパッド",
    group: "forms",
    signature: true,
    description:
      "3×4 のメカニカルテンキーパッドです。下まで沈む硬質キーとインク表示のリードアウトを持ち、物理キーボードの数字キー・Backspace 入力、制御 / 未制御の値、onSubmit / onChange に対応します。",
    components: ["TactileNumpad"],
    keywords: [
      "numpad",
      "keypad",
      "pin",
      "code",
      "テンキー",
      "数字入力",
      "キーボード",
      "backspace",
      "submit",
    ],
    examples: [
      {
        id: "controlled",
        title: "制御値と送信コールバック",
        description:
          "value / onChange で入力を制御し、OK キーで onSubmit に完成した文字列を渡します。空のまま送信すると未入力状態になります。",
        code: `function TactileNumpadDemo() {
  const [entry, setEntry] = useState("");
  const [submitted, setSubmitted] = useState(null);

  return (
    <DemoCol style={{ maxWidth: 280 }}>
      <TactileNumpad
        label="CODE"
        maxLength={6}
        value={entry}
        onChange={setEntry}
        onSubmit={setSubmitted}
      />
      <span>value: {entry || "（空）"} / 送信: {submitted ?? "未送信"}</span>
    </DemoCol>
  );
}`,
        render: () => <TactileNumpadDemo />,
      },
      {
        id: "uncontrolled",
        title: "未制御・4 桁・カスタム送信ラベル",
        description:
          'defaultValue から始まる未制御の例です。maxLength=4、submitLabel="確定" に変更しています。',
        code: `function TactileNumpadUncontrolledDemo() {
  const [submitted, setSubmitted] = useState(null);

  return (
    <DemoCol style={{ maxWidth: 280 }}>
      <TactileNumpad
        label="PIN"
        maxLength={4}
        submitLabel="確定"
        onSubmit={(value) => setSubmitted(value)}
      />
      <span>最後の送信: {submitted ?? "まだ送信していません"}</span>
    </DemoCol>
  );
}`,
        render: () => <TactileNumpadUncontrolledDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "string",
        description: "制御用の入力値。数字以外は除去され maxLength で切り詰められます。",
      },
      {
        name: "defaultValue",
        type: "string",
        defaultValue: '""',
        description: "未制御時の初期入力値。",
      },
      {
        name: "onChange",
        type: "(value: string) => void",
        description: "数字入力・クリア・Backspace・送信後クリアで正規化済みの値を通知します。",
      },
      {
        name: "onSubmit",
        type: "(value: string) => void",
        description: "空でない入力の状態で送信キーを押したときに、その文字列を受け取ります。",
      },
      {
        name: "maxLength",
        type: "number",
        defaultValue: "6",
        description: "入力可能な最大桁数（1〜12 にクランプ）。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "入力"',
        description: "リードアウトの見出しとグループのアクセシブル名。",
      },
      {
        name: "clearLabel",
        type: "string",
        defaultValue: 'i18n 既定 "クリア"',
        description: "クリアキーの表示文字と aria-label。",
      },
      {
        name: "submitLabel",
        type: "string",
        defaultValue: 'i18n 既定 "送信"',
        description: "送信キーの表示文字と aria-label。",
      },
      {
        name: "digitAriaLabel",
        type: "(digit: string) => string",
        defaultValue: 'i18n 既定 "数字 {digit}"',
        description: "数字キーの aria-label をカスタマイズします。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "すべてのキーと入力を無効化します。",
      },
      {
        name: "name",
        type: "string",
        description: "指定すると現在値を hidden input でフォーム送信できます。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "各キーは aria-label 付きのネイティブ button です。数字キーは「数字 1」、クリアは「クリア」、送信は「送信」と読み上げられます。",
      "キーパッド内にフォーカスがあるとき、0〜9 の数字キーで入力、Backspace で末尾を削除できます。修飾キー付きのショートカットは無視します。",
      "リードアウトは aria-live=polite の <output> と状態メモで最新の入力・送信状態を伝えます。",
      "入力値は先頭の 0 を置き換える形で最大桁数までしか入りません。桁数は aria-hidden のカウンターで表示します。",
      "キーの押し込みは 60ms のくっ、prefers-reduced-motion ではアニメーションが無効になります。",
    ],
    notes: [
      'value を渡すと制御、省略すると defaultValue ベースの未制御になります。送信時は空文字で commit し、onChange("") を通知します。',
      "クリアキー（CLR / クリア）と送信キー（OK / 送信）はキーパッド右下段に配置されます。",
      "全角数字はネイティブの button クリックでは入力されません。値の正規化は 0〜9 の半角数字のみを保持します。",
    ],
    related: ["mechanical-stepper", "elastic-otp-input", "input"],
  },
  {
    slug: "specimen-meter",
    title: "SpecimenMeter",
    subtitle: "20 本バーの標本メータ",
    group: "data-display",
    signature: true,
    description:
      "20 本セグメントのマットメータです。値は 320ms ですーっと追従し、ピークはピーク保持マーカーとして一定時間残ってから静かに落ちます。プリセット、±10 ステップ、range スライダーを備えています。",
    components: ["SpecimenMeter"],
    keywords: [
      "meter",
      "gauge",
      "bar",
      "peak hold",
      "メータ",
      "ゲージ",
      "進捗",
      "値",
      "スライダー",
      "peak",
    ],
    examples: [
      {
        id: "basic",
        title: "基本形と 20 バー",
        description:
          "未制御の defaultValue=36 で表示しています。プリセット、±10 ボタン、スライダーで値を変更でき、onValueChange で変更先の値を通知します。",
        code: `function SpecimenMeterDemo() {
  const [value, setValue] = useState(36);

  return (
    <DemoCol>
      <SpecimenMeter defaultValue={36} onValueChange={setValue} />
      <span>target value: {value} / 20 bars</span>
    </DemoCol>
  );
}`,
        render: () => <SpecimenMeterDemo />,
      },
      {
        id: "custom",
        title: "10 バー・カスタムプリセット・短いピーク保持",
        description: "bars=10、peakHoldMs=600、presets を差し替えた制御値の例です。",
        code: `function SpecimenMeterCustomDemo() {
  const [value, setValue] = useState(72);

  return (
    <DemoCol>
      <SpecimenMeter
        label="CUSTOM METER"
        bars={10}
        peakHoldMs={600}
        unit="%"
        value={value}
        onValueChange={setValue}
        presets={[
          { label: "START", value: 10 },
          { label: "MID", value: 50 },
          { label: "FULL", value: 100 },
        ]}
      />
      <span>value: {value}% / bars: 10 / peakHoldMs: 600</span>
    </DemoCol>
  );
}`,
        render: () => <SpecimenMeterCustomDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "number",
        description: "制御用の目標値（0〜100）。省略時は defaultValue から始まる未制御です。",
      },
      {
        name: "defaultValue",
        type: "number",
        defaultValue: "0",
        description: "未制御時の初期値（0〜100 にクランプ）。",
      },
      {
        name: "onValueChange",
        type: "(value: number) => void",
        description: "プリセット・±10・スライダーで目標値が変わるときに呼ばれます。",
      },
      {
        name: "bars",
        type: "number",
        defaultValue: "20",
        description:
          "バーの本数（1〜40 にクランプ）。右 20% はハイゾーンとしてアクセント色になります。",
      },
      {
        name: "peakHoldMs",
        type: "number",
        defaultValue: "1000",
        description: "ピーク保持マーカーが最高値を維持する時間（ミリ秒）。",
      },
      {
        name: "showControls",
        type: "boolean",
        defaultValue: "true",
        description: "プリセット・±10・スライダーの操作列を表示します。",
      },
      {
        name: "presets",
        type: "readonly SpecimenMeterPreset[]",
        defaultValue: "低 18 / 中 46 / 高 72 / 最大 94",
        description: "プリセットボタンの配列。label と value を持ちます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "標本メータ"',
        description: "メータ見出しのラベル。",
      },
      {
        name: "unit",
        type: "string",
        defaultValue: '"%"',
        description: "値の後ろに表示する単位。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "標本メータの値"',
        description: "range スライダーの aria-label。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "プリセット群は fieldset + aria-label でグループ化され、各ボタンは aria-pressed で選択中の目標値を示します。",
      "±10 ボタンはaria-label を持ち、値は aria-live=polite の <output> で読み上げ対象です。range スライダーはネイティブの input type=range です。",
      "バーとピークレールは aria-hidden の装飾で、数値はヘッダーの大きな読み値とスライダー横の出力で伝えます。",
      "値の追従とピーク保持は requestAnimationFrame で計算しますが、prefers-reduced-motion では即時反映に切り替わります。",
    ],
    notes: [
      "値は 0〜100 の整数に丸められます。bars は 1〜40、showControls=false にすると表示専用になります。",
      "ピークは表示値の最大値で、値が下がったときは peakHoldMs 保持してから目標値へ落ちます。",
      "reduce motion 時もピーク保持のタイマーは維持されますが、CSS のスライド遷移は無効になります。",
    ],
    related: ["scale-progress", "progress", "hairline-sparkline"],
  },
  {
    slug: "hairline-sparkline",
    title: "HairlineSparkline",
    subtitle: "1px 罫の階段スパークライン",
    group: "data-display",
    signature: true,
    description:
      "1px のヘアライン階段チャートです。硬質な縦棒を 1px の階段罫でつなぎ、ホバー / フォーカス / クリックで 1px の十字罫と等幅数値リードアウトを吸着・固定します。",
    components: ["HairlineSparkline"],
    keywords: [
      "sparkline",
      "chart",
      "trend",
      "スパークライン",
      "チャート",
      "推移",
      "十字罫",
      "crosshair",
    ],
    examples: [
      {
        id: "controlled",
        title: "12 か月の推移と固定インデックス",
        description:
          "activeIndex / onActiveIndexChange で選択列を制御しています。列にホバーすると一時的にプレビューし、クリックで選択を固定します。",
        code: `const DATA = [
  { id: "m1", label: "1月", shortLabel: "1", value: 42 },
  { id: "m2", label: "2月", shortLabel: "2", value: 58 },
  // ... 12か月
];

function HairlineSparklineDemo() {
  const [activeIndex, setActiveIndex] = useState(8);

  return (
    <DemoCol>
      <HairlineSparkline
        data={DATA}
        defaultActiveIndex={8}
        activeIndex={activeIndex}
        onActiveIndexChange={setActiveIndex}
        unit="pt"
        label="SPECIMEN TREND / 12ヶ月"
      />
      <span>pinned index: {activeIndex}</span>
    </DemoCol>
  );
}`,
        render: () => <HairlineSparklineDemo />,
      },
      {
        id: "compact",
        title: "4 点の少データと max 自動計算",
        description:
          "max を省略すると値の最大値から余白のある目盛りを自動計算します。defaultActiveIndex=3 で最新を固定しています。",
        code: `const data = [
  { label: "Q1", value: 12 },
  { label: "Q2", value: 28 },
  { label: "Q3", value: 21 },
  { label: "Q4", value: 35 },
];

<HairlineSparkline data={data} defaultActiveIndex={3} unit="件" label="QUARTERLY" />`,
        render: () => <HairlineSparklineCompactDemo />,
      },
    ],
    props: [
      {
        name: "data",
        type: "readonly HairlineSparklinePoint[]",
        description:
          "必須。各点は label / value と、任意の id / shortLabel を持ちます。空配列では empty 表示になります。",
      },
      {
        name: "max",
        type: "number",
        description: "縦軸の最大値。省略時は最大値以上のキリのよい値へ自動スケールします。",
      },
      {
        name: "unit",
        type: "string",
        defaultValue: '""',
        description: "値と aria-label の後ろに付ける単位（pt など）。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "標本推移グラフ"',
        description: "見出しとグループのアクセシブル名。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "グループ要素の aria-label を label から上書きします。",
      },
      {
        name: "activeIndex",
        type: "number",
        description: "制御用の固定インデックス。",
      },
      {
        name: "defaultActiveIndex",
        type: "number",
        defaultValue: "最後のインデックス",
        description: "未制御時の初期固定インデックス。",
      },
      {
        name: "onActiveIndexChange",
        type: "(index: number) => void",
        description: "列をクリックして固定したときに新しいインデックスを通知します。",
      },
      {
        name: "formatValue",
        type: "(value: number) => string",
        defaultValue: "整数はそのまま / 小数は 2 桁まで",
        description: "値と目盛りの表示整形関数。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "各列はネイティブ button で、aria-label に「ラベル + 値 + 単位」、aria-pressed に固定状態を持ちます。",
      "ホバー / フォーカスで一時的に表示値を切り替え、フォーカスが外れると固定列へ戻ります。Tab で各列を移動できます。",
      "リードアウトは aria-live=polite の <output> で、選択列の値・状態（ホバー / 固定）・前月比を伝えます。",
      "十字罫と階段罫、軸、ラベル行は aria-hidden の装飾です。",
      "状態はすーっとではなく 140ms の detent 遷移で吸着し、prefers-reduced-motion では無効になります。",
    ],
    notes: [
      "value は 0〜max にクランプして描画の高さへ変換します。max が 0 以下の場合は無視して自動計算します。",
      "棒の間は隣り合う値の大きい方から小さい方までの高さを 1px の縦罫でつなぎます。",
      "activeIndex を渡すと制御、省略すると defaultActiveIndex ベースの内部状態になります。",
    ],
    related: ["specimen-meter", "heat-grain-strip", "spec-grid"],
  },
  {
    slug: "heat-grain-strip",
    title: "HeatGrainStrip",
    subtitle: "5 段階モノクロ粒ヒート帯",
    group: "data-display",
    signature: true,
    description:
      "5 段階の墨濃淡ヒート帯です。粒セルをクリックして墨濃度を 0 → maxLevel で循環させ、行合計と総計をリアルタイムに集計します。",
    components: ["HeatGrainStrip"],
    keywords: [
      "heatmap",
      "heat",
      "density",
      "ヒートマップ",
      "濃淡",
      "墨濃度",
      "行合計",
      "集計",
      "matrix",
    ],
    examples: [
      {
        id: "controlled",
        title: "制御値で 3 行 × 7 列を集計",
        description:
          "朝 / 昼 / 夜 × 月〜日の例です。セルを押すと濃度が 1 段上がり、4 の次は 0 に戻ります。行合計と総計が aria-live で更新されます。",
        code: `const COLUMNS = ["月", "火", "水", "木", "金", "土", "日"];
const ROWS = [
  { id: "morning", label: "朝", values: [1, 2, 2, 3, 2, 1, 0] },
  { id: "noon", label: "昼", values: [2, 3, 4, 3, 4, 2, 1] },
  { id: "night", label: "夜", values: [0, 1, 2, 2, 3, 3, 2] },
];

function HeatGrainStripDemo() {
  const [rows, setRows] = useState(() => ROWS.map((row) => [...row.values]));

  return (
    <HeatGrainStrip
      rows={ROWS}
      columns={COLUMNS}
      value={rows}
      onChange={setRows}
    />
  );
}`,
        render: () => <HeatGrainStripDemo />,
      },
      {
        id: "readonly",
        title: "読み取り専用・任意の列数と段階数",
        description:
          "interactive=false で操作を止め、columns を 5 列、maxLevel を 2（3 段階）にした例です。",
        code: `<HeatGrainStrip
  interactive={false}
  maxLevel={2}
  columns={["A", "B", "C", "D", "E"]}
  rows={[
    { id: "a", label: "上段", values: [0, 1, 2, 1, 0] },
    { id: "b", label: "下段", values: [2, 2, 1, 0, 1] },
  ]}
/>`,
        render: () => <HeatGrainStripReadOnlyDemo />,
      },
    ],
    props: [
      {
        name: "rows",
        type: "readonly HeatGrainStripRow[]",
        description:
          "必須。各行は label と values（列ごとの初期濃度）を持ち、任意で id を指定できます。",
      },
      {
        name: "columns",
        type: "readonly string[]",
        description: "列のラベル。省略時は i18n のロケールに合わせた曜日（月〜日）を表示します。",
      },
      {
        name: "maxLevel",
        type: "number",
        defaultValue: "4",
        description: "最大濃度（1〜8）。maxLevel=4 で 0〜4 の 5 段階になります。",
      },
      {
        name: "value",
        type: "readonly (readonly number[])[]",
        description: "制御用の濃度配列。省略時は rows の values を初期値にした未制御になります。",
      },
      {
        name: "onChange",
        type: "(levels: number[][]) => void",
        description: "セルを循環させたときに、更新後の全行の濃度配列を通知します。",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "false にするとセルを無効化して読み取り専用表示にします。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "墨濃度"',
        description: "ヘッダー左の見出し。",
      },
      {
        name: "totalLabel",
        type: "string",
        defaultValue: 'i18n 既定 "総計"',
        description: "総計のラベル。",
      },
      {
        name: "cornerLabel",
        type: "string",
        defaultValue: 'i18n 既定 "区分"',
        description: "ヘッダー左上の見出し。",
      },
      {
        name: "totalHeadLabel",
        type: "string",
        defaultValue: 'i18n 既定 "計"',
        description: "ヘッダー右の合計列見出し。",
      },
      {
        name: "legendLow",
        type: "string",
        defaultValue: 'i18n 既定 "淡"',
        description: "凡例の薄い側ラベル。",
      },
      {
        name: "legendHigh",
        type: "string",
        defaultValue: 'i18n 既定 "濃"',
        description: "凡例の濃い側ラベル。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "各セルはネイティブ button で、aria-label に「行ラベル 列ラベル 墨濃度 n / max」を持ちます。",
      "セル内の数値は aria-hidden の装飾ですが、aria-label に現在濃度が含まれるため状態が読み上げられます。",
      "総計は aria-live=polite の <output>、行合計は各行の <output> で表示します。",
      "interactive=false では各セルが disabled になり、フォーカスと操作の対象から外れます。",
      "濃度の配色は 5 段階の無彩色（--i484-ink と --i484-surface の color-mix）のみで、色相に依存しません。prefers-reduced-motion で遷移が無効になります。",
    ],
    notes: [
      "rows の values が columns より短い場合は 0 で補われ、長い場合は切り捨てられます。濃度は 0〜maxLevel にクランプされます。",
      "value は制御用です。制御時は onChange を通知するのみで内部状態を更新しません。",
      "セルのクリックごとに (level + 1) % (maxLevel + 1) で循環します。",
    ],
    related: ["hairline-sparkline", "specimen-meter", "data-grid"],
  },
  {
    slug: "typographic-stamp-clock",
    title: "TypographicStampClock",
    subtitle: "刻印タイムスタンプ時計",
    group: "data-display",
    signature: true,
    description:
      "標本時計です。ローカル時刻を刻印し、秒セルは毎秒こりっと送り、ボタンを押すと現在時刻をスナップショットカードとして固定して onStamp に渡します。",
    components: ["TypographicStampClock"],
    keywords: [
      "clock",
      "timestamp",
      "stamp",
      "時計",
      "タイムスタンプ",
      "刻印",
      "秒",
      "now",
      "snapshot",
    ],
    examples: [
      {
        id: "live",
        title: "ライブ時計と刻印",
        description:
          "毎秒更新される時計です。ボタンを押すたびに現在時刻がスナップショットカードに固定され、連番と曜日が一緒に記録されます。",
        code: `function TypographicStampClockDemo() {
  const [lastStamp, setLastStamp] = useState(null);

  return (
    <DemoCol style={{ maxWidth: 420 }}>
      <TypographicStampClock
        onStamp={(timestamp) => setLastStamp(timestamp.toTimeString().slice(0, 8))}
      />
      <span>最後に刻印した時刻: {lastStamp ?? "まだありません"}</span>
    </DemoCol>
  );
}`,
        render: () => <TypographicStampClockDemo />,
      },
      {
        id: "fixed",
        title: "now で固定した決定的な時刻",
        description:
          "now と live=false を渡すとタイマーを動かさず、指定した時刻を表示・刻印します。",
        code: `const FIXED = new Date(2026, 0, 15, 9, 41, 7);

function TypographicStampClockFixedDemo() {
  const [stamps, setStamps] = useState(0);

  return (
    <TypographicStampClock
      now={FIXED}
      live={false}
      stampLabel="この時刻を刻印"
      onStamp={() => setStamps((count) => count + 1)}
    />
  );
}`,
        render: () => <TypographicStampClockFixedDemo />,
      },
    ],
    props: [
      {
        name: "now",
        type: "Date",
        description:
          "表示・刻印する時刻を固定します。指定するとライブ更新とライブ表示が止まります。",
      },
      {
        name: "live",
        type: "boolean",
        defaultValue: "true",
        description: "now 未指定時に毎秒更新するかを指定します。",
      },
      {
        name: "onStamp",
        type: "(timestamp: Date) => void",
        description: "刻印ボタンを押したとき、固定した時刻の Date を受け取ります。",
      },
      {
        name: "showSnapshot",
        type: "boolean",
        defaultValue: "true",
        description: "スナップショットカードと未刻印プレースホルダーを表示します。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "標本時計"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "stampLabel",
        type: "string",
        defaultValue: 'i18n 既定 "現在時刻を刻印"',
        description: "刻印ボタンのラベル。",
      },
      {
        name: "hint",
        type: "string",
        description: "刻印ボタンの隣に表示する任意の補足テキスト。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "時刻表示は fieldset に aria-label（現在時刻 hh:mm:ss）を持ち、各セルは時 / 分 / 秒のラベル付きで表示します。",
      "刻印ボタンはネイティブ button で Enter / Space から実行でき、Stamp アイコンは aria-hidden です。",
      "スナップショット領域は aria-live=polite で、刻印結果の日時・連番・曜日を読み上げます。",
      "日付は YYYY.MM.DD、曜日は Intl.DateTimeFormat を locale に合わせて表示します。",
      "秒のこりっアニメーションは 120ms の detent で、prefers-reduced-motion では無効になります。",
    ],
    notes: [
      "now を省略すると、マウント時に次の秒境界へ合わせて interval を開始します。アンマウント時にタイマーを解除します。",
      "now を渡すと live=true でもタイマーを作動させず、表示と刻印をその日時に固定します。",
      "刻印の連番はコンポーネント内で 001 から増え、同じセッション中は保持されます。",
    ],
    related: ["stamp", "date-time", "specimen-meter"],
  },
];
