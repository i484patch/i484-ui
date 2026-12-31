import { useState } from "react";

import {
  BranchTreeCanvas,
  ComparisonLedger,
  DiffMirrorPane,
  FilterPivotTable,
  KanbanSwimlane,
  MasterDetailRail,
  TimelineLaneGrid,
} from "../../../src/components/structure-data.tsx";
import type { BranchTreeNode, KanbanCard } from "../../../src/components/structure-data.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol, DemoRow } from "../ui.tsx";

const READOUT_STYLE = {
  fontSize: "0.75rem",
  color: "var(--i484-muted)",
  fontVariantNumeric: "tabular-nums",
} as const;

/* ============================================================================
 * BranchTreeCanvas demos
 * ========================================================================== */

const CUSTOM_TREE: BranchTreeNode = {
  id: "root",
  label: "ドキュメント",
  code: "D0",
  children: [
    {
      id: "guide",
      label: "ガイド",
      code: "D1-A",
      children: [
        { id: "install", label: "インストール", code: "D2-A1" },
        { id: "theme", label: "テーマ", code: "D2-A2" },
      ],
    },
    { id: "api", label: "API リファレンス", code: "D1-B" },
  ],
};

/* ============================================================================
 * TimelineLaneGrid demos
 * ========================================================================== */

