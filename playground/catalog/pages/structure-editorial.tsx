import { useState } from "react";

import {
  DrawerStackLayers,
  FoldoutBrochure,
  MarginaliaDoc,
  MultiTierIndex,
  PinnedSummaryHeader,
  SpecimenCatalogSheet,
  SplitTocReader,
  SpotlightCanvas,
  StepFlowPipeline,
} from "../../../src/components/structure-editorial.tsx";
import type {
  FoldoutPaneCount,
  MultiTierIndexSelection,
  SplitTocMode,
  StepFlowStatus,
} from "../../../src/components/structure-editorial.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol } from "../ui.tsx";

const READOUT_STYLE = {
  fontSize: "0.75rem",
  color: "var(--i484-muted)",
  fontVariantNumeric: "tabular-nums",
} as const;

/* ============================================================================
 * Controlled demos
 * ========================================================================== */

function MarginaliaControlledDemo() {
  const [activeId, setActiveId] = useState(2);

  return (
    <DemoCol>
      <MarginaliaDoc activeId={activeId} onActiveChange={setActiveId} />
      <span aria-live="polite" style={READOUT_STYLE}>
        activeId: {activeId}
      </span>
    </DemoCol>
  );
}

function MultiTierControlledDemo() {
  const [selection, setSelection] = useState<MultiTierIndexSelection>({
    chapterId: "ch2",
    sectionId: "s22",
    detail: "3面 奥付",
  });

  return (
    <DemoCol>
      <MultiTierIndex onSelectionChange={setSelection} selection={selection} />
      <span aria-live="polite" style={READOUT_STYLE}>
        {selection.chapterId} / {selection.sectionId} / {selection.detail}
      </span>
    </DemoCol>
  );
}

function FoldoutControlledDemo() {
  const [panes, setPanes] = useState<FoldoutPaneCount>(2);

  return (
    <DemoCol>
      <FoldoutBrochure onPanesChange={setPanes} panes={panes} />
      <span aria-live="polite" style={READOUT_STYLE}>
        panes: {panes}
      </span>
    </DemoCol>
  );
}

function DrawerStackControlledDemo() {
  const [activeId, setActiveId] = useState("plan");

  return (
    <DemoCol>
      <DrawerStackLayers activeId={activeId} onActiveChange={setActiveId} />
      <span aria-live="polite" style={READOUT_STYLE}>
        activeId: {activeId}
      </span>
    </DemoCol>
  );
}

function SpotlightControlledDemo() {
  const [activeId, setActiveId] = useState<string | null>("ne");

  return (
    <DemoCol>
      <SpotlightCanvas activeId={activeId} onActiveChange={setActiveId} />
      <span aria-live="polite" style={READOUT_STYLE}>
        activeId: {activeId ?? "null（全体俯瞰）"}
      </span>
    </DemoCol>
  );
}

function SplitTocControlledDemo() {
  const [mode, setMode] = useState<SplitTocMode>("top");
  const [activeIndex, setActiveIndex] = useState(1);

  return (
    <DemoCol>
      <SplitTocReader
        activeIndex={activeIndex}
        mode={mode}
        onActiveIndexChange={setActiveIndex}
        onModeChange={setMode}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        mode: {mode} / activeIndex: {activeIndex}
      </span>
    </DemoCol>
  );
}

function SpecimenCatalogControlledDemo() {
  const [selectedId, setSelectedId] = useState<string | null>("body");

  return (
    <DemoCol>
      <SpecimenCatalogSheet onSelectedChange={setSelectedId} selectedId={selectedId} />
      <span aria-live="polite" style={READOUT_STYLE}>
        selectedId: {selectedId ?? "null"}
      </span>
    </DemoCol>
  );
}

function StepFlowControlledDemo() {
  const [statuses, setStatuses] = useState<StepFlowStatus[]>(["pass", "fail", "pass"]);

  return (
    <DemoCol>
      <StepFlowPipeline onStatusesChange={setStatuses} statuses={statuses} />
      <span aria-live="polite" style={READOUT_STYLE}>
        statuses: {statuses.join(" / ")}
      </span>
    </DemoCol>
  );
}

function PinnedControlledDemo() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <DemoCol>
      <PinnedSummaryHeader
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        viewportHeight={220}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        collapsed: {String(collapsed)}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * Catalog pages
 * ========================================================================== */

