import { useState } from "react";

import {
  IndexPullCard,
  RedactedBlockReveal,
  ShutterRevealCard,
  SpecimenFoldCard,
  SplitLensCard,
  TileShuffleGrid,
} from "../../../src/components/specimen-cards-reveal.tsx";
import type {
  RedactedBlockRevealPart,
  TileShuffleGridTile,
} from "../../../src/components/specimen-cards-reveal.tsx";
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

const MONO_LABEL_STYLE = {
  fontFamily: "var(--i484-font-mono)",
  fontSize: "0.625rem",
  fontWeight: 700,
  letterSpacing: "var(--i484-tracking-wide)",
  color: "var(--i484-muted)",
  textTransform: "uppercase",
} as const;

/* ============================================================================
 * ShutterRevealCard demos
 * ============================================================================ */

function ShutterRevealCardDemo() {
  const [open, setOpen] = useState(false);

  return (
    <DemoCol style={{ maxWidth: 380 }}>
      <ShutterRevealCard
        code="I484-7K2Q-31"
        foot="開封済み / UNSEALED"
        meta="SEALED RECORD · NO.31"
        onOpenChange={setOpen}
        open={open}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        open: {String(open)}（左右の扉がすーっと開閉します）
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        左右対称の硬質ドアが 260ms
        のすーっで開き、中央の内容がこりっと現れます。もう一度押すと閉じます。
      </p>
    </DemoCol>
  );
}

