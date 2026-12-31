import { useState } from "react";

import {
  CornerCoordHud,
  DrawerTrayShelf,
  GrainDock,
  LayerTabStack,
  MiniMapViewport,
  SnapPinRail,
  SpecimenStack,
  StepLadderRail,
} from "../../../src/components/specimen-navigation-spatial.tsx";
import type {
  CornerCoordAnchor,
  CornerCoordHudPosition,
  DrawerTrayShelfTool,
  GrainDockItem,
  LayerTabStackFolder,
  SnapPinRailItem,
  SpecimenStackItem,
  StepLadderRailStep,
} from "../../../src/components/specimen-navigation-spatial.tsx";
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
 * GrainDock demos
 * ============================================================================ */

const CUSTOM_DOCK_ITEMS: readonly GrainDockItem[] = [
  { id: "home", label: "HOME" },
  { id: "search", label: "SEARCH" },
  { id: "settings", label: "SETTINGS" },
];

function GrainDockDemo() {
  const [selected, setSelected] = useState("home");

  return (
    <DemoCol style={{ maxWidth: 288 }}>
      <GrainDock onSelectedChange={setSelected} />
      <span aria-live="polite" style={READOUT_STYLE}>
        selected: {selected}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        ホバーで立方体が 2px だけ持ち上がり、硬い影が伸びます。クリックで
        <code> translateY </code> が沈み（くっ）、アクセントの下線バーが選択を示します。
      </p>
    </DemoCol>
  );
}

