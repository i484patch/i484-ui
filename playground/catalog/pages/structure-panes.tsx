import { useState } from "react";

import {
  AccordionColumns,
  MasonrySnapBoard,
  ProportionalBarGrid,
  PushingBento,
  RulerSplitWorkbench,
} from "../../../src/components/structure-panes.tsx";
import type { RulerSplitMode, RulerSplitPaneId } from "../../../src/components/structure-panes.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol, DemoRow } from "../ui.tsx";

const READOUT_STYLE = {
  fontSize: "0.75rem",
  color: "var(--i484-muted)",
  fontVariantNumeric: "tabular-nums",
} as const;

/* ============================================================================
 * PushingBento demos
 * ========================================================================== */

function PushingBentoControlledDemo() {
  const [activeId, setActiveId] = useState<string | null>("partition");

  return (
    <DemoCol>
      <PushingBento activeId={activeId} onActiveChange={setActiveId} />
      <DemoRow>
        <span aria-live="polite" style={READOUT_STYLE}>
          activeId: {activeId ?? "null（均等 1fr 1fr）"}
        </span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * RulerSplitWorkbench demos
 * ========================================================================== */

function RulerSplitControlledDemo() {
  const [mode, setMode] = useState<RulerSplitMode>("2");
  const [focusedPane, setFocusedPane] = useState<RulerSplitPaneId>("specimen");
  const [selectedId, setSelectedId] = useState("s03");

  return (
    <DemoCol>
      <RulerSplitWorkbench
        focusedPane={focusedPane}
        mode={mode}
        onFocusedPaneChange={setFocusedPane}
        onModeChange={setMode}
        onSelectedChange={setSelectedId}
        selectedId={selectedId}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        mode: {mode} 列 / focused: {focusedPane} / selected: {selectedId}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * ProportionalBarGrid demos
 * ========================================================================== */

function ProportionalControlledDemo() {
  const [ratios, setRatios] = useState<[number, number, number]>([22, 38, 40]);

  return (
    <DemoCol>
      <ProportionalBarGrid onRatiosChange={setRatios} ratios={ratios} />
      <span aria-live="polite" style={READOUT_STYLE}>
        ratios: {ratios.map((ratio) => ratio.toFixed(1)).join(" / ")}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * AccordionColumns demos
 * ========================================================================== */

function AccordionControlledDemo() {
  const [activeIndex, setActiveIndex] = useState(1);

  return (
    <DemoCol>
      <AccordionColumns activeIndex={activeIndex} onActiveChange={setActiveIndex} />
      <span aria-live="polite" style={READOUT_STYLE}>
        activeIndex: {activeIndex}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * MasonrySnapBoard demos
 * ========================================================================== */

function MasonryControlledDemo() {
  const [expandedIds, setExpandedIds] = useState<string[]>(["s01", "s04"]);

  return (
    <DemoCol>
      <MasonrySnapBoard expandedIds={expandedIds} onExpandedChange={setExpandedIds} />
      <span aria-live="polite" style={READOUT_STYLE}>
        expanded: {expandedIds.length > 0 ? expandedIds.join(", ") : "なし"}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * Catalog pages
 * ========================================================================== */

export const structurePanesPages: CatalogPage[] = [
  {
    slug: "pushing-bento",
    title: "PushingBento",
    subtitle: "押し合いベンツ盤",
    group: "layout",
    signature: true,
    description:
      "2×2 の共有罫ベンツ盤です。区画を押すと、選択した区画が 3.2fr へ押し広がり、残りの 3 区画は要約タイルへ圧縮されます。300ms のすーっグライドでグリッド比率が切り替わり、再クリックまたは「等分に戻す」で 1fr 1fr の均等配置へ戻ります。",
    components: ["PushingBento"],
    keywords: [
      "PushingBento",
      "bento",
      "push",
      "layout",
      "grid",
      "押し合い",
      "ベンツ",
      "区画",
      "レイアウト",
    ],
    examples: [
      {
        id: "basic",
        title: "2×2 押し合い（初期状態は #01 を拡張）",
        description:
          "区画をクリックすると 3.2fr / 1fr の非対称トラックへ押し広がります。同じ区画をもう一度押すと均等 1fr 1fr に戻ります。",
        code: `<PushingBento />`,
        render: () => <PushingBento />,
      },
      {
        id: "controlled",
        title: "activeId で制御する",
        description:
          "activeId に null を渡すと均等表示です。onActiveChange は押した区画の id、または均等復帰時に null を返します。",
        code: `function PushingBentoControlledDemo() {
  const [activeId, setActiveId] = useState<string | null>("partition");

  return (
    <PushingBento activeId={activeId} onActiveChange={setActiveId} />
  );
}`,
        render: () => <PushingBentoControlledDemo />,
      },
    ],
    props: [
      {
        name: "panes",
        type: "readonly PushingBentoPane[]",
        defaultValue: "4 区画の既定データ",
        description:
          "区画データ。id / code / title / tag / summary と任意の kana / note / rows を持ちます。",
      },
      {
        name: "activeId",
        type: "string | null",
        defaultValue: "未指定（非制御・最初の区画を拡張）",
        description: "制御時の拡張区画 id。null で均等 1fr 1fr 表示になります。",
      },
      {
        name: "defaultActiveId",
        type: "string | null",
        defaultValue: "最初の区画の id",
        description: "非制御時の初期拡張区画 id。null で均等から開始します。",
      },
      {
        name: "onActiveChange",
        type: "(id: string | null) => void",
        description: "拡張区画が変わったとき、または均等へ戻ったとき（null）に呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "2×2 押し合い"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: 'i18n 既定 "区画を押すと拡張、他は要約へ"',
        description: "ヘッダーの補足テキスト。",
      },
      {
        name: "resetLabel",
        type: "string",
        defaultValue: 'i18n 既定 "等分に戻す"',
        description: "均等へ戻すボタンのラベル。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "各区画は aria-pressed を持つネイティブ button で、Enter / Space から切替できます。",
      "読上げ用の <output aria-live=polite> が拡張中のコードと比率（3.2 : 1 または均等）を通知します。",
      "均等状態では「等分に戻す」ボタンが disabled になります。",
      "押下時は translateY(1px) + scale(0.985) のくっフィードバックを返し、選択時は 220ms のぴたっロックを走らせます。prefers-reduced-motion で無効になります。",
    ],
    notes: [
      "拡張時は grid-template-columns / rows を 3.2fr 1fr へ切り替え、300ms の ease-glide で押し合いを表現します。",
      "非アクティブ区画はタイトルと要約だけを表示するコンパクトタイルになります。",
      "再クリック、またはヘッダーのボタンで 1fr 1fr へ戻ります。",
    ],
    related: ["ruler-split-workbench", "proportional-bar-grid", "kanban-swimlane"],
  },
  {
    slug: "ruler-split-workbench",
    title: "RulerSplitWorkbench",
    subtitle: "3 ペイン定規ワークベンチ",
    group: "layout",
    signature: true,
    description:
      "一覧 / 標本 / 仕様の 3 ペインを 1px の共有罫と定規目盛で締め上げたワークベンチです。1 列 / 2 列 / 3 列モードを切り替えると、フォーカス中のペインが flex-grow で開き、残りのペインは 44px の縦書きレールへ畳まれます。",
    components: ["RulerSplitWorkbench"],
    keywords: [
      "RulerSplitWorkbench",
      "ruler",
      "workbench",
      "pane",
      "split",
      "定規",
      "ワークベンチ",
      "3ペイン",
      "レイアウト",
    ],
    examples: [
      {
        id: "basic",
        title: "3 ペイン定規ワークベンチ",
        description:
          "列数ボタンで 1 / 2 / 3 列を切替。折り畳まれたペインは縦書きレールを押すと開き、フォーカス中のペインになります。",
        code: `<RulerSplitWorkbench />`,
        render: () => <RulerSplitWorkbench />,
      },
      {
        id: "controlled",
        title: "mode / focusedPane / selectedId を制御する",
        description: "3 つの状態を外部 state で同期した例です。",
        code: `function RulerSplitControlledDemo() {
  const [mode, setMode] = useState<RulerSplitMode>("2");
  const [focusedPane, setFocusedPane] = useState<RulerSplitPaneId>("specimen");
  const [selectedId, setSelectedId] = useState("s03");

  return (
    <RulerSplitWorkbench
      focusedPane={focusedPane}
      mode={mode}
      onFocusedPaneChange={setFocusedPane}
      onModeChange={setMode}
      onSelectedChange={setSelectedId}
      selectedId={selectedId}
    />
  );
}`,
        render: () => <RulerSplitControlledDemo />,
      },
    ],
    props: [
      {
        name: "specimens",
        type: "readonly RulerSplitSpecimen[]",
        defaultValue: "5 件の既定標本",
        description: "一覧・標本・仕様ペインで共有する標本データ。",
      },
      {
        name: "mode",
        type: '"1" | "2" | "3"',
        defaultValue: '"3"',
        description: "制御時の列数モード。",
      },
      {
        name: "defaultMode",
        type: '"1" | "2" | "3"',
        defaultValue: '"3"',
        description: "非制御時の初期列数モード。",
      },
      {
        name: "onModeChange",
        type: "(mode: RulerSplitMode) => void",
        description: "列数モードが変わったときに呼ばれます。",
      },
      {
        name: "focusedPane",
        type: '"list" | "specimen" | "spec"',
        defaultValue: '"specimen"',
        description: "制御時に開く主ペイン。",
      },
      {
        name: "defaultFocusedPane",
        type: '"list" | "specimen" | "spec"',
        defaultValue: '"specimen"',
        description: "非制御時の初期フォーカスペイン。",
      },
      {
        name: "onFocusedPaneChange",
        type: "(pane: RulerSplitPaneId) => void",
        description: "ヘッダーまたはレールからペインを選択したときに呼ばれます。",
      },
      {
        name: "selectedId",
        type: "string",
        description: "制御時の選択標本 id。",
      },
      {
        name: "defaultSelectedId",
        type: "string",
        defaultValue: "最初の標本 id",
        description: "非制御時の初期選択標本 id。",
      },
      {
        name: "onSelectedChange",
        type: "(id: string) => void",
        description: "一覧ペインで標本を選んだときに呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "3 ペイン定規ワークベンチ"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: 'i18n 既定 "列数で幅を再配分"',
        description: "ヘッダーの補足テキスト。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "各ペインは aria-label 付きの section で、折り畳み状態は data-collapsed、主ペインは data-focused で表現します。",
      "モード切替は aria-label 付き fieldset 内の aria-pressed ボタンで操作します。",
      "折り畳まれたレールは「一覧列を開く」などの aria-label を持つ button です。",
      "一覧項目は aria-pressed で選択状態を伝え、仕様表は dl / dt / dd で構造化しています。",
    ],
    notes: [
      "列数モード 1 は主ペインのみ、2 は主ペインと隣接ペイン、3 は 3 ペインすべてを表示します。",
      "幅の変化は flex-grow / flex-basis を var(--i484-dur-panel) の ease-glide で遷移させます。",
      "標本が空のときは noData のフォールバックを表示します。",
    ],
    related: ["pushing-bento", "proportional-bar-grid", "master-detail-rail"],
  },
  {
    slug: "proportional-bar-grid",
    title: "ProportionalBarGrid",
    subtitle: "比率連動バー区画",
    group: "layout",
    signature: true,
    description:
      "3 つの横ペインを合計 100% の比率で分割するグリッドです。1px の仕切りはポインターとキーボード（矢印 / Shift+矢印 / Home / End）で調整でき、各ペインの高さ比率に応じて compact / medium / full の密度表示が自動で切り替わります。",
    components: ["ProportionalBarGrid"],
    keywords: [
      "ProportionalBarGrid",
      "proportional",
      "splitter",
      "ratio",
      "density",
      "比率",
      "仕切り",
      "ドラッグ",
      "密度",
      "レイアウト",
    ],
    examples: [
      {
        id: "basic",
        title: "1px 仕切りをドラッグして比率を変える",
        description:
          "初期比率は 18% / 30% / 52%。仕切りを上下にドラッグするか、フォーカスして矢印キーで ±2%（Shift で ±5%）調整できます。",
        code: `<ProportionalBarGrid />`,
        render: () => <ProportionalBarGrid />,
      },
      {
        id: "controlled",
        title: "ratios を制御する",
        description: "比率配列 [number, number, number] を外部 state で保持します。",
        code: `function ProportionalControlledDemo() {
  const [ratios, setRatios] = useState<[number, number, number]>([22, 38, 40]);

  return <ProportionalBarGrid onRatiosChange={setRatios} ratios={ratios} />;
}`,
        render: () => <ProportionalControlledDemo />,
      },
    ],
    props: [
      {
        name: "panes",
        type: "readonly ProportionalBarPane[]",
        defaultValue: "3 ペインの既定データ",
        description: "最大 3 件のペイン定義。",
      },
      {
        name: "ratios",
        type: "readonly [number, number, number]",
        description: "制御時の比率（合計 100 に正規化されます）。",
      },
      {
        name: "defaultRatios",
        type: "readonly [number, number, number]",
        defaultValue: "[18, 30, 52]",
        description: "非制御時の初期比率。",
      },
      {
        name: "onRatiosChange",
        type: "(ratios: [number, number, number]) => void",
        description: "ドラッグ・キーボード・プリセットで比率が変わったときに呼ばれます。",
      },
      {
        name: "minRatio",
        type: "number",
        defaultValue: "12",
        description: "各ペインの最小比率（%）。",
      },
      {
        name: "initialLabel",
        type: "string",
        defaultValue: 'i18n 既定 "初期比率"',
        description: "初期比率プリセットのラベル。",
      },
      {
        name: "equalLabel",
        type: "string",
        defaultValue: 'i18n 既定 "均等"',
        description: "均等プリセットのラベル。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "比率連動バー区画"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: 'i18n 既定 "1px 仕切りをドラッグ、密度が自動切替"',
        description: "ヘッダーの補足テキスト。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "仕切りは aria-label に上下ペイン名と現在の比率を含むフォーカス可能な button です。",
      "矢印キーで ±2%、Shift+矢印で ±5%、Home / End で最小 / 最大へ移動します。",
      "タッチ操作では touch-action: none でスクロールと競合させず、ドラッグ中の text selection を抑止します。",
      "各ペインは aria-label 付き section で、密度は data-density（compact / medium / full）で切り替わります。",
    ],
    notes: [
      "密度しきい値は 20% 未満が compact、40% 未満が medium、それ以上が full です。",
      "ポインター操作は setPointerCapture を使い、ドラッグ中はグリッドのトランジションを止めます。",
      "比率合計が 100 から外れる入力は自動的に 100 へ正規化されます。",
    ],
    related: ["pushing-bento", "ruler-split-workbench", "accordion-columns"],
  },
  {
    slug: "accordion-columns",
    title: "AccordionColumns",
    subtitle: "横開きアコーディオン列",
    group: "navigation",
    signature: true,
    description:
      "4 本の縦列を 1px の共有罫で並べる横開きアコーディオンです。選択した列は横へすーっと開き、残りの列は 40px の縦書き索引レールへ畳まれます。索引レールを押すとその列がフォーカスされます。",
    components: ["AccordionColumns"],
    keywords: [
      "AccordionColumns",
      "accordion",
      "columns",
      "rail",
      "index",
      "アコーディオン",
      "列",
      "索引",
      "ナビゲーション",
    ],
    examples: [
      {
        id: "basic",
        title: "4 列アコーディオン",
        description:
          "開いている列は lead と dl 仕様を表示し、残りの列は 40px の縦書きレールになります。",
        code: `<AccordionColumns />`,
        render: () => <AccordionColumns />,
      },
      {
        id: "controlled",
        title: "activeIndex を制御する",
        description: "onActiveChange は変更後の index と列データを受け取ります。",
        code: `function AccordionControlledDemo() {
  const [activeIndex, setActiveIndex] = useState(1);

  return (
    <AccordionColumns activeIndex={activeIndex} onActiveChange={setActiveIndex} />
  );
}`,
        render: () => <AccordionControlledDemo />,
      },
    ],
    props: [
      {
        name: "columns",
        type: "readonly AccordionColumnItem[]",
        defaultValue: "4 列の既定データ",
        description: "code / title / lead / status / rows を持つ列定義。",
      },
      {
        name: "activeIndex",
        type: "number",
        description: "制御時に開く列の index。",
      },
      {
        name: "defaultActiveIndex",
        type: "number",
        defaultValue: "0",
        description: "非制御時の初期 index。",
      },
      {
        name: "onActiveChange",
        type: "(index: number, column: AccordionColumnItem) => void",
        description: "レールを押して列を開いたときに呼ばれます。",
      },
      {
        name: "footNote",
        type: "string",
        defaultValue: 'i18n 既定 "他の列を押すと横へ開く"',
        description: "開いている列の下部に表示する補足。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "横開きアコーディオン列"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: 'i18n 既定 "列を押すと横に開き、他は 40px 索引へ"',
        description: "ヘッダーの補足テキスト。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "各列は aria-label 付き section で、開閉状態は data-active で表現します。",
      "索引レールは「〈列名〉 を開く」という aria-label を持つ button です。",
      "読上げ用の <output aria-live=polite> が現在の列番号と列名を通知します。",
      "status が ok のときは success トークンのタグで状態を伝えます。",
    ],
    notes: [
      "開閉は flex-grow / flex-basis を var(--i484-dur-panel) の ease-glide で 260ms 遷移させます。",
      "索引レールの幅は 40px 固定、縦書きは writing-mode: vertical-rl と text-orientation: upright を使います。",
      "prefers-reduced-motion では遷移とコンテンツのスライドインを無効化します。",
    ],
    related: ["ruler-split-workbench", "master-detail-rail", "pushing-bento"],
  },
  {
    slug: "masonry-snap-board",
    title: "MasonrySnapBoard",
    subtitle: "高さ連動スナップ盤",
    group: "layout",
    signature: true,
    description:
      "2 列の標本ボードです。カードを開閉すると grid-template-rows の 0fr ↔ 1fr でなめらかに高さが変わり、下段のカードがすーっと連動して流れます。ResizeObserver が左右列の高さを計測し、ライブの px リードアウトを更新します。",
    components: ["MasonrySnapBoard"],
    keywords: [
      "MasonrySnapBoard",
      "masonry",
      "board",
      "collapse",
      "resizeobserver",
      "高さ連動",
      "スナップ",
      "開閉",
      "レイアウト",
    ],
    examples: [
      {
        id: "basic",
        title: "2 列高さ連動ボード",
        description:
          "カードを開閉すると下段が連動し、左右列の高さがヘッダーにライブ表示されます。右端のボタンで全開 / 全閉を切り替えます。",
        code: `<MasonrySnapBoard />`,
        render: () => <MasonrySnapBoard />,
      },
      {
        id: "controlled",
        title: "expandedIds を制御する",
        description: "開いているカード id の配列を外部 state で保持します。",
        code: `function MasonryControlledDemo() {
  const [expandedIds, setExpandedIds] = useState<string[]>(["s01", "s04"]);

  return (
    <MasonrySnapBoard expandedIds={expandedIds} onExpandedChange={setExpandedIds} />
  );
}`,
        render: () => <MasonryControlledDemo />,
      },
    ],
    props: [
      {
        name: "cards",
        type: "readonly MasonryCardItem[]",
        defaultValue: "6 枚の既定カード",
        description: "code / title / tag / summary / note / rows を持つカード定義。",
      },
      {
        name: "expandedIds",
        type: "readonly string[]",
        description: "制御時に開いているカード id の配列。",
      },
      {
        name: "defaultExpandedIds",
        type: "readonly string[]",
        defaultValue: "最初のカード id",
        description: "非制御時の初期展開 id。",
      },
      {
        name: "onExpandedChange",
        type: "(ids: string[]) => void",
        description: "個別カードの開閉または全開 / 全閉で呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "高さ連動スナップ盤"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: 'i18n 既定 "カードを開閉すると下段が連動"',
        description: "ヘッダーの補足テキスト。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "カードの開閉ボタンは aria-expanded と aria-controls を持ちます。",
      "畳まれた本文には aria-hidden=true が付き、装飾ではなく状態に応じて読み上げを抑止します。",
      "列高さのリードアウトは aria-live=polite の <output> で通知します。",
      "全開 / 全閉ボタンはラベルとアイコンを切り替えて現在の操作を明示します。",
    ],
    notes: [
      "カードは index の偶奇で左列・右列に振り分けます。",
      "高さ変化は CSS grid-template-rows の 0fr / 1fr 遷移と opacity で実装し、JS で高さを直接書き換えません。",
      "ResizeObserver が利用できない環境では初回計測のみにフォールバックします。",
    ],
    related: ["accordion-columns", "pushing-bento", "comparison-ledger"],
  },
];