function TimelineControlledDemo() {
  const [cursor, setCursor] = useState(1);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>("b4");

  return (
    <DemoCol>
      <TimelineLaneGrid
        cursor={cursor}
        onCursorChange={setCursor}
        onSelectedBlockChange={setSelectedBlockId}
        selectedBlockId={selectedBlockId}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        cursor: T{cursor} / selected: {selectedBlockId ?? "なし"}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * DiffMirrorPane demos
 * ========================================================================== */

function DiffControlledDemo() {
  const [selectedId, setSelectedId] = useState("d3");

  return (
    <DemoCol>
      <DiffMirrorPane onSelectedChange={setSelectedId} selectedId={selectedId} />
      <span aria-live="polite" style={READOUT_STYLE}>
        selectedId: {selectedId}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * FilterPivotTable demos
 * ========================================================================== */

function PivotControlledDemo() {
  const [transposed, setTransposed] = useState(false);

  return (
    <DemoCol>
      <FilterPivotTable onTransposedChange={setTransposed} transposed={transposed} />
      <span aria-live="polite" style={READOUT_STYLE}>
        transposed: {String(transposed)}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * KanbanSwimlane demos
 * ========================================================================== */

function KanbanControlledDemo() {
  const [cards, setCards] = useState<readonly KanbanCard[]>([
    { id: "k1", code: "K-01", title: "罫線の統一", note: "1px", lane: 0, status: 0 },
    { id: "k2", code: "K-02", title: "余白の調整", note: "12px", lane: 1, status: 1 },
  ]);

  return (
    <DemoCol>
      <KanbanSwimlane cards={cards} onCardsChange={setCards} />
      <DemoRow>
        <span aria-live="polite" style={READOUT_STYLE}>
          進行中 {cards.filter((card) => card.status === 1).length} 枚 / 完了{" "}
          {cards.filter((card) => card.status === 2).length} 枚
        </span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * MasterDetailRail demos
 * ========================================================================== */

function MasterDetailControlledDemo() {
  const [selectedId, setSelectedId] = useState<string | null>("m4");

  return (
    <DemoCol>
      <MasterDetailRail onSelectedChange={setSelectedId} selectedId={selectedId} />
      <span aria-live="polite" style={READOUT_STYLE}>
        selectedId: {selectedId ?? "null（詳細を閉じています）"}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * ComparisonLedger demos
 * ========================================================================== */

function LedgerControlledDemo() {
  const [diffOnly, setDiffOnly] = useState(false);
  const [pinnedIds, setPinnedIds] = useState<string[]>(["brass"]);

  return (
    <DemoCol>
      <ComparisonLedger
        diffOnly={diffOnly}
        onDiffOnlyChange={setDiffOnly}
        onPinnedIdsChange={setPinnedIds}
        pinnedIds={pinnedIds}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        diffOnly: {String(diffOnly)} / pinned: {pinnedIds.join(", ") || "なし"}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * Catalog pages
 * ========================================================================== */

export const structureDataPages: CatalogPage[] = [
  {
    slug: "branch-tree-canvas",
    title: "BranchTreeCanvas",
    subtitle: "直角分岐ツリー構造",
    group: "tree",
    signature: true,
    description:
      "1px の直角分岐線と共有罫で組んだツリーキャンバスです。節点を押すと選択と折り畳みが切り替わり、展開 / 折り畳みは grid-template-rows の 0fr ↔ 1fr でなめらかに収まります。現在の経路はパンくずとして常に表示されます。",
    components: ["BranchTreeCanvas"],
    keywords: [
      "BranchTreeCanvas",
      "tree",
      "branch",
      "breadcrumb",
      "orthogonal",
      "ツリー",
      "分岐",
      "経路",
      "パンくず",
    ],
    examples: [
      {
        id: "basic",
        title: "直角分岐ツリー",
        description:
          "子を持つ節点はクリックで開閉し、葉は選択のみを行います。パンくずの各ボタンから祖先へ移動できます。",
        code: `<BranchTreeCanvas />`,
        render: () => <BranchTreeCanvas />,
      },
      {
        id: "custom",
        title: "tree で独自のツリーを与える",
        description: "activeId を渡して選択状態を固定したカスタムツリー例です。",
        code: `const CUSTOM_TREE = {
  id: "root",
  label: "ドキュメント",
  code: "D0",
  children: [
    {
      id: "guide",
      label: "ガイド",
      code: "D1-A",
      children: [
        { id: "install", label: "インストール", code: "D2-A1" },
        { id: "theme", label: "テーマ", code: "D2-A2" },
      ],
    },
    { id: "api", label: "API リファレンス", code: "D1-B" },
  ],
};

<BranchTreeCanvas
  activeId="install"
  defaultCollapsedIds={["api"]}
  tree={CUSTOM_TREE}
/>`,
        render: () => (
          <BranchTreeCanvas activeId="install" defaultCollapsedIds={["api"]} tree={CUSTOM_TREE} />
        ),
      },
    ],
    props: [
      {
        name: "tree",
        type: "BranchTreeNode",
        defaultValue: "建物構造の既定ツリー",
        description: "id / label / code / children を持つツリーのルート。",
      },
      {
        name: "activeId",
        type: "string",
        description: "制御時の選択節点 id。",
      },
      {
        name: "defaultActiveId",
        type: "string",
        defaultValue: '"beam-wood"',
        description: "非制御時の初期選択節点 id。",
      },
      {
        name: "onActiveChange",
        type: "(id: string) => void",
        description: "節点またはパンくずを押して選択が変わったときに呼ばれます。",
      },
      {
        name: "collapsedIds",
        type: "readonly string[]",
        description: "制御時に折り畳む節点 id の配列。",
      },
      {
        name: "defaultCollapsedIds",
        type: "readonly string[]",
        defaultValue: '["column", "floor", "wall", "service"]',
        description: "非制御時の初期折り畳み id。",
      },
      {
        name: "onCollapsedChange",
        type: "(ids: string[]) => void",
        description: "節点の開閉で折り畳み集合が変わったときに呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "直角分岐ツリー構造"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "ツリーは ul / li の入れ子で、各節点は aria-expanded（子を持つ場合）を持つ button です。",
      "選択中の節点には aria-current=true が付き、経路は aria-label 付き nav のボタン列で辿れます。",
      "深さメタは選択中の経路長 L を表示します。",
      "分岐線と葉マークは装飾で、twist アイコンは aria-hidden です。",
    ],
    notes: [
      "分岐線は 1px の border-inline-start と擬似要素の横線で描画します。",
      "折り畳みは grid-template-rows の 0fr / 1fr 遷移と opacity で滑らかに収まります。",
      "activeId がツリー内に見つからない場合はルートを選択状態として扱います。",
    ],
    related: ["accordion-columns", "master-detail-rail", "comparison-ledger"],
  },
  {
    slug: "timeline-lane-grid",
    title: "TimelineLaneGrid",
    subtitle: "多段レーン・タイムライン",
    group: "data-display",
    signature: true,
    description:
      "T1〜T6 の共有目盛を縦罫として貫通させた多段レーン・タイムラインです。目盛またはブロックを押すと全高のアクセントカーソルが同期し、稼働中のレーン数とレーン別リードアウトがライブで切り替わります。",
    components: ["TimelineLaneGrid"],
    keywords: [
      "TimelineLaneGrid",
      "timeline",
      "lane",
      "gantt",
      "cursor",
      "タイムライン",
      "レーン",
      "工程",
      "カーソル",
    ],
    examples: [
      {
        id: "basic",
        title: "3 レーン・タイムライン",
        description:
          "目盛 T1〜T6 をクリックするか、ブロックを押してカーソルを移動します。選択中のブロックはコード付きでリードアウトに表示されます。",
        code: `<TimelineLaneGrid />`,
        render: () => <TimelineLaneGrid />,
      },
      {
        id: "controlled",
        title: "cursor / selectedBlockId を制御する",
        description: "カーソル（1 始まり）と選択ブロックを外部 state で同期します。",
        code: `function TimelineControlledDemo() {
  const [cursor, setCursor] = useState(1);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>("b4");

  return (
    <TimelineLaneGrid
      cursor={cursor}
      onCursorChange={setCursor}
      onSelectedBlockChange={setSelectedBlockId}
      selectedBlockId={selectedBlockId}
    />
  );
}`,
        render: () => <TimelineControlledDemo />,
      },
    ],
    props: [
      {
        name: "ticks",
        type: "readonly string[]",
        defaultValue: '["T1", "T2", "T3", "T4", "T5", "T6"]',
        description: "列を表す目盛ラベルの配列。",
      },
      {
        name: "lanes",
        type: "readonly TimelineLane[]",
        defaultValue: "構造 / 設備 / 仕上の 3 レーン",
        description: "id / label / code を持つレーン定義。",
      },
      {
        name: "blocks",
        type: "readonly TimelineBlock[]",
        defaultValue: "7 件の既定ブロック",
        description:
          "lane / start / span / label / code を持つブロック定義。start は 1 始まりです。",
      },
      {
        name: "cursor",
        type: "number",
        description: "制御時のカーソル位置（1 始まりの目盛番号）。",
      },
      {
        name: "defaultCursor",
        type: "number",
        defaultValue: "3",
        description: "非制御時の初期カーソル位置。",
      },
      {
        name: "onCursorChange",
        type: "(cursor: number) => void",
        description: "目盛またはブロックを押してカーソルが動いたときに呼ばれます。",
      },
      {
        name: "selectedBlockId",
        type: "string | null",
        description: "制御時の選択ブロック id。",
      },
      {
        name: "defaultSelectedBlockId",
        type: "string | null",
        defaultValue: "null",
        description: "非制御時の初期選択ブロック id。",
      },
      {
        name: "onSelectedBlockChange",
        type: "(id: string | null) => void",
        description: "ブロック選択または目盛クリックによる解除で呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "多段レーン・タイムライン"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "meta",
        type: "string",
        defaultValue: 'i18n 既定 "T1–T6 共有目盛 ・ 3 レーン"',
        description: "ヘッダー右の補足メタ。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "目盛は aria-pressed と「T3 にカーソルを合わせる」形式の aria-label を持つ button です。",
      "ブロックは aria-pressed とレーン・工程・開始目盛・長さを含む aria-label を持ちます。",
      "リードアウトは aria-live=polite でカーソルと稼働レーンを通知します。",
      "カーソル、グリッド線、レーン背景は aria-hidden の装飾です。",
    ],
    notes: [
      "カーソルは gridRow: 2 / -1 の全高アクセント罫として描画し、移動時に 140ms のぴたっで点灯します。",
      "ブロックを押すとカーソルがブロックの開始目盛へ同期し、選択状態になります。",
      "目盛を押すと選択は解除され、カーソルのみが移動します。",
    ],
    related: ["diff-mirror-pane", "kanban-swimlane", "comparison-ledger"],
  },
  {
    slug: "diff-mirror-pane",
    title: "DiffMirrorPane",
    subtitle: "対称ミラー差分構造",
    group: "data-display",
    signature: true,
    description:
      "改修前と改修後を左右対称に並べ、中央の 52px ガターへ ADD / DEL / MOD バッジを落とした差分ミラーペインです。行を押すと前後の値が下部の詳細バーへ流れ、空値は「なし」として明示されます。",
    components: ["DiffMirrorPane"],
    keywords: [
      "DiffMirrorPane",
      "diff",
      "mirror",
      "before",
      "after",
      "差分",
      "ミラー",
      "改修前",
      "改修後",
    ],
    examples: [
      {
        id: "basic",
        title: "対称ミラー差分",
        description:
          "左右のセルまたは中央のバッジを押すと行が選択され、詳細バーに before → after が表示されます。",
        code: `<DiffMirrorPane />`,
        render: () => <DiffMirrorPane />,
      },
      {
        id: "controlled",
        title: "selectedId を制御する",
        description: "初期選択を d3（追加行）に固定した制御例です。",
        code: `function DiffControlledDemo() {
  const [selectedId, setSelectedId] = useState("d3");

  return (
    <DiffMirrorPane onSelectedChange={setSelectedId} selectedId={selectedId} />
  );
}`,
        render: () => <DiffControlledDemo />,
      },
    ],
    props: [
      {
        name: "entries",
        type: "readonly DiffEntry[]",
        defaultValue: "6 行の既定差分",
        description: "id / code / status（add | del | mod）/ before / after を持つ差分行。",
      },
      {
        name: "selectedId",
        type: "string",
        description: "制御時の選択行 id。",
      },
      {
        name: "defaultSelectedId",
        type: "string",
        defaultValue: "最初の行の id",
        description: "非制御時の初期選択行 id。",
      },
      {
        name: "onSelectedChange",
        type: "(id: string) => void",
        description: "行またはガターのバッジを押したときに呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "対称ミラー差分構造"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "各セルとガターは aria-pressed と行コードを含む aria-label を持つ button です。",
      "差分内訳は role=group + aria-label で ADD / DEL / MOD の件数を提示します。",
      "詳細バーは aria-live=polite で選択行の before → after を読み上げます。",
      "状態色は success / danger / warning の semantic signal トークンのみを使用します。",
    ],
    notes: [
      "中央ガターは 52px 固定で、選択時はアクセント面に反転します。",
      "before / after が null のセルは「—」を表示し、詳細では「なし」と表示します。",
      "差分件数は entries から毎レンダー集計します。",
    ],
    related: ["comparison-ledger", "timeline-lane-grid", "filter-pivot-table"],
  },
  {
    slug: "filter-pivot-table",
    title: "FilterPivotTable",
    subtitle: "軸入替ピボット表",
    group: "data-display",
    signature: true,
    description:
      "素材 × 評価軸のスコア表をワンクリックで行↔列転置できるピボットテーブルです。転置しても選択セルと行・列・総計の合計値は保持され、軸の向きはヘッダーのリードアウトで常に確認できます。",
    components: ["FilterPivotTable"],
    keywords: [
      "FilterPivotTable",
      "pivot",
      "table",
      "transpose",
      "matrix",
      "ピボット",
      "転置",
      "行列入替",
      "合計",
    ],
    examples: [
      {
        id: "basic",
        title: "軸入替ピボット表",
        description:
          "「行↔列 転置」ボタンで行と列を入れ替えます。セルを押すと選択され、素材・評価軸・スコアが下部リードアウトに表示されます。",
        code: `<FilterPivotTable />`,
        render: () => <FilterPivotTable />,
      },
      {
        id: "controlled",
        title: "transposed を制御する",
        description: "転置状態を外部 state で保持し、onTransposedChange で受け取ります。",
        code: `function PivotControlledDemo() {
  const [transposed, setTransposed] = useState(false);

  return (
    <FilterPivotTable onTransposedChange={setTransposed} transposed={transposed} />
  );
}`,
        render: () => <PivotControlledDemo />,
      },
    ],
    props: [
      {
        name: "columns",
        type: "readonly string[]",
        defaultValue: "5 つの既定評価軸",
        description: "評価軸（メトリクス）のラベル配列。",
      },
      {
        name: "specimens",
        type: "readonly FilterPivotSpecimen[]",
        defaultValue: "4 素材の既定データ",
        description: "id / name / code / scores を持つ素材定義。",
      },
      {
        name: "transposed",
        type: "boolean",
        description: "制御時の転置状態。",
      },
      {
        name: "defaultTransposed",
        type: "boolean",
        defaultValue: "false",
        description: "非制御時の初期転置状態。",
      },
      {
        name: "onTransposedChange",
        type: "(transposed: boolean) => void",
        description: "転置ボタンが押されたときに呼ばれます。",
      },
      {
        name: "selection",
        type: "FilterPivotSelection",
        description: "制御時の選択セル（specimenId と metricIndex）。",
      },
      {
        name: "defaultSelection",
        type: "FilterPivotSelection",
        defaultValue: "最初の素材 × 評価軸 0",
        description: "非制御時の初期選択。",
      },
      {
        name: "onSelectionChange",
        type: "(selection: FilterPivotSelection) => void",
        description: "セルまたは見出しを押して選択が変わったときに呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "軸入替ピボット表"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: 'i18n 既定 "転置後も選択と合計を保持"',
        description: "リードアウト右端の補足テキスト。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "スコアセルは aria-pressed と「素材 評価軸: スコア」の aria-label を持つ button です。",
      "行・列見出しは先頭セルを選択する button で、aria-label に操作内容を記載します。",
      "転置ボタンは aria-pressed で現在の軸状態を伝えます。",
      "リードアウトは aria-live=polite で選択セルと総計を通知します。",
    ],
    notes: [
      "転置時は key が変わるため、ぴたっのスナップイン（translateY + opacity）が再生されます。",
      "選択は specimenId と metricIndex の組で保持するため、転置後も同じセルが選択されたままになります。",
      "合計はスコア配列から都度集計し、転置で表示位置だけが入れ替わります。",
    ],
    related: ["comparison-ledger", "diff-mirror-pane", "timeline-lane-grid"],
  },
  {
    slug: "kanban-swimlane",
    title: "KanbanSwimlane",
    subtitle: "硬質スイムレーン盤",
    group: "data-display",
    signature: true,
    description:
      "ステータス（列）× 分類（レーン）の 2 軸ボードを 1px の共有罫で区切った硬質カンバンです。カードの進捗ボタンで次列へ移動し、列カウント・レーン枚数・最終移動リードアウトがライブで更新されます。",
    components: ["KanbanSwimlane"],
    keywords: [
      "KanbanSwimlane",
      "kanban",
      "board",
      "swimlane",
      "cards",
      "カンバン",
      "スイムレーン",
      "進捗",
      "移動",
    ],
    examples: [
      {
        id: "basic",
        title: "3 列 × 2 レーン盤",
        description:
          "各カードの進捗ボタンで 未着手 → 進行中 → 完了 → 未着手 と循環します。移動は 1 列ずつ進み、件数と最終移動が即時に追従します。",
        code: `<KanbanSwimlane />`,
        render: () => <KanbanSwimlane />,
      },
      {
        id: "controlled",
        title: "cards を制御する",
        description: "カード配列を外部 state で保持し、onCardsChange で更新します。",
        code: `function KanbanControlledDemo() {
  const [cards, setCards] = useState([
    { id: "k1", code: "K-01", title: "罫線の統一", note: "1px", lane: 0, status: 0 },
    { id: "k2", code: "K-02", title: "余白の調整", note: "12px", lane: 1, status: 1 },
  ]);

  return <KanbanSwimlane cards={cards} onCardsChange={setCards} />;
}`,
        render: () => <KanbanControlledDemo />,
      },
    ],
    props: [
      {
        name: "columns",
        type: "readonly KanbanColumn[]",
        defaultValue: "未着手 / 進行中 / 完了 の 3 列",
        description: "id / label / code を持つ列定義。",
      },
      {
        name: "lanes",
        type: "readonly KanbanLane[]",
        defaultValue: "構造 / 仕上の 2 レーン",
        description: "id / label / code を持つレーン定義。",
      },
      {
        name: "cards",
        type: "readonly KanbanCard[]",
        description: "制御時のカード配列。",
      },
      {
        name: "defaultCards",
        type: "readonly KanbanCard[]",
        defaultValue: "6 枚の既定カード",
        description: "非制御時の初期カード配列。",
      },
      {
        name: "onCardsChange",
        type: "(cards: KanbanCard[]) => void",
        description: "カード移動後の配列を受け取ります。",
      },
      {
        name: "onAdvance",
        type: "(card: KanbanCard, nextStatus: number) => void",
        description: "移動したカードと移動先ステータス番号を受け取ります。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "硬質スイムレーン盤"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "カードは lane と status を含む aria-label を持つ article で、進捗ボタンは移動先を列名で説明します。",
      "完了列のカードボタンは aria-label が「未着手へ戻す」に切り替わります。",
      "最終移動リードアウトは aria-live=polite で通知します。",
      "空セルは「—」を aria-hidden で表示し、列・レーンの件数はテキストでも読み取れます。",
    ],
    notes: [
      "カードは key に status を含めることで、移動時に 220ms のすーっグライドが再生されます。",
      "進捗ボタンは最終列の次に先頭列へ循環します。",
      "列・レーンの件数は cards から毎レンダー集計します。",
    ],
    related: ["timeline-lane-grid", "filter-pivot-table", "comparison-ledger"],
  },
  {
    slug: "master-detail-rail",
    title: "MasterDetailRail",
    subtitle: "マスター・詳細ドッキング",
    group: "layout",
    signature: true,
    description:
      "一覧テーブルから行を選ぶと、各行が 1 行の索引へ圧縮され、右側へ 1px のヘアラインで詳細シートがドッキングします。詳細パネルの幅はコンテナークエリで 42% に追従し、閉じるボタンで元の一覧表示へ戻ります。",
    components: ["MasterDetailRail"],
    keywords: [
      "MasterDetailRail",
      "master",
      "detail",
      "rail",
      "dock",
      "マスター",
      "詳細",
      "ドッキング",
      "一覧",
    ],
    examples: [
      {
        id: "basic",
        title: "マスター・詳細ドッキング",
        description:
          "行を押すと詳細が右へドッキングし、一覧の副次テキストが 1 行へ畳まれます。× ボタンで詳細を閉じます。",
        code: `<MasterDetailRail />`,
        render: () => <MasterDetailRail />,
      },
      {
        id: "controlled",
        title: "selectedId を制御する",
        description: "初期選択を m4 に固定した制御例です。",
        code: `function MasterDetailControlledDemo() {
  const [selectedId, setSelectedId] = useState<string | null>("m4");

  return (
    <MasterDetailRail onSelectedChange={setSelectedId} selectedId={selectedId} />
  );
}`,
        render: () => <MasterDetailControlledDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly MasterDetailItem[]",
        defaultValue: "6 素材の既定データ",
        description: "id / code / name / category / summary / score / specs を持つ項目定義。",
      },
      {
        name: "selectedId",
        type: "string | null",
        description: "制御時の選択項目 id。null で詳細を閉じます。",
      },
      {
        name: "defaultSelectedId",
        type: "string | null",
        defaultValue: "null",
        description: "非制御時の初期選択 id。",
      },
      {
        name: "onSelectedChange",
        type: "(id: string | null) => void",
        description: "行の選択または詳細のクローズで呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "マスター・詳細ドッキング"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "一覧行は aria-pressed を持つ button で、詳細パネルは aria-label 付き aside です。",
      "詳細が閉じているときは aside に aria-hidden=true が付き、内容はレンダーされません。",
      "閉じるボタンは「詳細を閉じる」の aria-label を持つ button です。",
      "仕様表は dl / dt / dd で構造化しています。",
    ],
    notes: [
      "一覧行の副次テキストは max-height と opacity の遷移で 1 行表示へ畳まれます。",
      "詳細パネルの幅は clamp(148px, 42cqw, 300px) で、コンテナー幅に追従します。",
      "詳細パネルは 1px の border-inline-start で一覧と接続します。",
    ],
    related: ["comparison-ledger", "accordion-columns", "branch-tree-canvas"],
  },
  {
    slug: "comparison-ledger",
    title: "ComparisonLedger",
    subtitle: "固定列・比較台帳",
    group: "data-display",
    signature: true,
    description:
      "左端の属性列を常に固定した比較台帳です。素材列はフィルター表示・固定（ピン）・隣の列との入れ替えができ、差分のみ表示モードでは列間で値が異なる行だけを残します。固定列はフィルターを外しても残留します。",
    components: ["ComparisonLedger"],
    keywords: [
      "ComparisonLedger",
      "ledger",
      "comparison",
      "sticky",
      "diff",
      "比較",
      "台帳",
      "固定列",
      "差分",
      "フィルター",
    ],
    examples: [
      {
        id: "basic",
        title: "固定列・比較台帳",
        description:
          "列チップで表示 / 非表示を切り替え、ピンボタンで列を固定し、矢印ボタンで隣の列と入れ替えます。「差分のみ表示」で差分のある属性行だけを確認できます。",
        code: `<ComparisonLedger />`,
        render: () => <ComparisonLedger />,
      },
      {
        id: "controlled",
        title: "差分フィルターと固定列を制御する",
        description: "初期状態で真鍮列を固定し、差分のみ表示を外部 state で保持します。",
        code: `function LedgerControlledDemo() {
  const [diffOnly, setDiffOnly] = useState(false);
  const [pinnedIds, setPinnedIds] = useState<string[]>(["brass"]);

  return (
    <ComparisonLedger
      diffOnly={diffOnly}
      onDiffOnlyChange={setDiffOnly}
      onPinnedIdsChange={setPinnedIds}
      pinnedIds={pinnedIds}
    />
  );
}`,
        render: () => <LedgerControlledDemo />,
      },
    ],
    props: [
      {
        name: "specimens",
        type: "readonly ComparisonLedgerSpecimen[]",
        defaultValue: "白磁 / 真鍮 / 杉 の 3 素材",
        description: "id / name / code を持つ比較列の定義。",
      },
      {
        name: "attributes",
        type: "readonly ComparisonLedgerAttribute[]",
        defaultValue: "7 属性の既定データ",
        description: "id / label / values（素材 id → 値）を持つ属性行の定義。",
      },
      {
        name: "filterIds",
        type: "readonly string[]",
        description: "制御時にフィルター表示する素材 id の配列。",
      },
      {
        name: "defaultFilterIds",
        type: "readonly string[]",
        defaultValue: "全素材 id",
        description: "非制御時の初期フィルター。",
      },
      {
        name: "onFilterIdsChange",
        type: "(ids: string[]) => void",
        description: "列チップの切替で呼ばれます。",
      },
      {
        name: "pinnedIds",
        type: "readonly string[]",
        description: "制御時に固定する素材 id の配列。",
      },
      {
        name: "defaultPinnedIds",
        type: "readonly string[]",
        defaultValue: "[]",
        description: "非制御時の初期固定列。",
      },
      {
        name: "onPinnedIdsChange",
        type: "(ids: string[]) => void",
        description: "列の固定 / 解除で呼ばれます。",
      },
      {
        name: "order",
        type: "readonly string[]",
        description: "制御時の列順。",
      },
      {
        name: "defaultOrder",
        type: "readonly string[]",
        defaultValue: "specimens の順",
        description: "非制御時の初期列順。",
      },
      {
        name: "onOrderChange",
        type: "(order: string[]) => void",
        description: "列の入れ替えで呼ばれます。",
      },
      {
        name: "diffOnly",
        type: "boolean",
        description: "制御時の差分のみ表示。",
      },
      {
        name: "defaultDiffOnly",
        type: "boolean",
        defaultValue: "false",
        description: "非制御時の初期差分のみ表示。",
      },
      {
        name: "onDiffOnlyChange",
        type: "(diffOnly: boolean) => void",
        description: "差分のみ表示の切替で呼ばれます。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "固定列・比較台帳"',
        description: "ヘッダーの見出し。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "列チップは aria-pressed と「〈素材〉 をフィルター表示」の aria-label を持ちます。",
      "固定ボタンと入れ替えボタンはそれぞれ「〈素材〉 の列を固定」「〈素材〉 の列を次の列と入れ替え」という aria-label を持ちます。",
      "差分のみ表示ボタンは aria-pressed で状態を伝えます。",
      "リードアウトは aria-live=polite で表示列数・固定列数・差分行数を通知します。",
    ],
    notes: [
      "固定列はフィルターから外れても visibleIds に残留します。",
      "差分判定は表示中の列だけで行い、値が 2 種類以上ある属性行へ差分マークを付けます。",
      "属性列は position: sticky と inset-inline-start: 0 で横スクロール時も左端に固定されます。",
    ],
    related: ["diff-mirror-pane", "filter-pivot-table", "master-detail-rail"],
  },
];