function ShutterRevealCardCustomDemo() {
  const [open, setOpen] = useState(true);

  return (
    <DemoCol style={{ maxWidth: 380 }}>
      <ShutterRevealCard
        doorLabels={["L / 42", "R / 42"]}
        foot="CUSTOM CONTENT"
        meta="ARCHIVE SEAL · 42"
        onOpenChange={setOpen}
        open={open}
      >
        <span
          style={{
            fontFamily: "var(--i484-font-heading)",
            fontSize: "var(--i484-text-xl)",
            fontWeight: 700,
          }}
        >
          標本シート 042
        </span>
        <span style={{ fontSize: "var(--i484-text-xs)", color: "var(--i484-muted)" }}>
          children で中央の内容を差し替えられます。
        </span>
      </ShutterRevealCard>
      <span aria-live="polite" style={READOUT_STYLE}>
        open: {String(open)}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * IndexPullCard demos
 * ============================================================================ */

const INDEX_SPECS = [
  { label: "分類", value: "甲殻類 / CRUSTACEA" },
  { label: "棚", value: "B-04 · 第4書架" },
  { label: "状態", value: "保存 / STORED" },
] as const;

function IndexPullCardDemo() {
  const [open, setOpen] = useState(false);

  return (
    <DemoCol style={{ maxWidth: 360 }}>
      <IndexPullCard
        code="INDEX · 34"
        onOpenChange={setOpen}
        open={open}
        specs={INDEX_SPECS}
        title="標本索引カード"
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        open: {String(open)}（グリップをクリックまたは上へドラッグ）
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        スリーブからカードを引き抜くか、上へドラッグして開閉します。上下 4px
        以上の移動でドラッグとして扱い、36px（既定の半分）を超える引き抜きで開きます。
      </p>
    </DemoCol>
  );
}

function IndexPullCardDefaultOpenDemo() {
  return (
    <DemoCol style={{ maxWidth: 360 }}>
      <IndexPullCard
        code="INDEX · 35"
        defaultOpen
        sleeveLabel="SLEEVE · 35"
        specs={[
          { label: "区分", value: "MINERAL" },
          { label: "棚", value: "A-11 · 第2書架" },
          { label: "状態", value: "閲覧中 / OPEN" },
        ]}
        title="初期状態で開いた索引カード"
      />
      <span style={READOUT_STYLE}>defaultOpen で初期状態を開いて始めます。</span>
    </DemoCol>
  );
}

/* ============================================================================
 * TileShuffleGrid demos
 * ============================================================================ */

const SHUFFLE_TILES: readonly TileShuffleGridTile[] = [
  { id: "01", tone: "accent", hint: "MATTE" },
  { id: "02", tone: "surface", hint: "HAIRLINE" },
  { id: "03", tone: "ink", hint: "SOLID" },
  { id: "04", tone: "mute", hint: "GRAIN" },
];

function TileShuffleGridDemo() {
  const [order, setOrder] = useState(["01", "02", "03", "04"]);

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <TileShuffleGrid defaultOrder={order} onOrderChange={setOrder} tiles={SHUFFLE_TILES} />
      <span aria-live="polite" style={READOUT_STYLE}>
        order: {order.join(" · ")}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        タイルを押すと右隣（末端は先頭）と入れ替わり、並べ替えボタンで全体を反転します。移動は 260ms
        のすーっ、着地はぴたっと止まります。
      </p>
    </DemoCol>
  );
}

function TileShuffleGridControlledDemo() {
  const [order, setOrder] = useState(["03", "01", "04", "02"]);

  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <TileShuffleGrid
        onOrderChange={setOrder}
        order={order}
        tileLabel="TILE"
        tiles={SHUFFLE_TILES}
      />
      <DemoRow>
        <span aria-live="polite" style={READOUT_STYLE}>
          controlled order: {order.join(" · ")}
        </span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * SpecimenFoldCard demos
 * ============================================================================ */

function SpecimenFoldCardDemo() {
  const [open, setOpen] = useState(false);

  return (
    <DemoCol style={{ maxWidth: 380 }}>
      <SpecimenFoldCard
        folderCode="No.036"
        index="36"
        kicker="SPECIMEN · FOLD CARD"
        onOpenChange={setOpen}
        open={open}
        specs={[
          { label: "素材", value: "硬質ゼラチン" },
          { label: "硬度", value: "4.2" },
          { label: "光沢", value: "0% / MATTE" },
          { label: "収蔵", value: "第4棚 B-04" },
        ]}
        title="2 つ折り標本カード"
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        open: {String(open)}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        見出しバーを押すと、0fr → 1fr
        のグリッド遷移ですーっと仕様シートが展開し、右のキャレットが回転します。
      </p>
    </DemoCol>
  );
}

function SpecimenFoldCardDefaultOpenDemo() {
  return (
    <DemoCol style={{ maxWidth: 380 }}>
      <SpecimenFoldCard
        defaultOpen
        folderCode="No.042"
        index="42"
        kicker="ARCHIVE · SPEC SHEET"
        sheetKicker="仕様シート / 展開"
        specs={[
          { label: "採取地", value: "第4標本棚" },
          { label: "分類", value: "MINERAL" },
          { label: "硬度", value: "6.8" },
          { label: "状態", value: "保存" },
        ]}
        title="初期状態で展開した標本カード"
      />
      <span style={READOUT_STYLE}>defaultOpen で展開状態から始めます。</span>
    </DemoCol>
  );
}

/* ============================================================================
 * SplitLensCard demos
 * ============================================================================ */

function LensWireframeContent() {
  return (
    <>
      <div
        style={{
          display: "grid",
          flex: 1,
          gridTemplateColumns: "64px minmax(0, 1fr)",
          gridTemplateRows: "30px minmax(0, 1fr)",
          gap: 6,
          minHeight: 0,
        }}
      >
        <div
          style={{
            gridRow: "1 / 3",
            padding: "4px 5px",
            fontFamily: "var(--i484-font-mono)",
            fontSize: "0.5rem",
            fontWeight: 700,
            color: "var(--i484-muted)",
            background: "var(--i484-subtle)",
            border: "1px solid var(--i484-hairline-strong)",
            borderRadius: "var(--i484-radius-sm)",
          }}
        >
          MEDIA 4:3
        </div>
        <div
          style={{
            padding: "4px 5px",
            fontFamily: "var(--i484-font-mono)",
            fontSize: "0.5rem",
            fontWeight: 700,
            color: "var(--i484-muted)",
            border: "1px dashed var(--i484-hairline-strong)",
            borderRadius: "var(--i484-radius-sm)",
          }}
        >
          TITLE
        </div>
        <div
          style={{
            padding: "4px 5px",
            fontFamily: "var(--i484-font-mono)",
            fontSize: "0.5rem",
            fontWeight: 700,
            color: "var(--i484-muted)",
            border: "1px dashed var(--i484-hairline-strong)",
            borderRadius: "var(--i484-radius-sm)",
          }}
        >
          BODY
        </div>
      </div>
      <div
        style={{ display: "flex", justifyContent: "space-between", gap: 8, ...MONO_LABEL_STYLE }}
      >
        <span>LAYER 01 / WIREFRAME</span>
        <span>320 × 118</span>
      </div>
    </>
  );
}

function LensSpecContent() {
  return (
    <>
      <dl
        style={{
          display: "grid",
          flex: 1,
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          columnGap: 14,
          margin: 0,
          fontSize: "0.625rem",
        }}
      >
        {[
          ["SIZE", "320 × 118"],
          ["HAIRLINE", "1px"],
          ["RADIUS", "6 / 8px"],
          ["MOTION", "すーっ 260ms"],
        ].map(([key, value]) => (
          <div
            key={key}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 8,
              padding: "7px 0",
              borderBottom: "1px solid var(--i484-hairline)",
            }}
          >
            <dt style={{ color: "var(--i484-muted)", fontFamily: "var(--i484-font-mono)" }}>
              {key}
            </dt>
            <dd style={{ margin: 0, fontFamily: "var(--i484-font-mono)", fontWeight: 700 }}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div
        style={{ display: "flex", justifyContent: "space-between", gap: 8, ...MONO_LABEL_STYLE }}
      >
        <span>LAYER 02 / SPEC</span>
        <span>HARD NATA v2</span>
      </div>
    </>
  );
}

function LensFinalContent() {
  return (
    <>
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          gap: 2,
          justifyContent: "center",
          padding: "8px 12px",
          color: "var(--i484-accent-ink)",
          background: "var(--i484-accent)",
          border: "1px solid var(--i484-grain-outline)",
          borderRadius: "var(--i484-radius-sm)",
        }}
      >
        <span style={{ ...MONO_LABEL_STYLE, color: "inherit", opacity: 0.8 }}>FINAL</span>
        <strong
          style={{
            fontFamily: "var(--i484-font-heading)",
            fontSize: "var(--i484-text-lg)",
            lineHeight: 1.25,
          }}
        >
          完成見本
        </strong>
        <span style={{ fontSize: "0.5rem", fontFamily: "var(--i484-font-mono)", opacity: 0.82 }}>
          MATTE / 1px HAIRLINE
        </span>
      </div>
      <div
        style={{ display: "flex", justifyContent: "space-between", gap: 8, ...MONO_LABEL_STYLE }}
      >
        <span>LAYER 03 / FINAL</span>
        <span>READY</span>
      </div>
    </>
  );
}

function SplitLensCardDemo() {
  const [index, setIndex] = useState(0);
  const layers = [
    { id: "wireframe", label: "WIREFRAME", content: <LensWireframeContent /> },
    { id: "spec", label: "SPEC", content: <LensSpecContent /> },
    { id: "final", label: "FINAL", content: <LensFinalContent /> },
  ];

  return (
    <DemoCol style={{ maxWidth: 380 }}>
      <SplitLensCard
        activeIndex={index}
        ariaLabel="表示レイヤー"
        layers={layers}
        onIndexChange={setIndex}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        active layer: {index + 1}（ArrowLeft / ArrowRight / Home / End でも切替）
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        切り替えると 1px の縦バーが右へ走り、レイヤーが clip-path
        ですーっとワイプ表示されます。タブは矢印キーで移動できます。
      </p>
    </DemoCol>
  );
}

function SplitLensCardCustomDemo() {
  const [index, setIndex] = useState(1);
  const layers = [
    {
      id: "summary",
      label: "SUMMARY",
      content: (
        <p style={{ margin: 0, fontSize: "var(--i484-text-sm)" }}>
          高さを 96px にした 2 レイヤーの例です。
        </p>
      ),
    },
    {
      id: "detail",
      label: "DETAIL",
      content: (
        <p style={{ margin: 0, fontSize: "var(--i484-text-sm)" }}>
          height プロップでパネルの高さを変更できます。
        </p>
      ),
    },
  ];

  return (
    <DemoCol style={{ maxWidth: 380 }}>
      <SplitLensCard defaultIndex={1} height={96} layers={layers} onIndexChange={setIndex} />
      <span style={READOUT_STYLE}>active layer: {index}</span>
    </DemoCol>
  );
}

/* ============================================================================
 * RedactedBlockReveal demos
 * ============================================================================ */

const REDACT_PARTS: readonly RedactedBlockRevealPart[] = [
  "本標本は",
  { id: "kind", text: "甲殻類" },
  "に属し、",
  { id: "hardness", text: "硬度 4.2" },
  "を持ち、保管時は",
  { id: "light", text: "遮光" },
  "と",
  { id: "humidity", text: "湿度 45% 以下" },
  "を守ること。直射日光を避け、乾燥した棚で収蔵する。",
];

function RedactedBlockRevealDemo() {
  const [revealed, setRevealed] = useState<string[]>([]);

  return (
    <DemoCol style={{ maxWidth: 440 }}>
      <RedactedBlockReveal
        hint="各バーをクリックでも解除 / ぱつっ → ころっ"
        kicker="EXCERPT · 40"
        onRevealedChange={setRevealed}
        parts={REDACT_PARTS}
        revealed={revealed}
        title="標本取扱説明書 抜粋"
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        revealed: {revealed.length > 0 ? revealed.join(", ") : "なし"}
      </span>
      <p className="docs-demoNote" style={HINT_STYLE}>
        各バーは 140ms のぱつっで左へ縮んで解除され、一括解除時は 30ms
        のころっで順に外れます。もう一度押すとバーが戻ります。
      </p>
    </DemoCol>
  );
}

function RedactedBlockRevealDefaultDemo() {
  return (
    <DemoCol style={{ maxWidth: 440 }}>
      <RedactedBlockReveal
        defaultRevealed={["kind", "light"]}
        kicker="LABEL · SPECIMEN"
        parts={[
          "試料は",
          { id: "kind", text: "鉱物" },
          "で、保管条件は",
          { id: "light", text: "遮光" },
          "と",
          { id: "temp", text: "室温 20°C" },
          "です。",
        ]}
        title="初期状態で一部を解除した例"
      />
      <span style={READOUT_STYLE}>defaultRevealed で初期解除状態を指定できます。</span>
    </DemoCol>
  );
}

export const specimenCardsRevealPages: CatalogPage[] = [
  {
    slug: "shutter-reveal-card",
    title: "ShutterRevealCard",
    subtitle: "両開き硬質シャッターカード",
    group: "cards",
    signature: true,
    description:
      "両開きシャッターカードです。左右対称の硬質ドアがすーっと開いて中央の内容を現し、閉じるときは逆方向に戻ります。制御・未制御の open と中央内容の差し替えに対応します。",
    components: ["ShutterRevealCard"],
    keywords: [
      "shutter",
      "reveal",
      "card",
      "シャッター",
      "開閉",
      "カード",
      "開示",
      "個体コード",
      "ドア",
    ],
    examples: [
      {
        id: "controlled",
        title: "制御状態で開閉する",
        description:
          "open / onOpenChange で状態を制御し、読み出しを横に表示しています。中央の個体コードは code プロップで指定します。",
        code: `function ShutterRevealCardDemo() {
  const [open, setOpen] = useState(false);

  return (
    <DemoCol style={{ maxWidth: 380 }}>
      <ShutterRevealCard
        meta="SEALED RECORD · NO.31"
        code="I484-7K2Q-31"
        foot="開封済み / UNSEALED"
        open={open}
        onOpenChange={setOpen}
      />
      <span>open: {String(open)}</span>
    </DemoCol>
  );
}`,
        render: () => <ShutterRevealCardDemo />,
      },
      {
        id: "custom-content",
        title: "children で中央内容を差し替える",
        description:
          "doorLabels で扉の刻印を変え、children に任意の ReactNode を渡した例です。defaultOpen で初期状態を開けています。",
        code: `<ShutterRevealCard
  meta="ARCHIVE SEAL · 42"
  foot="CUSTOM CONTENT"
  doorLabels={["L / 42", "R / 42"]}
  defaultOpen
>
  <span>標本シート 042</span>
  <span>children で中央の内容を差し替えられます。</span>
</ShutterRevealCard>`,
        render: () => <ShutterRevealCardCustomDemo />,
      },
    ],
    props: [
      {
        name: "open",
        type: "boolean",
        description: "制御用の開閉状態。省略時は defaultOpen から始まる未制御です。",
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
        description: "クリックで開閉が切り替わるときに次の状態を通知します。",
      },
      {
        name: "meta",
        type: "ReactNode",
        description: "中央上部の封緘メタテキスト。",
      },
      {
        name: "code",
        type: "ReactNode",
        description: "中央の主内容（個体コードなど）。children を渡す場合は不要です。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "中央の内容全体を差し替えます。code より優先されます。",
      },
      {
        name: "foot",
        type: "ReactNode",
        description: "中央下部のステータス行。先頭に小さな粒ドットが付きます。",
      },
      {
        name: "doorLabels",
        type: "readonly [ReactNode, ReactNode]",
        defaultValue: 'i18n 既定 ["左", "右"]',
        description: "左右の扉の下部に刻印するラベル。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "ボタンのアクセシブル名を固定します。省略時は開閉状態に応じて切り替わります。",
      },
      {
        name: "openAriaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "シャッターを開いて内容を表示"',
        description: "閉じているときの aria-label。",
      },
      {
        name: "closeAriaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "シャッターを閉じる"',
        description: "開いているときの aria-label。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "カード全体がネイティブの button で、aria-expanded に開閉状態を反映します。",
      "aria-label は開閉状態に応じて「開く」/「閉じる」に切り替わり、扉の装飾は aria-hidden です。",
      "閉じている間は中央の内容を aria-hidden=true にし、開いたときだけ読み上げ対象にします。",
      "フォーカスリングは 2px のアクセントアウトライン。押下時は 1px 沈みます。",
      "扉のスライド（すーっ）と内容のこりっ出現は prefers-reduced-motion で無効になります。",
    ],
    notes: [
      "左右の扉は 50% 幅で、開くとそれぞれ -101% / +101% 移動して枠外へ収まります。",
      "中央内容は position: absolute で重なっており、閉じている間は扉の z-index 2 が覆います。",
      "ドアの溝・リベット・ロックアイコンはすべて装飾で aria-hidden です。",
    ],
    related: ["index-pull-card", "specimen-fold-card", "peel-reveal-card"],
  },
  {
    slug: "index-pull-card",
    title: "IndexPullCard",
    subtitle: "引き抜き索引カード",
    group: "cards",
    signature: true,
    description:
      "索引カードです。1px のスリーブに収まったカードを、グリップのクリックまたは上方向のドラッグで引き抜いて仕様を開きます。",
    components: ["IndexPullCard"],
    keywords: [
      "index",
      "pull",
      "card",
      "sleeve",
      "索引",
      "引き抜き",
      "スリーブ",
      "ドラッグ",
      "カード",
    ],
    examples: [
      {
        id: "controlled",
        title: "クリック / ドラッグで引き抜く",
        description:
          "open / onOpenChange で制御しています。グリップをクリックしても、上へ 36px 以上ドラッグしても開きます。",
        code: `function IndexPullCardDemo() {
  const [open, setOpen] = useState(false);

  return (
    <DemoCol style={{ maxWidth: 360 }}>
      <IndexPullCard
        code="INDEX · 34"
        title="標本索引カード"
        specs={[
          { label: "分類", value: "甲殻類 / CRUSTACEA" },
          { label: "棚", value: "B-04 · 第4書架" },
          { label: "状態", value: "保存 / STORED" },
        ]}
        open={open}
        onOpenChange={setOpen}
      />
      <span>open: {String(open)}</span>
    </DemoCol>
  );
}`,
        render: () => <IndexPullCardDemo />,
      },
      {
        id: "default-open",
        title: "初期状態で開いておく",
        description:
          "defaultOpen とカスタム sleeveLabel を指定した例です。仕様は dl として描画されます。",
        code: `<IndexPullCard
  code="INDEX · 35"
  title="初期状態で開いた索引カード"
  sleeveLabel="SLEEVE · 35"
  defaultOpen
  specs={[
    { label: "区分", value: "MINERAL" },
    { label: "棚", value: "A-11 · 第2書架" },
    { label: "状態", value: "閲覧中 / OPEN" },
  ]}
/>`,
        render: () => <IndexPullCardDefaultOpenDemo />,
      },
    ],
    props: [
      {
        name: "title",
        type: "string",
        description: "必須。カード見出しのタイトル。",
      },
      {
        name: "specs",
        type: "readonly IndexPullCardSpec[]",
        defaultValue: "[]",
        description: "仕様行の配列。各項目は label と value を持ちます。",
      },
      {
        name: "code",
        type: "string",
        description: "見出し上部の小さなコード表記。",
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
        description: "引き抜き / 押し戻しで開閉が変わるときに次の状態を通知します。",
      },
      {
        name: "travel",
        type: "number",
        defaultValue: "72",
        description: "グリップの最大引出行程（px）。ステージ高さもこれに追従します。",
      },
      {
        name: "threshold",
        type: "number",
        defaultValue: "travel / 2",
        description: "ドラッグを離したときに開くと判定する引き抜き量（px）。",
      },
      {
        name: "gripLabel",
        type: "string",
        defaultValue: 'i18n 既定 "引き抜く"',
        description: "閉じているときのグリップ表示文字。",
      },
      {
        name: "gripOpenLabel",
        type: "string",
        defaultValue: 'i18n 既定 "戻す"',
        description: "開いているときのグリップ表示文字。",
      },
      {
        name: "pullAriaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "索引カードを引き抜く"',
        description: "閉じているときのグリップの aria-label。",
      },
      {
        name: "pushAriaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "索引カードをスリーブに戻す"',
        description: "開いているときのグリップの aria-label。",
      },
      {
        name: "sleeveLabel",
        type: "string",
        defaultValue: 'i18n 既定 "スリーブ"',
        description: "スリーブ下部の小さなラベル。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "グリップはネイティブ button で、aria-expanded に開閉状態、aria-controls に仕様リストの id を持ちます。",
      "Enter / Space のクリックで開閉できます。ドラッグ後 350ms は直後の click を抑制します。",
      "開いている間だけ仕様リストを読み上げ対象にし、閉じている間は aria-hidden=true にします。",
      "グリップは touch-action: none、user-select: none、-webkit-touch-callout: none、tap flash 無効化で、ドラッグ中のスクロールや文字選択を防ぎます。",
      "カードのスライドは 260ms のすーっ。prefers-reduced-motion ではスナップの遷移が無効になります。",
    ],
    notes: [
      "ポインタードラッグは pointer capture を使い、上下 4px 以上の移動でドラッグと判定します。",
      "threshold を超えた引き抜き（上方向）で開、それ以外は閉じます。travel は 1px 以上にクランプされます。",
      "スリーブは z-index 2 でカードの下部を覆い、引き抜く前は仕様の下側が隠れます。",
    ],
    related: ["shutter-reveal-card", "specimen-fold-card", "card"],
  },
  {
    slug: "tile-shuffle-grid",
    title: "TileShuffleGrid",
    subtitle: "2×2 格子タイル切替",
    group: "cards",
    signature: true,
    description:
      "2×2 のタイルグリッドです。4 枚のマットなタイルを隣同士で入れ替えたり、全体を反転して並べ替えたりできます。移動は 260ms のすーっ、着地はぴたっと止まります。",
    components: ["TileShuffleGrid"],
    keywords: [
      "tile",
      "grid",
      "shuffle",
      "swap",
      "タイル",
      "格子",
      "並べ替え",
      "入れ替え",
      "グリッド",
    ],
    examples: [
      {
        id: "uncontrolled",
        title: "タイルの隣り合う入れ替えと全体反転",
        description:
          "未制御の例です。タイルを押すとそのタイルと右隣（末端は先頭）が入れ替わり、並べ替えボタンで順序が反転します。",
        code: `const TILES = [
  { id: "01", tone: "accent", hint: "MATTE" },
  { id: "02", tone: "surface", hint: "HAIRLINE" },
  { id: "03", tone: "ink", hint: "SOLID" },
  { id: "04", tone: "mute", hint: "GRAIN" },
];

function TileShuffleGridDemo() {
  const [order, setOrder] = useState(["01", "02", "03", "04"]);

  return (
    <TileShuffleGrid
      tiles={TILES}
      defaultOrder={order}
      onOrderChange={setOrder}
    />
  );
}`,
        render: () => <TileShuffleGridDemo />,
      },
      {
        id: "controlled",
        title: "制御された order",
        description:
          "order プロップで初期順序を指定し、onOrderChange で親の状態を更新する制御例です。",
        code: `function TileShuffleGridControlledDemo() {
  const [order, setOrder] = useState(["03", "01", "04", "02"]);

  return (
    <TileShuffleGrid
      tiles={TILES}
      order={order}
      onOrderChange={setOrder}
      tileLabel="TILE"
    />
  );
}`,
        render: () => <TileShuffleGridControlledDemo />,
      },
    ],
    props: [
      {
        name: "tiles",
        type: "readonly TileShuffleGridTile[]",
        description:
          "必須。最大 4 枚のタイル配列。各タイルは id、任意の label / hint / tone を持ちます。",
      },
      {
        name: "order",
        type: "readonly string[]",
        description: "制御用の並び順（タイル id の配列）。",
      },
      {
        name: "defaultOrder",
        type: "readonly string[]",
        description: "未制御時の初期並び順（タイル id の配列）。",
      },
      {
        name: "onOrderChange",
        type: "(order: string[]) => void",
        description: "タイルの入れ替えや全体反転後に、新しい id 順序を通知します。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "タイル配置"',
        description: "グループのアクセシブル名。",
      },
      {
        name: "tileLabel",
        type: "string",
        defaultValue: 'i18n 既定 "粒"',
        description: "各タイル上部の小さなラベル。",
      },
      {
        name: "shuffleLabel",
        type: "string",
        defaultValue: 'i18n 既定 "並べ替え"',
        description: "全体反転ボタンのラベル。",
      },
      {
        name: "movesLabel",
        type: "string",
        defaultValue: 'i18n 既定 "操作"',
        description: "操作回数の見出しラベル。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "各タイルはネイティブ button で、aria-label に「タイル {表示ラベル} を隣と入れ替える」を持ちます。",
      "並び順の結果は aria-live=polite の <output> で読み上げ対象になり、操作回数も同じ行に表示します。",
      "タイルは同一の key を保ったまま transform でスロットを移動するため、フォーカスが入れ替えで失われません。",
      "タイルの色は accent / surface / ink / mute の 4 トーンで、色だけに意味を依存しません。",
      "移動のすーっと（260ms）と着地は prefers-reduced-motion で無効になります。",
    ],
    notes: [
      "tiles は先頭 4 枚まで使用します。order に重複や未知の id が含まれていても、既知の id を元の順で補完して正規化します。",
      "タイルを押すと現在のスロットの右隣（末端は先頭）と入れ替わり、全体反転すると順序が逆になります。",
      "order を渡すと制御、省略すると defaultOrder を初期値とした未制御になります。",
    ],
    related: ["shutter-reveal-card", "index-pull-card", "card-deck"],
  },
  {
    slug: "specimen-fold-card",
    title: "SpecimenFoldCard",
    subtitle: "2 つ折り標本仕様カード",
    group: "cards",
    signature: true,
    description:
      "2 つ折り標本カードです。コンパクトなサマリーバーを押すと、0fr → 1fr のグリッド遷移ですーっと仕様シートが展開し、Phosphor のキャレットが回転します。",
    components: ["SpecimenFoldCard"],
    keywords: ["fold", "card", "collapse", "spec", "展開", "折りたたみ", "仕様", "カード", "caret"],
    examples: [
      {
        id: "controlled",
        title: "サマリーバーから仕様を展開",
        description:
          "index / kicker / title / folderCode / specs を指定した基本形です。open / onOpenChange で開閉を制御しています。",
        code: `function SpecimenFoldCardDemo() {
  const [open, setOpen] = useState(false);

  return (
    <DemoCol style={{ maxWidth: 380 }}>
      <SpecimenFoldCard
        index="36"
        kicker="SPECIMEN · FOLD CARD"
        title="2 つ折り標本カード"
        folderCode="No.036"
        open={open}
        onOpenChange={setOpen}
        specs={[
          { label: "素材", value: "硬質ゼラチン" },
          { label: "硬度", value: "4.2" },
          { label: "光沢", value: "0% / MATTE" },
          { label: "収蔵", value: "第4棚 B-04" },
        ]}
      />
      <span>open: {String(open)}</span>
    </DemoCol>
  );
}`,
        render: () => <SpecimenFoldCardDemo />,
      },
      {
        id: "default-open",
        title: "初期状態で展開しておく",
        description:
          "defaultOpen と sheetKicker を指定した例です。仕様は dl として描画され、閉じている間は aria-hidden になります。",
        code: `<SpecimenFoldCard
  index="42"
  kicker="ARCHIVE · SPEC SHEET"
  title="初期状態で展開した標本カード"
  folderCode="No.042"
  sheetKicker="仕様シート / 展開"
  defaultOpen
  specs={[
    { label: "採取地", value: "第4標本棚" },
    { label: "分類", value: "MINERAL" },
    { label: "硬度", value: "6.8" },
    { label: "状態", value: "保存" },
  ]}
/>`,
        render: () => <SpecimenFoldCardDefaultOpenDemo />,
      },
    ],
    props: [
      {
        name: "title",
        type: "string",
        description: "必須。サマリーバーの主タイトル。",
      },
      {
        name: "index",
        type: "string",
        description: "左のインデックスセルに表示する番号。",
      },
      {
        name: "kicker",
        type: "string",
        description: "タイトル上の小さな見出し。",
      },
      {
        name: "specs",
        type: "readonly SpecimenFoldCardSpec[]",
        defaultValue: "[]",
        description: "仕様シートに表示する label / value の配列。",
      },
      {
        name: "folderCode",
        type: "string",
        description: "仕様シート右上のコード表記。",
      },
      {
        name: "sheetKicker",
        type: "string",
        defaultValue: 'i18n 既定 "仕様シート / 展開"',
        description: "仕様シート左上の見出し。",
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
        name: "badgeOpen",
        type: "string",
        defaultValue: 'i18n 既定 "展開"',
        description: "展開時のバッジ表示。",
      },
      {
        name: "badgeClosed",
        type: "string",
        defaultValue: 'i18n 既定 "折りたたみ"',
        description: "折りたたみ時のバッジ表示。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "サマリーボタンの aria-label を明示する場合に指定します。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "サマリーバーはネイティブ button で、aria-expanded と aria-controls を開閉パネルに紐付けます。",
      "折りたたみ中はパネルを aria-hidden=true にし、展開中だけ仕様を読み上げ対象にします。",
      "キャレットアイコンは aria-hidden の装飾で、Phosphor の CaretDown weight=bold を使用します。",
      "開閉は grid-template-rows の 0fr / 1fr 遷移で、prefers-reduced-motion では即時になります。",
    ],
    notes: [
      "開くときは 260ms のすーっ（glide）、閉じるときは 110ms のぱつっ（exit）で折りたたまれます。",
      "index / kicker / title / badge はサマリーバー内に並び、仕様シートは 2 カラムの dl で表示されます。",
      "specs が空配列のときは仕様シートのヘッダーのみが表示されます。",
    ],
    related: ["shutter-reveal-card", "index-pull-card", "collapse-grain"],
  },
  {
    slug: "split-lens-card",
    title: "SplitLensCard",
    subtitle: "層切替レンズカード",
    group: "cards",
    signature: true,
    description:
      "2 層以上のレイヤー切替カードです。タブでレイヤーを切り替えると、1px の縦バーがパネルを横切ってワイプし、レイヤーの中身がすーっと現れます。",
    components: ["SplitLensCard"],
    keywords: ["lens", "layer", "tabs", "wipe", "レイヤー", "切替", "タブ", "ワイプ", "カード"],
    examples: [
      {
        id: "controlled",
        title: "3 レイヤーをタブで切り替える",
        description:
          "activeIndex / onIndexChange で制御しています。タブは ArrowLeft / ArrowRight / Home / End キーで移動できます。",
        code: `function SplitLensCardDemo() {
  const [index, setIndex] = useState(0);
  const layers = [
    { id: "wireframe", label: "WIREFRAME", content: <Wireframe /> },
    { id: "spec", label: "SPEC", content: <Spec /> },
    { id: "final", label: "FINAL", content: <Final /> },
  ];

  return (
    <SplitLensCard
      layers={layers}
      activeIndex={index}
      onIndexChange={setIndex}
      ariaLabel="表示レイヤー"
    />
  );
}`,
        render: () => <SplitLensCardDemo />,
      },
      {
        id: "custom",
        title: "2 レイヤー・高さ 96px",
        description:
          "height プロップでパネルの高さを変更し、defaultIndex=1 で 2 番目のレイヤーから始めています。",
        code: `<SplitLensCard
  defaultIndex={1}
  height={96}
  layers={[
    { id: "summary", label: "SUMMARY", content: <p>要約</p> },
    { id: "detail", label: "DETAIL", content: <p>詳細</p> },
  ]}
/>`,
        render: () => <SplitLensCardCustomDemo />,
      },
    ],
    props: [
      {
        name: "layers",
        type: "readonly SplitLensCardLayer[]",
        description:
          "必須。各レイヤーは id、label、content（ReactNode）を持ちます。空の場合は何も描画しません。",
      },
      {
        name: "activeIndex",
        type: "number",
        description: "制御用の選択レイヤーインデックス。",
      },
      {
        name: "defaultIndex",
        type: "number",
        defaultValue: "0",
        description: "未制御時の初期レイヤーインデックス。",
      },
      {
        name: "onIndexChange",
        type: "(index: number) => void",
        description: "タブ選択でレイヤーが変わるときに新しいインデックスを通知します。",
      },
      {
        name: "height",
        type: "number | string",
        defaultValue: "124px",
        description: "パネルの高さ。数値は px として扱います。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "表示レイヤー"',
        description: "tablist のアクセシブル名。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "tablist / tab / tabpanel の WAI-ARIA パターンを実装し、各タブは aria-selected・aria-controls・tabIndex（選択タブのみ 0）を持ちます。",
      "ArrowLeft / ArrowRight で循環移動、Home / End で先頭 / 末尾へ移動し、フォーカスも移動先タブへ移ります。",
      "非表示レイヤーは aria-hidden=true と visibility: hidden で読み上げ・フォーカス対象から外れます。",
      "タブ内の番号（01, 02...）は aria-hidden で、タブ名はラベルのみです。",
      "ワイプバーと clip-path アニメーションは prefers-reduced-motion では無効になります。",
    ],
    notes: [
      "タブの列数は grid-auto-flow: column により layers の数に自動追従します。",
      "切り替えのたびに 1px の縦バー（lensBar）が左から右へ 260ms で走り、レイヤーが clip-path でワイプ表示されます。",
      "非アクティブのレイヤーも DOM に残りますが visibility: hidden のためフォーカスできません。",
    ],
    related: ["shutter-reveal-card", "tabs", "segmented-control"],
  },
  {
    slug: "redacted-block-reveal",
    title: "RedactedBlockReveal",
    subtitle: "黒塗り解除ブロック",
    group: "cards",
    signature: true,
    description:
      "黒塗り解除ブロックです。テキスト中の任意の語を固いインクの黒塗りバーで隠し、クリックで 1 語ずつ、または一括でバーを左へ引いて解除できます。",
    components: ["RedactedBlockReveal"],
    keywords: [
      "redacted",
      "reveal",
      "redaction",
      "黒塗り",
      "解除",
      "マスキング",
      "開示",
      "バー",
      "一括解除",
    ],
    examples: [
      {
        id: "controlled",
        title: "1 語ずつ解除・一括解除",
        description:
          "revealed / onRevealedChange で解除済み id を制御しています。各黒塗りバーを押すと個別に、一括解除ボタンでまとめてバーが引きます。",
        code: `const PARTS = [
  "本標本は",
  { id: "kind", text: "甲殻類" },
  "に属し、",
  { id: "hardness", text: "硬度 4.2" },
  "を持ち、保管時は",
  { id: "light", text: "遮光" },
  "と",
  { id: "humidity", text: "湿度 45% 以下" },
  "を守ること。",
];

function RedactedBlockRevealDemo() {
  const [revealed, setRevealed] = useState([]);

  return (
    <RedactedBlockReveal
      parts={PARTS}
      revealed={revealed}
      onRevealedChange={setRevealed}
      title="標本取扱説明書 抜粋"
      kicker="EXCERPT · 40"
    />
  );
}`,
        render: () => <RedactedBlockRevealDemo />,
      },
      {
        id: "default-revealed",
        title: "初期状態で一部を解除しておく",
        description:
          "defaultRevealed に解除済みの id を渡した未制御の例です。解除済みの語は薄い選択背景で示されます。",
        code: `<RedactedBlockReveal
  title="初期状態で一部を解除した例"
  kicker="LABEL · SPECIMEN"
  defaultRevealed={["kind", "light"]}
  parts={[
    "試料は",
    { id: "kind", text: "鉱物" },
    "で、保管条件は",
    { id: "light", text: "遮光" },
    "と",
    { id: "temp", text: "室温 20°C" },
    "です。",
  ]}
/>`,
        render: () => <RedactedBlockRevealDefaultDemo />,
      },
    ],
    props: [
      {
        name: "parts",
        type: "readonly RedactedBlockRevealPart[]",
        description:
          "必須。文字列はそのまま本文として描画され、{ id, text } オブジェクトは黒塗り対象の語になります。",
      },
      {
        name: "revealed",
        type: "readonly string[]",
        description: "制御用の解除済み id 配列。",
      },
      {
        name: "defaultRevealed",
        type: "readonly string[]",
        defaultValue: "[]",
        description: "未制御時の初期解除済み id 配列。",
      },
      {
        name: "onRevealedChange",
        type: "(revealedIds: string[]) => void",
        description:
          "個別または一括で解除状態が変わったときに、新しい解除済み id 配列を通知します。",
      },
      {
        name: "title",
        type: "string",
        description: "ヘッダーに表示するタイトル。",
      },
      {
        name: "kicker",
        type: "string",
        description: "ヘッダー左の小さな見出し。",
      },
      {
        name: "hint",
        type: "string",
        description: "フッターのボタン横に表示する補足テキスト。",
      },
      {
        name: "revealAllLabel",
        type: "string",
        defaultValue: 'i18n 既定 "一括解除"',
        description: "すべて隠れているときの一括ボタンのラベル。",
      },
      {
        name: "hideAllLabel",
        type: "string",
        defaultValue: 'i18n 既定 "黒塗りに戻す"',
        description: "すべて解除済みのときの一括ボタンのラベル。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス名。",
      },
    ],
    a11y: [
      "各黒塗り語はネイティブ button で、aria-label に現在の状態（解除して表示 / 黒塗りに戻す）と対象テキストを含みます。",
      "黒塗りバーは aria-hidden の装飾で、解除状態は data-revealed と背景色・バーの transform で示します。",
      "解除数はヘッダーに「n / total 解除」として表示し、一括ボタンは Eye / EyeSlash アイコン（aria-hidden）付きのネイティブ button です。",
      "解除は 140ms のぱつっ（transform: scaleX）、一括操作は 30ms 間隔のころっで個別バーに transition-delay を付けます。",
      "prefers-reduced-motion では遅延と遷移が無効になります。",
    ],
    notes: [
      "parts 内のオブジェクトは id で識別するため、同一 parts 内で id を一意にしてください。",
      "revealed に未知の id が含まれていても無視され、解除数には数えません。",
      "一括解除ボタンは全解除済みかどうかでラベルとアイコンが自動で切り替わります。",
    ],
    related: ["shutter-reveal-card", "specimen-fold-card", "accordion"],
  },
];