function GrainDockControlledDemo() {
  const [selected, setSelected] = useState("search");

  return (
    <DemoCol style={{ maxWidth: 288 }}>
      <GrainDock
        ariaLabel="ツールドック"
        items={CUSTOM_DOCK_ITEMS}
        onSelectedChange={setSelected}
        selectedId={selected}
      />
      <DemoRow>
        <button onClick={() => setSelected("home")} type="button">
          home を選択
        </button>
        <span aria-live="polite" style={READOUT_STYLE}>
          controlled: {selected}
        </span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * SpecimenStack demos
 * ============================================================================ */

const CUSTOM_SPECIMENS: readonly SpecimenStackItem[] = [
  {
    id: "quartz",
    code: "QX-01",
    name: "石英",
    origin: "甲州",
    depth: "03.2 m",
    grain: "0.8 mm",
    variant: 1,
  },
  {
    id: "feldspar",
    code: "QX-02",
    name: "長石",
    origin: "信濃",
    depth: "07.5 m",
    grain: "2.0 mm",
    variant: 2,
  },
  {
    id: "mica",
    code: "QX-03",
    name: "雲母",
    origin: "越後",
    depth: "11.8 m",
    grain: "0.2 mm",
    variant: 3,
  },
];

function SpecimenStackDemo() {
  const [last, setLast] = useState<string | null>(null);

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <SpecimenStack onAdvance={(item) => setLast(`${item.code} ${item.name}`)} />
      <span aria-live="polite" style={READOUT_STYLE}>
        送った標本: {last ?? "なし"}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        一番上のカードをクリック / 左右へ 56px 以上ドラッグすると、4px ずつ重なった束の先頭が
        すーっと外れて背面へ回り、残りのカードが ころっと 1 段繰り上がります。
      </p>
    </DemoCol>
  );
}

function SpecimenStackCustomDemo() {
  const [last, setLast] = useState<string | null>(null);

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <SpecimenStack
        hint="ドラッグ / クリックで送る"
        nextLabel="次の標本"
        onAdvance={(item) => setLast(item.code)}
        specimens={CUSTOM_SPECIMENS}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        last: {last ?? "—"}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * SnapPinRail demos
 * ============================================================================ */

const CUSTOM_PIN_ITEMS: readonly SnapPinRailItem[] = [
  { id: "pen", label: "ペン", pinned: true },
  { id: "eraser", label: "消しゴム" },
  { id: "ruler", label: "定規" },
  { id: "compass", label: "コンパス", pinned: true },
];

function SnapPinRailDemo() {
  const [order, setOrder] = useState("grid · snap · ruler · guide · zoom");

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <SnapPinRail onItemsChange={(items) => setOrder(items.map((item) => item.id).join(" · "))} />
      <span aria-live="polite" style={READOUT_STYLE}>
        order: {order}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        ピン留めした粒は左側にまとまり、1px の仕切りで未ピン留めと区切られます。ピンを切り替えると
        粒と仕切りが 220ms の すーっ で移動し、220ms の ぴたっ で着地します。
      </p>
    </DemoCol>
  );
}

function SnapPinRailCustomDemo() {
  const [order, setOrder] = useState("pen · compass · eraser · ruler");

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <SnapPinRail
        items={CUSTOM_PIN_ITEMS}
        onItemsChange={(items) => setOrder(items.map((item) => item.id).join(" · "))}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        order: {order}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * LayerTabStack demos
 * ============================================================================ */

const CUSTOM_FOLDERS: readonly LayerTabStackFolder[] = [
  {
    id: "summary",
    code: "A",
    label: "概要",
    rows: [
      { label: "版", value: "Rev.04" },
      { label: "担当", value: "設計課" },
    ],
  },
  {
    id: "detail",
    code: "B",
    label: "詳細",
    rows: [{ label: "寸法", value: "180 × 90" }],
  },
  {
    id: "check",
    code: "C",
    label: "確認",
    rows: [{ label: "合格", value: "5 / 5" }],
  },
];

function LayerTabStackDemo() {
  const [active, setActive] = useState("spec");

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <LayerTabStack onActiveChange={setActive} />
      <span aria-live="polite" style={READOUT_STYLE}>
        active: {active}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        クリックした背後のシートが 220ms の ぴたっ で最前面へ戻り、残りのシートは 6px ずつ奥へ
        ずれて束になります。
      </p>
    </DemoCol>
  );
}

function LayerTabStackControlledDemo() {
  const [active, setActive] = useState("detail");

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <LayerTabStack activeId={active} folders={CUSTOM_FOLDERS} onActiveChange={setActive} />
      <DemoRow>
        <button onClick={() => setActive("summary")} type="button">
          概要へ
        </button>
        <span aria-live="polite" style={READOUT_STYLE}>
          active: {active}
        </span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * MiniMapViewport demos
 * ============================================================================ */

function MiniMapViewportDemo() {
  const [pos, setPos] = useState({ x: 0.34, y: 0.28 });

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <MiniMapViewport onPositionChange={setPos} />
      <span aria-live="polite" style={READOUT_STYLE}>
        position: X {pos.x.toFixed(2)} / Y {pos.y.toFixed(2)}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        青写真をドラッグして移動し、右下のミニマップからも任意位置へ飛べます。矢印キーは 1 回で 0.06
        進み、1px のアクセント枠とモノスペースの X / Y がリアルタイムに更新されます。
      </p>
    </DemoCol>
  );
}

function MiniMapViewportControlledDemo() {
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <MiniMapViewport onPositionChange={setPos} position={pos} step={0.1} xMax={320} yMax={200} />
      <DemoRow>
        <button onClick={() => setPos({ x: 0.34, y: 0.28 })} type="button">
          初期位置へ
        </button>
        <span aria-live="polite" style={READOUT_STYLE}>
          xMax 320 / yMax 200
        </span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * DrawerTrayShelf demos
 * ============================================================================ */

const CUSTOM_TRAY_TOOLS: readonly DrawerTrayShelfTool[] = [
  { id: "cutter", label: "カッター" },
  { id: "brush", label: "刷毛" },
  { id: "clamp", label: "クランプ" },
];

function DrawerTrayShelfDemo() {
  const [open, setOpen] = useState(false);
  const [tool, setTool] = useState("ruler");

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <DrawerTrayShelf onOpenChange={setOpen} onToolChange={setTool} />
      <span aria-live="polite" style={READOUT_STYLE}>
        open: {String(open)} / tool: {tool}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        閉じた状態は 42px のヘアライン・バーだけです。グリップを押すと仕切り付きの工具棚が すーっ
        と降りて ぴたっ と収まり、Escape または再押下で ぱつっ と閉じます。
      </p>
    </DemoCol>
  );
}

function DrawerTrayShelfControlledDemo() {
  const [open, setOpen] = useState(true);
  const [tool, setTool] = useState("brush");

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <DrawerTrayShelf
        onOpenChange={setOpen}
        onToolChange={setTool}
        open={open}
        title="道具棚"
        toolId={tool}
        tools={CUSTOM_TRAY_TOOLS}
      />
      <DemoRow>
        <button onClick={() => setOpen((value) => !value)} type="button">
          {open ? "閉じる" : "開く"}
        </button>
        <span aria-live="polite" style={READOUT_STYLE}>
          open: {String(open)} / tool: {tool}
        </span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * CornerCoordHud demos
 * ============================================================================ */

const CUSTOM_ANCHORS: readonly CornerCoordAnchor[] = [
  { id: "L", x: 0.2, y: 0.5 },
  { id: "R", x: 0.8, y: 0.5 },
];

function CornerCoordHudDemo() {
  const [position, setPosition] = useState<CornerCoordHudPosition>({
    x: 0.5,
    y: 0.5,
    snap: null,
  });

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <CornerCoordHud onPositionChange={setPosition} />
      <span aria-live="polite" style={READOUT_STYLE}>
        snap: {position.snap ?? "none"} / x {position.x.toFixed(2)} / y {position.y.toFixed(2)}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        ポインタを動かすと 4 本の硬いコーナーブラケットが追従し、アンカー近くで吸着します。
        矢印キーでも 0.08 ずつ移動でき、モノスペースの X, Y が更新されます。
      </p>
    </DemoCol>
  );
}

function CornerCoordHudControlledDemo() {
  const [position, setPosition] = useState<CornerCoordHudPosition>({
    x: 0.5,
    y: 0.5,
    snap: null,
  });

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <CornerCoordHud
        anchors={CUSTOM_ANCHORS}
        onPositionChange={setPosition}
        position={position}
        snapDistance={24}
        xMax={480}
        yMax={280}
      />
      <DemoRow>
        <button onClick={() => setPosition({ x: 0.2, y: 0.5, snap: "L" })} type="button">
          L へ吸着
        </button>
        <span aria-live="polite" style={READOUT_STYLE}>
          controlled: {position.snap ?? "none"}
        </span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * StepLadderRail demos
 * ============================================================================ */

const CUSTOM_STEPS: readonly StepLadderRailStep[] = [
  { id: "plan", code: "01", title: "計画", detail: "目的と範囲を決める。", owner: "企画" },
  { id: "make", code: "02", title: "制作", detail: "部材を切り出して組み上げる。", owner: "工房" },
  { id: "ship", code: "03", title: "出荷", detail: "検品して箱に詰める。", owner: "物流" },
];

function StepLadderRailDemo() {
  const [active, setActive] = useState("design");

  return (
    <DemoCol style={{ maxWidth: 360 }}>
      <StepLadderRail onActiveChange={setActive} />
      <span aria-live="polite" style={READOUT_STYLE}>
        active: {active}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        1px の背骨に沿って、実寸のアクセント角が 220ms の すーっ で滑り下りて こりっ
        と次の段へ止まります。右の詳細パネルは選択に合わせて更新されます。
      </p>
    </DemoCol>
  );
}

function StepLadderRailCustomDemo() {
  const [active, setActive] = useState("make");

  return (
    <DemoCol style={{ maxWidth: 360 }}>
      <StepLadderRail
        activeId={active}
        formatOwner={(owner) => `${owner}担当`}
        onActiveChange={setActive}
        steps={CUSTOM_STEPS}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        active: {active}
      </span>
    </DemoCol>
  );
}

export const specimenNavigationSpatialPages: CatalogPage[] = [
  {
    slug: "grain-dock",
    title: "GrainDock",
    subtitle: "硬質リフトドック",
    group: "navigation",
    signature: true,
    description:
      "水平アイコン立方体ドックです。ホバーした立方体だけが 2px 持ち上がって硬い影が伸び、クリックで沈んで選択されます。",
    components: ["GrainDock"],
    keywords: ["dock", "toolbar", "navigation", "ドック", "ドックバー", "アイコン", "ナビ"],
    examples: [
      {
        id: "basic",
        title: "5 つのツールを選択する",
        description:
          "既定の 5 項目（ホーム / ライブラリ / 検索 / 計測 / 設定）を表示します。クリックで選択が切り替わり、下の読み出しが更新されます。",
        code: `function GrainDockDemo() {
  const [selected, setSelected] = useState("home");

  return (
    <DemoCol style={{ maxWidth: 288 }}>
      <GrainDock onSelectedChange={setSelected} />
      <span aria-live="polite">selected: {selected}</span>
    </DemoCol>
  );
}`,
        render: () => <GrainDockDemo />,
      },
      {
        id: "controlled",
        title: "制御 selectedId とカスタム項目",
        description: "items で項目を差し替え、selectedId で選択を制御しています。",
        code: `const ITEMS = [
  { id: "home", label: "HOME" },
  { id: "search", label: "SEARCH" },
  { id: "settings", label: "SETTINGS" },
];

function GrainDockControlledDemo() {
  const [selected, setSelected] = useState("search");

  return (
    <GrainDock
      items={ITEMS}
      selectedId={selected}
      onSelectedChange={setSelected}
    />
  );
}`,
        render: () => <GrainDockControlledDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly GrainDockItem[]",
        description:
          "項目配列。各項目は id / label と任意の icon を持ちます。省略時は 5 つの既定ツールを表示します。",
      },
      {
        name: "selectedId",
        type: "string",
        description: "制御用の選択 id。",
      },
      {
        name: "defaultSelectedId",
        type: "string",
        description: "未制御時の初期選択 id。省略時は先頭項目を選択します。",
      },
      {
        name: "onSelectedChange",
        type: "(id: string) => void",
        description: "ツールを選択したときに id を通知します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "ドック"',
        description: "ツールバーのアクセシブル名。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      'role="toolbar" のラベルは ariaLabel（既定は i18n の「ドック」）で指定します。',
      "各項目はネイティブ button で、aria-label と title にラベルを持ち、aria-pressed に選択状態を反映します。",
      '選択数とラベルは aria-live="polite" のリードアウトで読み上げられます。',
      "ホバーは 2px の持ち上げと硬い影のみで、拡大やぼかしは使いません。",
      "prefers-reduced-motion では遷移アニメーションを無効にします。",
    ],
    notes: [
      "selectedId を渡すと制御、省略すると defaultSelectedId または先頭項目から始まる未制御になります。",
      "icon を省略した項目はラベルの先頭 1 文字を立方体に見立てて表示します。",
    ],
    related: ["snap-pin-rail", "index-rail", "tabs"],
  },
  {
    slug: "specimen-stack",
    title: "SpecimenStack",
    subtitle: "標本カード束",
    group: "cards",
    signature: true,
    description:
      "標本カード束です。4px ずつ重なったカードの先頭を、クリックまたは左右ドラッグで外して背面へ回し、残りの束が 1 段繰り上がります。",
    components: ["SpecimenStack"],
    keywords: ["stack", "cards", "swipe", "drag", "card", "束", "カード", "標本", "ドラッグ"],
    examples: [
      {
        id: "basic",
        title: "先頭カードを送る",
        description:
          "既定の 4 枚の標本カードを表示します。先頭カードのクリック / ドラッグ、または「次へ」ボタンで次のカードへ進みます。",
        code: `function SpecimenStackDemo() {
  const [last, setLast] = useState(null);

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <SpecimenStack
        onAdvance={(item) => setLast(item.code + " " + item.name)}
      />
      <span>送った標本: {last ?? "なし"}</span>
    </DemoCol>
  );
}`,
        render: () => <SpecimenStackDemo />,
      },
      {
        id: "custom",
        title: "カスタム標本とラベル",
        description: "specimens で 3 枚の独自カードを渡し、nextLabel / hint を変更しています。",
        code: `const SPECIMENS = [
  { id: "quartz", code: "QX-01", name: "石英", origin: "甲州", depth: "03.2 m", grain: "0.8 mm", variant: 1 },
  { id: "feldspar", code: "QX-02", name: "長石", origin: "信濃", depth: "07.5 m", grain: "2.0 mm", variant: 2 },
  { id: "mica", code: "QX-03", name: "雲母", origin: "越後", depth: "11.8 m", grain: "0.2 mm", variant: 3 },
];

function SpecimenStackCustomDemo() {
  return (
    <SpecimenStack
      specimens={SPECIMENS}
      nextLabel="次の標本"
      hint="ドラッグ / クリックで送る"
    />
  );
}`,
        render: () => <SpecimenStackCustomDemo />,
      },
    ],
    props: [
      {
        name: "specimens",
        type: "readonly SpecimenStackItem[]",
        description:
          "カード配列。各項目は id / code / name と任意の origin / depth / grain / variant を持ちます。",
      },
      {
        name: "onAdvance",
        type: "(item: SpecimenStackItem) => void",
        description: "先頭カードを背面へ送った直後に、その項目を通知します。",
      },
      {
        name: "nextLabel",
        type: "string",
        defaultValue: 'i18n 既定 "次へ"',
        description: "送りボタンの表示文字。",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: 'i18n 既定 "ドラッグで送る"',
        description: "送りボタン横の補足テキスト。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "標本カード束"',
        description: "カード領域のアクセシブル名。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      '先頭カードは role="button"・tabIndex=0 を持ち、Enter / Space で送れます。背面のカードは aria-hidden="true" と tabIndex=-1 で読み上げ・フォーカス対象から外れます。',
      "左右 56px 以上のドラッグで送り先が決まり、6px 未満の移動はクリックとして扱います。",
      "送りボタンはネイティブ button で、外れアニメーション中は disabled になります。",
      '読取カウンターは aria-live="polite" で更新されます。',
      "送りアニメーションは 220ms の すーっ（exit イージング）で、prefers-reduced-motion では短縮されます。",
    ],
    notes: [
      "束のカードは元の順序を保ったまま循環します。カウンターは元の標本順の index を表示します。",
      "ドラッグ中は pointer capture を使い、移動量を translate3d で 1:1 に追従させます。",
      "specimens は初期値として読み込まれます。",
    ],
    related: ["grain-dock", "card-deck", "tile-shuffle-grid"],
  },
  {
    slug: "snap-pin-rail",
    title: "SnapPinRail",
    subtitle: "マグネット吸着ピンバー",
    group: "navigation",
    signature: true,
    description:
      "ピン留めツールレールです。粒をピン留めすると 1px の仕切りを越えてピン群へ滑り込み、隣同士の並べ替えもできます。",
    components: ["SnapPinRail"],
    keywords: ["pin", "rail", "toolbar", "reorder", "ピン", "留め", "並べ替え", "ツールバー"],
    examples: [
      {
        id: "basic",
        title: "ピン留めと並べ替え",
        description:
          "既定の 5 種（グリッド / 吸着 / 定規 / ガイド / 拡大）を表示します。左右ボタンで同じ群の中で並べ替え、ピンボタンで仕切りを越えます。",
        code: `function SnapPinRailDemo() {
  const [order, setOrder] = useState("grid · snap · ruler · guide · zoom");

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <SnapPinRail
        onItemsChange={(items) => setOrder(items.map((item) => item.id).join(" · "))}
      />
      <span>order: {order}</span>
    </DemoCol>
  );
}`,
        render: () => <SnapPinRailDemo />,
      },
      {
        id: "custom",
        title: "カスタム項目",
        description: "items で 4 項目を渡し、初期状態で 2 項目をピン留めしています。",
        code: `const ITEMS = [
  { id: "pen", label: "ペン", pinned: true },
  { id: "eraser", label: "消しゴム" },
  { id: "ruler", label: "定規" },
  { id: "compass", label: "コンパス", pinned: true },
];

function SnapPinRailCustomDemo() {
  return <SnapPinRail items={ITEMS} />;
}`,
        render: () => <SnapPinRailCustomDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly SnapPinRailItem[]",
        description:
          "項目配列。各項目は id / label と任意の pinned / icon を持ちます。省略時は既定の 5 ツールを表示します。",
      },
      {
        name: "selectedId",
        type: "string",
        description: "制御用の選択 id。",
      },
      {
        name: "defaultSelectedId",
        type: "string",
        description: "未制御時の初期選択 id。省略時は snap（なければ先頭）を選びます。",
      },
      {
        name: "onSelectedChange",
        type: "(id: string) => void",
        description: "粒を選択したときに id を通知します。",
      },
      {
        name: "onItemsChange",
        type: "(items: SnapPinRailItem[]) => void",
        description:
          "並べ替えまたはピン留めの変更後に、ピン群 → 未ピン群の順で並んだ配列を通知します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "ピン留めツール"',
        description: "ツールバーのアクセシブル名。",
      },
      {
        name: "moveLeftLabel / moveRightLabel",
        type: "string",
        defaultValue: 'i18n 既定 "左へ移動" / "右へ移動"',
        description: "並べ替えボタンの aria-label。",
      },
      {
        name: "pinLabel / unpinLabel",
        type: "string",
        defaultValue: 'i18n 既定 "ピン" / "解除"',
        description: "ピンボタンの表示文字。",
      },
      {
        name: "pinAriaLabel / unpinAriaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "ピン留め" / "ピンを外す"',
        description: "ピンボタンの aria-label。",
      },
      {
        name: "pinnedTagLabel",
        type: "string",
        defaultValue: 'i18n 既定 "ピン"',
        description: "選択中表示に添えるピンのタグ。",
      },
      {
        name: "leftTitle / rightTitle",
        type: "string",
        defaultValue: 'i18n 既定 "左へ" / "右へ"',
        description: "並べ替えボタンの title。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      'role="toolbar" のラベルは ariaLabel で指定します。各粒は aria-label と title を持ち、aria-pressed に選択状態を反映します。',
      "並べ替えボタンは同じ群の端や仕切りの向こうへは移動できないため、該当時に disabled になります。",
      "ピンボタンは aria-pressed でピン状態を伝え、aria-label が「ピン留め」/「ピンを外す」に切り替わります。",
      "粒は motion の layout アニメーション（220ms・glide イージング）で再配置され、prefers-reduced-motion では即時になります。",
    ],
    notes: [
      "items は初期値としてコピーされます。変更は内部状態と onItemsChange に反映されます。",
      "ピン留めした粒は常に未ピン粒より前に並び、両方がある場合だけ 1px の仕切りが現れます。",
      "選択中ツールのラベルとピンタグは操作列の左側に表示されます。",
    ],
    related: ["grain-dock", "index-rail", "filter-chip"],
  },
  {
    slug: "layer-tab-stack",
    title: "LayerTabStack",
    subtitle: "層切替インデックス",
    group: "navigation",
    signature: true,
    description:
      "バインダータブ付きシート束です。タブを押すと背面のシートが最前面へ戻り、残りが 6px ずつ奥へずれて積み重なります。",
    components: ["LayerTabStack"],
    keywords: ["tabs", "stack", "folder", "binder", "タブ", "束", "フォルダ", "切替", "シート"],
    examples: [
      {
        id: "basic",
        title: "3 つのシートを切り替える",
        description:
          "既定の 仕様 / 履歴 / 検査 シートを表示します。タブを押したシートが最前面になり、行の内容が切り替わります。",
        code: `function LayerTabStackDemo() {
  const [active, setActive] = useState("spec");

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <LayerTabStack onActiveChange={setActive} />
      <span>active: {active}</span>
    </DemoCol>
  );
}`,
        render: () => <LayerTabStackDemo />,
      },
      {
        id: "controlled",
        title: "制御 activeId とカスタムフォルダ",
        description: "folders を差し替え、activeId / onActiveChange で選択を制御しています。",
        code: `const FOLDERS = [
  { id: "summary", code: "A", label: "概要", rows: [{ label: "版", value: "Rev.04" }] },
  { id: "detail", code: "B", label: "詳細", rows: [{ label: "寸法", value: "180 × 90" }] },
  { id: "check", code: "C", label: "確認", rows: [{ label: "合格", value: "5 / 5" }] },
];

function LayerTabStackControlledDemo() {
  const [active, setActive] = useState("detail");

  return (
    <LayerTabStack
      folders={FOLDERS}
      activeId={active}
      onActiveChange={setActive}
    />
  );
}`,
        render: () => <LayerTabStackControlledDemo />,
      },
    ],
    props: [
      {
        name: "folders",
        type: "readonly LayerTabStackFolder[]",
        description:
          "フォルダ配列。各項目は id / code / label / rows と任意の icon を持ちます。rows は label と value の配列です。",
      },
      {
        name: "activeId",
        type: "string",
        description: "制御用の選択フォルダ id。",
      },
      {
        name: "defaultActiveId",
        type: "string",
        description: "未制御時の初期選択フォルダ id。",
      },
      {
        name: "onActiveChange",
        type: "(id: string) => void",
        description: "タブを押して最前面のフォルダが変わるときに id を通知します。",
      },
      {
        name: "countLabel",
        type: "(count: number) => string",
        defaultValue: 'i18n 既定 "{count}項目"',
        description: "各シート右上の項目数表示を整形します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "フォルダ切替"',
        description: "タブ領域のアクセシブル名。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "タブ領域は aria-label 付きの region として描画され、各タブはネイティブ button で aria-pressed に選択状態を持ちます。",
      "選択中のタブは高さ 34px（非選択 28px）、選択シートは inset 上端のアクセントバーと強シャドウで示します。",
      '非選択シートは aria-hidden="true" になり、読み上げ対象から外れます。',
      "シートの移動は 220ms の ぴたっ（settle イージング）で、prefers-reduced-motion では無効になります。",
    ],
    notes: [
      "タブを選ぶとそのフォルダが内部スタックの先頭へ移動し、奥のシートは depth × 6px ずつ右下へずれます。",
      "activeId を渡すと制御になり、表示順も activeId を先頭にした並びへ正規化されます。",
      "folders の rows が空のシートもヘッダーのみで表示できます。",
    ],
    related: ["grain-dock", "tabs", "accordion"],
  },
  {
    slug: "minimap-viewport",
    title: "MiniMapViewport",
    subtitle: "2 軸ミニマップ",
    group: "layout",
    signature: true,
    description:
      "2 軸ミニマップです。青写真マップをドラッグしてビューポートを動かし、右下のミニマップからも位置を操作できます。",
    components: ["MiniMapViewport"],
    keywords: ["minimap", "map", "viewport", "pan", "drag", "ミニマップ", "座標", "ビューポート"],
    examples: [
      {
        id: "basic",
        title: "ドラッグと矢印キーで移動",
        description:
          "既定の初期位置 X 0.34 / Y 0.28 から始まります。マップ本体のドラッグ、右下ミニマップのクリック、矢印キーで移動できます。",
        code: `function MiniMapViewportDemo() {
  const [pos, setPos] = useState({ x: 0.34, y: 0.28 });

  return (
    <DemoCol style={{ maxWidth: 340 }}>
      <MiniMapViewport onPositionChange={setPos} />
      <span>position: X {pos.x.toFixed(2)} / Y {pos.y.toFixed(2)}</span>
    </DemoCol>
  );
}`,
        render: () => <MiniMapViewportDemo />,
      },
      {
        id: "controlled",
        title: "制御 position とスケール範囲",
        description:
          "position を制御し、xMax / yMax で座標読み出しの満量（既定 160 / 100）を変更しています。",
        code: `function MiniMapViewportControlledDemo() {
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });

  return (
    <MiniMapViewport
      position={pos}
      onPositionChange={setPos}
      xMax={320}
      yMax={200}
      step={0.1}
    />
  );
}`,
        render: () => <MiniMapViewportControlledDemo />,
      },
    ],
    props: [
      {
        name: "position",
        type: "{ x: number; y: number }",
        description: "制御用のビューポート位置（0〜1 にクランプ）。",
      },
      {
        name: "defaultPosition",
        type: "{ x: number; y: number }",
        defaultValue: "{ x: 0.34, y: 0.28 }",
        description: "未制御時の初期位置。",
      },
      {
        name: "onPositionChange",
        type: "(position: { x: number; y: number }) => void",
        description: "ドラッグ・ミニマップ操作・矢印キーで位置が変わるときに通知します。",
      },
      {
        name: "step",
        type: "number",
        defaultValue: "0.06",
        description: "矢印キー 1 回の移動量。",
      },
      {
        name: "xMax / yMax",
        type: "number",
        defaultValue: "160 / 100",
        description: "X / Y の 3 桁読み出しに対応する満量。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "ミニマップ。ドラッグまたは矢印キーで移動"',
        description: "マップボタンのアクセシブル名。",
      },
      {
        name: "readoutAriaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "ビューポート座標"',
        description: "座標 <output> の aria-label。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "マップ全体がネイティブ button で、aria-label に操作説明を含み、矢印キーで 0.06 ずつ移動できます。",
      "座標は aria-label 付きの <output> に X と Y を 3 桁ゼロ埋めで表示し、aria-hidden の装飾ブロックに重ねます。",
      "ミニマップは aria-hidden の装飾要素ですが、ポインタ操作で位置を変更できます。",
      "ドラッグは pointer capture と touch-action: none を使い、0〜1 にクランプされます。",
    ],
    notes: [
      "ミニマップのビューポート枠を掴んだ場合は掴んだ相対位置を保ったまま移動します。枠外を押すとその位置へジャンプします。",
      "ワールドは 180% サイズで描画され、位置に応じて -44.4444% の範囲で translate3d されます。",
      "xMax / yMax は表示上の座標換算のみで、内部位置は常に 0〜1 の割合です。",
    ],
    related: ["corner-coord-hud", "grain-dock", "camera-stage"],
  },
  {
    slug: "drawer-tray-shelf",
    title: "DrawerTrayShelf",
    subtitle: "引き出しツール棚",
    group: "overlays",
    signature: true,
    description:
      "引き出しツール棚です。閉時は 42px のヘアライン・バーで、押すと仕切り付きの工具棚がすーっと降りてぴたっと収まります。",
    components: ["DrawerTrayShelf"],
    keywords: ["drawer", "tray", "shelf", "tools", "引き出し", "棚", "工具", "格納", "開閉"],
    examples: [
      {
        id: "basic",
        title: "バーから工具棚を開閉する",
        description:
          "既定の 3 ツール（定規 / ペン / はさみ）を表示します。バーを押すと開閉し、Escape でも閉じてバーへフォーカスが戻ります。",
        code: `function DrawerTrayShelfDemo() {
  const [open, setOpen] = useState(false);
  const [tool, setTool] = useState("ruler");

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <DrawerTrayShelf onOpenChange={setOpen} onToolChange={setTool} />
      <span>open: {String(open)} / tool: {tool}</span>
    </DemoCol>
  );
}`,
        render: () => <DrawerTrayShelfDemo />,
      },
      {
        id: "controlled",
        title: "制御 open / toolId とカスタム工具",
        description: "tools を差し替え、open と toolId を親で制御しています。",
        code: `const TOOLS = [
  { id: "cutter", label: "カッター" },
  { id: "brush", label: "刷毛" },
  { id: "clamp", label: "クランプ" },
];

function DrawerTrayShelfControlledDemo() {
  const [open, setOpen] = useState(true);
  const [tool, setTool] = useState("brush");

  return (
    <DrawerTrayShelf
      tools={TOOLS}
      open={open}
      onOpenChange={setOpen}
      toolId={tool}
      onToolChange={setTool}
    />
  );
}`,
        render: () => <DrawerTrayShelfControlledDemo />,
      },
    ],
    props: [
      {
        name: "tools",
        type: "readonly DrawerTrayShelfTool[]",
        description:
          "棚に並べるツール配列。各項目は id / label と任意の icon を持ちます。省略時は 3 つの既定ツールを表示します。",
      },
      {
        name: "open",
        type: "boolean",
        description: "制御用の開閉状態。",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        defaultValue: "false",
        description: "未制御時の初期開閉状態。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "開閉が切り替わるときに次の状態を通知します。",
      },
      {
        name: "toolId",
        type: "string",
        description: "制御用の選択ツール id。",
      },
      {
        name: "defaultToolId",
        type: "string",
        description: "未制御時の初期ツール id。省略時は先頭ツールです。",
      },
      {
        name: "onToolChange",
        type: "(id: string) => void",
        description: "棚のツールを選ぶと id を通知します。",
      },
      {
        name: "title",
        type: "string",
        defaultValue: 'i18n 既定 "工具棚"',
        description: "バー左のタイトル。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "バーはネイティブ button で、aria-expanded と aria-controls を棚パネルに紐付けています。",
      '閉じている間、棚パネルは aria-hidden="true"、CSS の visibility: hidden、ツールボタンの tabIndex=-1 により読み上げ・フォーカス対象から外れます。',
      "開いている間だけ Escape で閉じ、閉じたあとバーへフォーカスを戻します。",
      "棚の各スロットはネイティブ button で aria-pressed に選択状態を持ちます。",
      "開閉は 260ms の すーっ と 220ms の ぴたっ、閉じは 110ms の ぱつっ です。prefers-reduced-motion で無効になります。",
    ],
    notes: [
      "棚は grid-template-rows の 0fr / 1fr 遷移と translateY(-8px → 0) で開閉します。",
      "開いている間はバーの下側角丸が解除され、棚とひと続きの枠に見えます。",
      "バーの右側には選択中ツールのアイコンとラベルが表示されます。",
    ],
    related: ["bottom-sheet", "grain-dock", "accordion"],
  },
  {
    slug: "corner-coord-hud",
    title: "CornerCoordHud",
    subtitle: "コーナー座標インジケータ",
    group: "layout",
    signature: true,
    description:
      "コーナー座標パッドです。4 本の硬いコーナーブラケットがポインタを追い、近くのアンカーへ吸着します。",
    components: ["CornerCoordHud"],
    keywords: ["coordinate", "hud", "pad", "snap", "座標", "コーナー", "吸着", "インジケータ"],
    examples: [
      {
        id: "basic",
        title: "ポインタ追従と 4 アンカー吸着",
        description:
          "既定の A〜D アンカーに 16px 以内で近づくと吸着します。矢印キーでも 0.08 ずつ移動でき、X, Y の値が更新されます。",
        code: `function CornerCoordHudDemo() {
  const [position, setPosition] = useState({ x: 0.5, y: 0.5, snap: null });

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <CornerCoordHud onPositionChange={setPosition} />
      <span>snap: {position.snap ?? "none"}</span>
    </DemoCol>
  );
}`,
        render: () => <CornerCoordHudDemo />,
      },
      {
        id: "controlled",
        title: "制御 position とカスタムアンカー",
        description:
          "anchors で 2 点だけ置き、snapDistance=24、xMax=480 / yMax=280 に変更した制御例です。",
        code: `const ANCHORS = [
  { id: "L", x: 0.2, y: 0.5 },
  { id: "R", x: 0.8, y: 0.5 },
];

function CornerCoordHudControlledDemo() {
  const [position, setPosition] = useState({ x: 0.5, y: 0.5, snap: null });

  return (
    <CornerCoordHud
      anchors={ANCHORS}
      position={position}
      onPositionChange={setPosition}
      snapDistance={24}
      xMax={480}
      yMax={280}
    />
  );
}`,
        render: () => <CornerCoordHudControlledDemo />,
      },
    ],
    props: [
      {
        name: "anchors",
        type: "readonly CornerCoordAnchor[]",
        description: "吸着先アンカー（id / x / y）。省略時は A〜D の 4 点を使います。",
      },
      {
        name: "position",
        type: "{ x: number; y: number; snap: string | null }",
        description: "制御用の座標と吸着中アンカー id。",
      },
      {
        name: "defaultPosition",
        type: "{ x: number; y: number; snap: string | null }",
        defaultValue: "{ x: 0.5, y: 0.5, snap: null }",
        description: "未制御時の初期座標。",
      },
      {
        name: "onPositionChange",
        type: "(position: CornerCoordHudPosition) => void",
        description: "ポインタ操作または矢印キーで座標が変わるときに通知します。",
      },
      {
        name: "snapDistance",
        type: "number",
        defaultValue: "16",
        description: "アンカーへ吸着する距離の閾値（px）。",
      },
      {
        name: "step",
        type: "number",
        defaultValue: "0.08",
        description: "矢印キー 1 回の移動量。",
      },
      {
        name: "xMax / yMax",
        type: "number",
        defaultValue: "240 / 140",
        description: "X / Y の 3 桁読み出しに対応する満量。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "座標パッド。ドラッグまたは矢印キーで移動"',
        description: "パッドボタンのアクセシブル名。",
      },
      {
        name: "readoutAriaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "座標"',
        description: "座標 <output> の aria-label。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "パッドはネイティブ button で、矢印キーで 0.08 ずつ移動し、ポインタ押下時にフォーカスを移します。",
      "吸着状態は「吸着 A」/「追従」として視覚表示し、aria-label 付きの <output> が X, Y を 3 桁ゼロ埋めで読み上げます。",
      "アンカー、グリッド、コーナーブラケットはすべて aria-hidden の装飾です。",
      "吸着時はリテール枠の色がアクセント UI に切り替わり、120ms の detent 遷移でアンカーへ収まります。",
    ],
    notes: [
      "ポインタ位置はパッド幅 / 高さの 18px（最大 35%）内側にクランプされます。",
      "アンカーの距離は実測 px で計算し、snapDistance 以下の最近傍へ吸着します。",
      "rect の幅 / 高さが 0 の環境では吸着判定を行わず、相対座標のみ更新します。",
    ],
    related: ["minimap-viewport", "camera-stage", "grain-dock"],
  },
  {
    slug: "step-ladder-rail",
    title: "StepLadderRail",
    subtitle: "階段ステップナビ",
    group: "navigation",
    signature: true,
    description:
      "縦型工程レールです。1px の背骨に沿って実寸のアクセント角が滑り、右側の詳細パネルが選択中の工程を表示します。",
    components: ["StepLadderRail"],
    keywords: ["steps", "stepper", "rail", "process", "工程", "ステップ", "階段", "ナビ"],
    examples: [
      {
        id: "basic",
        title: "4 工程を切り替える",
        description:
          "既定の 要件 / 設計 / 試作 / 検査 を表示し、初期状態は 02 設計 です。クリックで工程が切り替わります。",
        code: `function StepLadderRailDemo() {
  const [active, setActive] = useState("design");

  return (
    <DemoCol style={{ maxWidth: 360 }}>
      <StepLadderRail onActiveChange={setActive} />
      <span>active: {active}</span>
    </DemoCol>
  );
}`,
        render: () => <StepLadderRailDemo />,
      },
      {
        id: "controlled",
        title: "制御 activeId とカスタム工程",
        description: "steps で 3 工程に差し替え、formatOwner で担当表記を変えた制御例です。",
        code: `const STEPS = [
  { id: "plan", code: "01", title: "計画", detail: "目的と範囲を決める。", owner: "企画" },
  { id: "make", code: "02", title: "制作", detail: "部材を切り出して組み上げる。", owner: "工房" },
  { id: "ship", code: "03", title: "出荷", detail: "検品して箱に詰める。", owner: "物流" },
];

function StepLadderRailCustomDemo() {
  const [active, setActive] = useState("make");

  return (
    <StepLadderRail
      steps={STEPS}
      activeId={active}
      onActiveChange={setActive}
      formatOwner={(owner) => owner + "担当"}
    />
  );
}`,
        render: () => <StepLadderRailCustomDemo />,
      },
    ],
    props: [
      {
        name: "steps",
        type: "readonly StepLadderRailStep[]",
        description:
          "工程配列。各項目は id / code / title / detail / owner を持ちます。省略時は既定の 4 工程を表示します。",
      },
      {
        name: "activeId",
        type: "string",
        description: "制御用の選択工程 id。",
      },
      {
        name: "defaultActiveId",
        type: "string",
        defaultValue: "既定工程では design",
        description: "未制御時の初期工程 id。",
      },
      {
        name: "onActiveChange",
        type: "(id: string) => void",
        description: "工程を選ぶと id を通知します。",
      },
      {
        name: "formatOwner",
        type: "(owner: string) => string",
        defaultValue: 'i18n 既定 "担当 {owner}"',
        description: "担当表記の整形関数。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "工程"',
        description: "工程レールのアクセシブル名。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      '工程レールは aria-label 付きの region、各工程はネイティブ button で aria-current="step" を選択中の 1 件だけに付けます。',
      '詳細パネルは aria-live="polite" で工程の切替を読み上げます。',
      "右上の進捗セルは aria-hidden の装飾で、選択中のセルだけアクセント色になります。",
      "マーカーは 220ms の すーっ で次の段へ移動し、prefers-reduced-motion では即時になります。",
    ],
    notes: [
      "各段は高さ 38px + gap 4px のピッチで並び、マーカーは 42px ずつ移動します。",
      "activeId が見つからない場合は先頭工程をフォールバックとして表示します。",
      "steps が空のときは詳細パネルの値が空になります。",
    ],
    related: ["grain-dock", "steps", "tabs"],
  },
];