export const structureEditorialPages: CatalogPage[] = [
  {
    slug: "marginalia-doc",
    title: "MarginaliaDoc",
    subtitle: "欄外注釈ドキュメント",
    group: "layout",
    signature: true,
    description:
      "本文カラムと欄外注カードを 1px の水平リーダー罫で対にした編集本文です。引用番号を押すと本文の該当箇所と欄外注カードが同時に強調され、読者を行の往復から解放します。",
    components: ["MarginaliaDoc"],
    keywords: [
      "MarginaliaDoc",
      "marginalia",
      "note",
      "citation",
      "leader",
      "欄外",
      "注釈",
      "引用",
      "本文",
    ],
    examples: [
      {
        id: "basic",
        title: "欄外注 3 件と本文 1 段",
        description:
          "引用番号 [1]–[3] を押すと、該当する本文の一節・リーダー罫・欄外注カードがまとめてアクセントへ切り替わります。",
        code: `<MarginaliaDoc />`,
        render: () => <MarginaliaDoc />,
      },
      {
        id: "controlled",
        title: "activeId を制御する",
        description: "外部 state で強調中の注釈 id を保持します。",
        code: `function MarginaliaControlledDemo() {
  const [activeId, setActiveId] = useState(2);

  return (
    <MarginaliaDoc activeId={activeId} onActiveChange={setActiveId} />
  );
}`,
        render: () => <MarginaliaControlledDemo />,
      },
    ],
    props: [
      {
        name: "entries",
        type: "readonly MarginaliaEntry[]",
        defaultValue: "3 件の欄外注",
        description:
          "id / citation / noteTitle / noteBody / before / passage / after を持つ注釈データ。",
      },
      {
        name: "activeId",
        type: "number",
        description: "制御時に強調する注釈 id。",
      },
      {
        name: "defaultActiveId",
        type: "number",
        defaultValue: "最初の entry の id",
        description: "非制御時の初期強調 id。",
      },
      {
        name: "onActiveChange",
        type: "(id: number) => void",
        description: "引用番号を押して強調 id が変わったときに呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "第 2 章 / 余白の設計"',
        description: "ヘッダーの章ラベル。",
      },
      {
        name: "meta",
        type: "string",
        defaultValue: 'i18n 既定 "欄外注 {count} 件 / 本文 1 段"',
        description: "ヘッダーの件数メタ。",
      },
      { name: "hint", type: "string", description: "操作ヒント。空文字で非表示。" },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "引用番号は aria-label（引用 N の欄外注を強調）と aria-pressed を持つ button です。",
      "欄外注カードは aria-label（欄外注 N）を持つ aside で、本文段落と DOM 上で対になっています。",
      "リーダー罫は装飾要素に aria-hidden=true を付けています。",
    ],
    notes: [
      "行グリッドは本文 1.45fr / リーダー罫 32px / 欄外注 1fr の 3 列です。",
      "アクティブ行は本文の一節に --i484-grain-selected と 2px のアクセントインセット罫、欄外注カードに 1px のアクセント枠を付けます。",
      "幅 520px 以下では 1 列へ畳み、リーダー罫を 1px × 14px の縦罫へ変えます。",
    ],
    related: ["multi-tier-index", "split-toc-reader", "pinned-summary-header"],
  },
  {
    slug: "multi-tier-index",
    title: "MultiTierIndex",
    subtitle: "3 層インデックス標本",
    group: "navigation",
    signature: true,
    description:
      "章 → 節 → 項目の 3 列を 1px の共有罫で並べた連鎖インデックスです。上流の列を選ぶと下流の列が即座に再構成され、各列ではアクティブ行の下に連続する横ハイライト罫が滑走します。",
    components: ["MultiTierIndex"],
    keywords: [
      "MultiTierIndex",
      "index",
      "tier",
      "chapter",
      "section",
      "detail",
      "3層",
      "インデックス",
      "章",
      "節",
      "項目",
    ],
    examples: [
      {
        id: "basic",
        title: "章 → 節 → 項目の 3 列連鎖",
        description:
          "章を選ぶと節と項目が先頭へ再構成されます。経路リードアウトが選択経路を読み上げます。",
        code: `<MultiTierIndex />`,
        render: () => <MultiTierIndex />,
      },
      {
        id: "controlled",
        title: "selection を制御する",
        description: "外部 state で章・節・項目の選択を保持します。",
        code: `function MultiTierControlledDemo() {
  const [selection, setSelection] = useState({
    chapterId: "ch2",
    sectionId: "s22",
    detail: "3面 奥付",
  });

  return (
    <MultiTierIndex
      onSelectionChange={setSelection}
      selection={selection}
    />
  );
}`,
        render: () => <MultiTierControlledDemo />,
      },
    ],
    props: [
      {
        name: "chapters",
        type: "readonly MultiTierIndexChapter[]",
        defaultValue: "3 章 × 3 節 × 3 項目の既定データ",
        description: "id / label / sections と sections の id / label / details を持つ階層データ。",
      },
      {
        name: "selection",
        type: "MultiTierIndexSelection",
        description: "制御時の { chapterId, sectionId, detail } 選択。",
      },
      {
        name: "defaultSelection",
        type: "MultiTierIndexSelection",
        defaultValue: "第 1 章 / 最初の節 / 最初の項目",
        description: "非制御時の初期選択。",
      },
      {
        name: "onSelectionChange",
        type: "(selection: MultiTierIndexSelection) => void",
        description: "列の選択で呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "3 層インデックス / 章 → 節 → 項目"',
        description: "ヘッダー見出し。",
      },
      {
        name: "meta",
        type: "string",
        defaultValue: 'i18n 既定 "上流を選ぶと下流が即座に再構成される"',
        description: "ヘッダー補足。",
      },
      { name: "hint", type: "string", description: "任意のヒント行。" },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "各列は aria-label 付き fieldset で、項目は aria-pressed を持つ button です。",
      "経路リードアウトは aria-live=polite で選択経路を通知します。",
      "非アクティブ項目の hover とアクティブ項目の濃色はコントラストを保つトークンに限定しています。",
    ],
    notes: [
      "ハイライト罫は --bar-row と --index-row-h の積で translateY し、220ms の settle イーゼルで滑ります。",
      "列間は 1px の border-inline-start で接続し、見出し行は --i484-well の帯です。",
      "幅 420px 以下では件数表示を隠し、行高を 44px に広げます。",
    ],
    related: ["marginalia-doc", "split-toc-reader", "accordion-columns"],
  },
  {
    slug: "foldout-brochure",
    title: "FoldoutBrochure",
    subtitle: "3 つ折り紙面構造",
    group: "cards",
    signature: true,
    description:
      "1面（表紙）→ 2面（見開き）→ 3面（奥付）へ段階的に開く 3 つ折りブローシュアです。折り目は 1px の共有罫で、幅の変化は すーっ → ぴたっ と settle イーゼルで止まります。",
    components: ["FoldoutBrochure"],
    keywords: [
      "FoldoutBrochure",
      "fold",
      "brochure",
      "panels",
      "3つ折り",
      "折り",
      "見開き",
      "奥付",
    ],
    examples: [
      {
        id: "basic",
        title: "1面 → 2面 → 3面",
        description: "「ひらく」「たたむ」または 1面 / 2面 / 3面ボタンで折り状態を切り替えます。",
        code: `<FoldoutBrochure />`,
        render: () => <FoldoutBrochure />,
      },
      {
        id: "controlled",
        title: "panes を制御する",
        description: "外部 state で折り面数を保持します。",
        code: `function FoldoutControlledDemo() {
  const [panes, setPanes] = useState<1 | 2 | 3>(2);

  return (
    <FoldoutBrochure onPanesChange={setPanes} panes={panes} />
  );
}`,
        render: () => <FoldoutControlledDemo />,
      },
    ],
    props: [
      {
        name: "panes",
        type: "1 | 2 | 3",
        description: "制御時の折り面数。",
      },
      {
        name: "defaultPanes",
        type: "1 | 2 | 3",
        defaultValue: "1",
        description: "非制御時の初期折り面数。",
      },
      {
        name: "onPanesChange",
        type: "(panes: 1 | 2 | 3) => void",
        description: "折り面数が変わったときに呼ばれます。",
      },
      {
        name: "paneTags",
        type: "readonly [string, string, string]",
        defaultValue: 'i18n 既定 "1面 表紙 / 2面 見開き / 3面 奥付"',
        description: "各面のタグ。",
      },
      {
        name: "coverNo / coverTitle / coverLead",
        type: "string",
        description: "1面の表紙番号・見出し・リード文。",
      },
      {
        name: "spreadTitle / spreadFigureLabel",
        type: "string",
        description: "2面の見出しと図版ラベル。",
      },
      {
        name: "colophonTitle / colophonRows",
        type: "string / readonly StructureSpecRow[]",
        description: "3面の奥付見出しと仕様行。",
      },
      { name: "label", type: "string", description: "ヘッダーに表示する任意ラベル。" },
      { name: "hint", type: "string", description: "操作ヒント。空文字で非表示。" },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "1面 / 2面 / 3面ボタンは aria-pressed を持つ button で、fieldset に aria-label（折り面を選択）があります。",
      "「ひらく」は 3 面で、「たたむ」は 1 面で disabled になります。",
      "面タグと本文は article / heading / dl で構造化しています。",
    ],
    notes: [
      "幅は calc(100cqw * var(--fold-panes) / 3) で、コンテナークエリの 100cqw を基準に展開します。",
      "折り目は各面の 1px ボーダーを共有し、影はぼかさない --i484-grain-shadow のみです。",
      "幅 380px 以下では表紙のリード文を省略し、面高を詰めます。",
    ],
    related: ["drawer-stack-layers", "specimen-catalog-sheet", "specimen-fold-card"],
  },
  {
    slug: "drawer-stack-layers",
    title: "DrawerStackLayers",
    subtitle: "多層引き出しレイヤー",
    group: "overlays",
    signature: true,
    description:
      "表紙 / 図面 / 仕様の 3 シートを重ねた多層引き出しです。非アクティブのシートは下端に 32px のインデックスタブだけを残して待機し、タブを押すとそのシートが すーっ → ぴたっ と前面へ引き上がります。",
    components: ["DrawerStackLayers"],
    keywords: [
      "DrawerStackLayers",
      "drawer",
      "stack",
      "tabs",
      "layers",
      "引き出し",
      "レイヤー",
      "タブ",
      "シート",
    ],
    examples: [
      {
        id: "basic",
        title: "3 シートのスタック",
        description: "下端のタブ（02 図面 / 03 仕様）を押すと前面のシートが入れ替わります。",
        code: `<DrawerStackLayers />`,
        render: () => <DrawerStackLayers />,
      },
      {
        id: "controlled",
        title: "activeId を制御する",
        description: "外部 state で前面のシート id を保持します。",
        code: `function DrawerStackControlledDemo() {
  const [activeId, setActiveId] = useState("plan");

  return (
    <DrawerStackLayers activeId={activeId} onActiveChange={setActiveId} />
  );
}`,
        render: () => <DrawerStackControlledDemo />,
      },
    ],
    props: [
      {
        name: "sheets",
        type: "readonly DrawerStackSheet[]",
        defaultValue: "表紙 / 図面 / 仕様の 3 シート",
        description:
          "id / no / title と任意の kind（cover | plan | spec）、body / cells / specs / content を持つシート定義。",
      },
      { name: "activeId", type: "string", description: "制御時に前面へ出すシート id。" },
      {
        name: "defaultActiveId",
        type: "string",
        defaultValue: "最初のシート id",
        description: "非制御時の初期前面シート。",
      },
      {
        name: "onActiveChange",
        type: "(id: string) => void",
        description: "タブを押してシートが入れ替わったときに呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "多層引き出し / 3 シート"',
        description: "ヘッダー見出し。",
      },
      {
        name: "meta",
        type: "string",
        defaultValue: 'i18n 既定 "前面 {no} / 背面タブ 32px"',
        description: "ヘッダー補足。",
      },
      { name: "hint", type: "string", description: "操作ヒント。" },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "各シートは aria-label（番号 タイトル）を持つ section です。",
      "非アクティブシートのタブは aria-label（番号 タイトル を引き出す）を持つ button です。",
      "アクティブシートの見出しは h3、仕様は dl / dt / dd で構造化しています。",
    ],
    notes: [
      "非アクティブシートは 32px の高さで下端にドッキングし、top と height を 260ms の settle イーゼルで遷移します。",
      "前面シートは z-index: 3、背面タブは z-index: 1 で重ねます。",
      "アクティブでないシートの本文は DOM に残さず、タブだけを描画します。",
    ],
    related: ["foldout-brochure", "spotlight-canvas", "layer-tab-stack"],
  },
  {
    slug: "spotlight-canvas",
    title: "SpotlightCanvas",
    subtitle: "俯瞰↔詳細カメラ構造",
    group: "theming",
    signature: true,
    description:
      "2×2 の建築ブループリントを 1 つのキャンバスとして扱い、クリックした象限へ滑らかにパン＋ズームするカメラ構造です。全体俯瞰（scale 0.5）と詳細（scale 1）を 400ms の settle イーゼルで往復します。",
    components: ["SpotlightCanvas"],
    keywords: [
      "SpotlightCanvas",
      "camera",
      "pan",
      "zoom",
      "quadrant",
      "blueprint",
      "俯瞰",
      "カメラ",
      "象限",
      "ズーム",
    ],
    examples: [
      {
        id: "basic",
        title: "俯瞰 ↔ 詳細カメラ",
        description:
          "象限をクリックするとその区画へズームし、「全体俯瞰へ戻る」で 2×2 の俯瞰へ戻ります。",
        code: `<SpotlightCanvas />`,
        render: () => <SpotlightCanvas />,
      },
      {
        id: "controlled",
        title: "activeId を制御する",
        description: "null が全体俯瞰、象限 id がフォーカス状態です。",
        code: `function SpotlightControlledDemo() {
  const [activeId, setActiveId] = useState<string | null>("ne");

  return (
    <SpotlightCanvas activeId={activeId} onActiveChange={setActiveId} />
  );
}`,
        render: () => <SpotlightControlledDemo />,
      },
    ],
    props: [
      {
        name: "quadrants",
        type: "readonly SpotlightQuadrant[]",
        defaultValue: "北西 / 北東 / 南西 / 南東の 4 象限",
        description: "id / no / tag / title / lines を持つ象限データ。",
      },
      {
        name: "activeId",
        type: "string | null",
        description: "制御時にフォーカスする象限 id。null で全体俯瞰。",
      },
      {
        name: "defaultActiveId",
        type: "string | null",
        defaultValue: "null（全体俯瞰）",
        description: "非制御時の初期フォーカス。",
      },
      {
        name: "onActiveChange",
        type: "(id: string | null) => void",
        description: "象限フォーカスが変わったときに呼ばれます。",
      },
      {
        name: "resetLabel",
        type: "string",
        defaultValue: 'i18n 既定 "全体俯瞰へ戻る"',
        description: "俯瞰復帰ボタンのラベル。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "俯瞰 ↔ 詳細カメラ"',
        description: "ヘッダー見出し。",
      },
      {
        name: "meta",
        type: "string",
        defaultValue: 'i18n 既定 "パン ＋ ズーム 2.0× / すーっ → ぴたっ"',
        description: "ヘッダー補足。",
      },
      { name: "hint", type: "string", description: "フッターに表示する任意の補足。" },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "各象限は aria-label（番号 タイトル（方位）を拡大）と aria-pressed を持つ button です。",
      "番号ジャンプボタンは aria-label（番号 タイトル を表示）を持ち、fieldset に aria-label（象限へ移動）があります。",
      "表示状態のフッターは aria-live=polite で俯瞰 / フォーカスを通知します。",
    ],
    notes: [
      "キャンバスはビューポートの 200% × 200% で、transform-origin: 0 0 と translate / scale の組み合わせで象限を切り替えます。",
      "ビューファインダー枠はフォーカス時のみ opacity 1 で表示し、ラベルに番号とタイトルを出します。",
      "will-change は宣言せず、GPU 合成に委ねます。幅 420px 以下で高さを 244px に詰めます。",
    ],
    related: ["drawer-stack-layers", "split-toc-reader", "camera-stage"],
  },
  {
    slug: "split-toc-reader",
    title: "SplitTocReader",
    subtitle: "章連動リーダー構造",
    group: "navigation",
    signature: true,
    description:
      "スクロール可能な全 3 章の読本と、章連動の目次を組み合わせたリーダーです。目次は「左レール / 上部バー」で構造を切り替えられ、スクロールに合わせて現在章と下端 1px の進捗罫が追従します。",
    components: ["SplitTocReader"],
    keywords: [
      "SplitTocReader",
      "toc",
      "reader",
      "progress",
      "chapter",
      "目次",
      "読本",
      "進捗",
      "章",
    ],
    examples: [
      {
        id: "basic",
        title: "章連動リーダー（左レール）",
        description: "目次を押すと該当章へ移動し、スクロールで現在章と進捗罫が更新されます。",
        code: `<SplitTocReader />`,
        render: () => <SplitTocReader />,
      },
      {
        id: "controlled",
        title: "mode と activeIndex を制御する",
        description: "目次の配置と現在章を外部 state で保持します。",
        code: `function SplitTocControlledDemo() {
  const [mode, setMode] = useState<SplitTocMode>("top");
  const [activeIndex, setActiveIndex] = useState(1);

  return (
    <SplitTocReader
      activeIndex={activeIndex}
      mode={mode}
      onActiveIndexChange={setActiveIndex}
      onModeChange={setMode}
    />
  );
}`,
        render: () => <SplitTocControlledDemo />,
      },
    ],
    props: [
      {
        name: "chapters",
        type: "readonly ReaderChapter[]",
        defaultValue: "3 章の読本データ",
        description: "id / no / title / sub / paragraphs / specs を持つ章データ。",
      },
      {
        name: "mode",
        type: '"rail" | "top"',
        description: "制御時の目次配置。rail が左レール、top が上部バー。",
      },
      {
        name: "defaultMode",
        type: '"rail" | "top"',
        defaultValue: '"rail"',
        description: "非制御時の初期配置。",
      },
      {
        name: "onModeChange",
        type: '(mode: "rail" | "top") => void',
        description: "目次配置の切替で呼ばれます。",
      },
      { name: "activeIndex", type: "number", description: "制御時の現在章 index。" },
      {
        name: "defaultActiveIndex",
        type: "number",
        defaultValue: "0",
        description: "非制御時の初期章 index。",
      },
      {
        name: "onActiveIndexChange",
        type: "(index: number) => void",
        description: "スクロールまたは目次押下で現在章が変わったときに呼ばれます。",
      },
      {
        name: "onProgressChange",
        type: "(progress: number) => void",
        description: "読了率（0–100）が変わったときに呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "読本見本 / 全 {count} 章"',
        description: "ヘッダー見出し。",
      },
      {
        name: "meta",
        type: "string",
        defaultValue: 'i18n 既定 "読了 {progress}% / 第 {chapter} 章"',
        description: "ヘッダーの読了メタ。",
      },
      { name: "hint", type: "string", description: "操作ヒント。" },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "目次は aria-label（目次）付き nav、各項目は aria-current=true を持つ button です。",
      "目次配置の切替は aria-label（目次の配置）付き fieldset 内の aria-pressed button です。",
      "本文領域は aria-label（読本の本文）付き section で、章見出しは h3 です。",
    ],
    notes: [
      "左レールは 150px の固定トラック、上部バーは横スクロール可能な 1 行トラックへ CSS グリッドで切り替わります。",
      "進捗罫は本文枠の下端に 1px のトラックとアクセントのフィルを重ね、幅の遷移で追従します。",
      "prefers-reduced-motion では章ジャンプのスムーズスクロールを auto にします。",
    ],
    related: ["marginalia-doc", "multi-tier-index", "pinned-summary-header"],
  },
  {
    slug: "specimen-catalog-sheet",
    title: "SpecimenCatalogSheet",
    subtitle: "行間割り込み詳細バンド",
    group: "cards",
    signature: true,
    description:
      "3 列 × 2 行の標本グリッドで、カードを押すと 2 行のあいだへ 1px 罫の詳細バンドがインライン展開します。モーダルを使わず、下段の行をグリッド遷移で押し下げます。",
    components: ["SpecimenCatalogSheet"],
    keywords: [
      "SpecimenCatalogSheet",
      "catalog",
      "specimen",
      "grid",
      "inline",
      "detail",
      "標本",
      "カタログ",
      "詳細",
      "割り込み",
    ],
    examples: [
      {
        id: "basic",
        title: "3 列 × 2 行の標本グリッド",
        description:
          "カードを押すと直下の行間へ詳細バンドが割り込み、もう一度押すか × で閉じます。",
        code: `<SpecimenCatalogSheet />`,
        render: () => <SpecimenCatalogSheet />,
      },
      {
        id: "controlled",
        title: "selectedId を制御する",
        description: "外部 state で展開中の標本 id を保持します。",
        code: `function SpecimenCatalogControlledDemo() {
  const [selectedId, setSelectedId] = useState<string | null>("body");

  return (
    <SpecimenCatalogSheet
      onSelectedChange={setSelectedId}
      selectedId={selectedId}
    />
  );
}`,
        render: () => <SpecimenCatalogControlledDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly SpecimenCatalogItem[]",
        defaultValue: "見出し / 本文 / 注釈 / 罫線 / 余白 / 柱 の 6 標本",
        description:
          "id / no / name / role / summary / detail / glyph / specs を持つ標本定義。glyph は heading | body | note | rule | space | column。",
      },
      {
        name: "selectedId",
        type: "string | null",
        description: "制御時に展開する標本 id。null でクローズ。",
      },
      {
        name: "defaultSelectedId",
        type: "string | null",
        defaultValue: "null",
        description: "非制御時の初期展開 id。",
      },
      {
        name: "onSelectedChange",
        type: "(id: string | null) => void",
        description: "展開 / クローズで呼ばれます。",
      },
      {
        name: "closeLabel",
        type: "string",
        defaultValue: 'i18n 既定 "詳細バンドを閉じる"',
        description: "閉じるボタンの aria-label。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "標本カタログ / 3 列 × 2 行"',
        description: "ヘッダー見出し。",
      },
      {
        name: "meta",
        type: "string",
        defaultValue: 'i18n 既定 "詳細は 2 行のあいだへ割り込む"',
        description: "ヘッダー補足。",
      },
      { name: "hint", type: "string", description: "操作ヒント。" },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "各標本カードは aria-expanded を持つ button で、展開 / クローズを状態として伝えます。",
      "詳細バンドは aria-label（標本 番号 名前 の詳細）付き section で、閉じるボタンに aria-label があります。",
      "閉じている詳細スロットは aria-hidden=true で、中身はレンダーされません。",
    ],
    notes: [
      "詳細スロットは grid-column: 1 / -1 で行 1 と行 2 のあいだに配置し、grid-template-rows を 0fr → 1fr へ遷移させます。",
      "モーダルやフォーカストラップを使わず、グリッドのインライン展開だけで詳細を表示します。",
      "幅 480px 以下ではグリフ枠とロール表記を隠し、詳細バンドを 1 列へ積み替えます。",
    ],
    related: ["foldout-brochure", "drawer-stack-layers", "index-pull-card"],
  },
  {
    slug: "step-flow-pipeline",
    title: "StepFlowPipeline",
    subtitle: "段階ゲート・パイプライン",
    group: "navigation",
    signature: true,
    description:
      "01 入力 → 02 検証 → 03 出力の 3 ステージを 1px のゲートで横に連結したパイプラインです。上流を不合格にすると下流のペインが順にロックされ、合格へ戻すと上から順に ころっ と解けます。",
    components: ["StepFlowPipeline"],
    keywords: [
      "StepFlowPipeline",
      "pipeline",
      "stage",
      "gate",
      "flow",
      "lock",
      "工程",
      "段階",
      "ゲート",
      "パイプライン",
    ],
    examples: [
      {
        id: "basic",
        title: "3 工程の段階ゲート",
        description: "上流の合否を切り替えると下流のロックが連鎖します。",
        code: `<StepFlowPipeline />`,
        render: () => <StepFlowPipeline />,
      },
      {
        id: "controlled",
        title: "statuses を制御する",
        description: "外部 state で各工程の pass / fail を保持します。",
        code: `function StepFlowControlledDemo() {
  const [statuses, setStatuses] = useState<StepFlowStatus[]>([
    "pass",
    "fail",
    "pass",
  ]);

  return (
    <StepFlowPipeline onStatusesChange={setStatuses} statuses={statuses} />
  );
}`,
        render: () => <StepFlowControlledDemo />,
      },
    ],
    props: [
      {
        name: "stages",
        type: "readonly StepFlowStage[]",
        defaultValue: "入力 / 検証 / 出力の 3 工程",
        description: "id / no / title / sub / checks を持つ工程定義（最大 3 工程）。",
      },
      {
        name: "statuses",
        type: 'readonly ("pass" | "fail")[]',
        description: "制御時の各工程ステータス。",
      },
      {
        name: "defaultStatuses",
        type: 'readonly ("pass" | "fail")[]',
        defaultValue: "全工程 pass",
        description: "非制御時の初期ステータス。",
      },
      {
        name: "onStatusesChange",
        type: '(statuses: ("pass" | "fail")[]) => void',
        description: "ステータス変更時に次の配列で呼ばれます。",
      },
      {
        name: "onStageStatusChange",
        type: '(index: number, status: "pass" | "fail") => void',
        description: "工程単位の変更通知。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "段階ゲート / 3 工程"',
        description: "ヘッダー見出し。",
      },
      { name: "hint", type: "string", description: "操作ヒント。" },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "各工程は aria-label（工程 番号 タイトル、ロック時は（ロック中）付き）を持つ section です。",
      "合否切替は aria-label（タイトル の合否）付き fieldset 内の aria-pressed button です。",
      "停止 / 合格のサマリーは aria-live=polite で更新されます。ゲートは aria-hidden=true の装飾です。",
    ],
    notes: [
      "ロック判定は上流の status が 1 つでも fail なら下流を locked にし、下流の合否ボタンを出さず上流の合格待ちを表示します。",
      "工程とゲートの登場は --cascade-step と --i484-cascade-drop-step で 22ms ずつ遅延します。",
      "幅 520px 以下ではゲート幅を 16px に詰め、副題を隠して 1 列ボタンを積みます。",
    ],
    related: ["multi-tier-index", "drawer-stack-layers", "steps"],
  },
  {
    slug: "pinned-summary-header",
    title: "PinnedSummaryHeader",
    subtitle: "スクロール縮約ヘッダー構造（zero-jank）",
    group: "layout",
    signature: true,
    description:
      "148px の 2 列ヘッダーを、スクロールで 44px の 1 行仕様ストリップへ縮約して固定するヘッダーです。高さが変わらない 148px のインラインスロットを常に確保し、44px のストリップを transform / opacity だけで固定表示するため、scrollHeight と scrollTop が 1px も跳ねません。閾値は 96px で縮約、32px 以下で展開するヒステリシス付きです。",
    components: ["PinnedSummaryHeader"],
    keywords: [
      "PinnedSummaryHeader",
      "pinned",
      "sticky",
      "header",
      "scroll",
      "condense",
      "zero-jank",
      "縮約",
      "ヘッダー",
      "固定",
      "スクロール",
      "ヒステリシス",
    ],
    examples: [
      {
        id: "basic",
        title: "zero-jank 縮約ヘッダー",
        description:
          "下へスクロールすると 96px で 44px のストリップへ縮約し、32px 以下へ戻ると展開します。途中の 33–95px では状態を保持します。",
        code: `<PinnedSummaryHeader />`,
        render: () => <PinnedSummaryHeader />,
      },
      {
        id: "controlled",
        title: "collapsed を制御する",
        description: "外部 state で縮約状態を保持し、スクロールと同期できます。",
        code: `function PinnedControlledDemo() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <PinnedSummaryHeader
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
      viewportHeight={220}
    />
  );
}`,
        render: () => <PinnedControlledDemo />,
      },
    ],
    props: [
      {
        name: "specs",
        type: "readonly StructureSpecRow[]",
        defaultValue: "判型 / 段組 / 行送りの 3 行",
        description: "展開ヘッダーの仕様表。",
      },
      {
        name: "sections",
        type: "readonly PinnedSummarySection[]",
        defaultValue: "4 節の本文",
        description: "no / title / paragraphs と任意の table を持つ本文セクション。",
      },
      { name: "collapsed", type: "boolean", description: "制御時の縮約状態。" },
      {
        name: "defaultCollapsed",
        type: "boolean",
        defaultValue: "false",
        description: "非制御時の初期縮約状態。",
      },
      {
        name: "onCollapsedChange",
        type: "(collapsed: boolean) => void",
        description: "縮約 / 展開が切り替わったときに呼ばれます。",
      },
      {
        name: "collapseThreshold",
        type: "number",
        defaultValue: "96",
        description: "縮約へ切り替える scrollTop 閾値。",
      },
      {
        name: "expandThreshold",
        type: "number",
        defaultValue: "32",
        description: "展開へ戻す scrollTop 閾値。",
      },
      {
        name: "viewportHeight",
        type: "number | string",
        defaultValue: "260px",
        description: "スクロールビューポートの高さ。",
      },
      {
        name: "label / heading / kicker / lead",
        type: "string",
        description: "ヘッダー文言の上書き。",
      },
      {
        name: "compactNo / compactTitle / compactSpec",
        type: "string",
        description: "固定ストリップの文言の上書き。",
      },
      {
        name: "scrollDownLabel / backToTopLabel",
        type: "string",
        description: "「下へ」「先頭へ」ボタンのラベル。",
      },
      { name: "hint", type: "string", description: "操作ヒント。" },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "スクロール領域は aria-label（スクロール見本ビューア）を持つ section です。",
      "縮約・展開の状態はヘッダーメタに data-collapsed と文言（縮約 44px / 1 行・展開 148px / 2 列）で示します。",
      "非表示側のヘッダーには aria-hidden を付け、両方が同時に読み上げられないようにしています。",
    ],
    notes: [
      "zero-jank の要点：インラインのヘッダースロットは常に 148px で高さを遷移させません。44px のコンパクトストリップは height 0 の sticky ホストに載せ、transform と opacity だけで すーっ → ぴたっ と切り替えます。",
      "閾値は collapseThreshold=96 / expandThreshold=32 のヒステリシス付き。33–95px の帯で状態が往復しません。",
      "スクロールで scrollHeight と scrollTop が変化しないため、縮約の瞬間にコンテンツが 104px 跳ねる従来のガクツキが起きません。",
      "prefers-reduced-motion では transform / opacity 遷移と programmatic スムーズスクロールを無効化します。",
    ],
    related: ["marginalia-doc", "split-toc-reader", "drawer-stack-layers"],
  },
];
