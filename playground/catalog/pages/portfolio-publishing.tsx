import {
  ChangelogEntry,
  KpiStrip,
  LayerList,
  MarqueeRibbon,
  PricingLedger,
  PropertyInspector,
  QuoteSpecimen,
  SurveyBarList,
} from "../../../src/components/portfolio-publishing.tsx";
import type { CatalogPage } from "../types.ts";

const marqueeRibbonPage: CatalogPage = {
  slug: "marquee-ribbon",
  title: "MarqueeRibbon",
  subtitle: "粒キューブ・ティッカー帯",
  group: "layout",
  signature: true,
  description:
    "各項目を 1px 枠の角丸キューブ粒として流すティッカー帯。方向・速度・再生停止を切り替えられ、ホバーで止まり、ホバー中の粒は 2px 浮き上がります。",
  components: ["MarqueeRibbon"],
  keywords: ["MarqueeRibbon", "marquee", "ticker", "ribbon", "grain", "ティッカー", "帯"],
  examples: [
    {
      id: "default",
      title: "粒キューブのベルト",
      description:
        "項目ごとに 5×5px のアクセント粒を備えた粒面が並び、方向・速度・再生停止を操作できます。ホバーで一時停止し、粒が硬い影を伸ばして浮き上がります。",
      code: "<MarqueeRibbon />",
      render: () => <MarqueeRibbon />,
    },
    {
      id: "custom-items",
      title: "独自の項目",
      description: "items に文字列配列を渡すと、任意のキーワードを粒として流せます。",
      code: '<MarqueeRibbon items={["TypeScript", "React", "CSS Modules"]} />',
      render: () => <MarqueeRibbon items={["TypeScript", "React", "CSS Modules"]} />,
    },
  ],
  props: [
    { name: "items", type: "readonly string[]", description: "流す項目の文字列配列。" },
    {
      name: "defaultDirection",
      type: '"left" | "right"',
      defaultValue: '"left"',
      description: "初期の流れる方向。",
    },
    {
      name: "defaultSpeed",
      type: '"slow" | "standard" | "fast"',
      defaultValue: '"standard"',
      description: "初期の速度。",
    },
    {
      name: "defaultPlaying",
      type: "boolean",
      defaultValue: "true",
      description: "初期の再生状態。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "再生 / 停止ボタンは aria-label と状態に応じたラベルを持ちます。",
    "方向・速度の切替は fieldset でグループ化され、aria-pressed で選択状態を示します。",
    "prefers-reduced-motion または I484Provider の reducedMotion では静止リストに切り替わります。",
  ],
  notes: [
    "ティッカーのループは requestAnimationFrame で transform を更新し、重複リストで継ぎ目をなくしています。",
    "ホバー中とフォーカス中は再生を一時停止します。",
  ],
  related: ["grain-dock", "audio-plate", "marquee-ribbon"],
};

const changelogEntryPage: CatalogPage = {
  slug: "changelog-entry",
  title: "ChangelogEntry",
  subtitle: "活動履歴・制作ログ",
  group: "data-display",
  signature: true,
  description:
    "日付・バージョン・種別タグを表組み状に並べ、行を押すと詳細とハイライト・メタ情報を展開する活動ログ。種別フィルターで絞り込めます。",
  components: ["ChangelogEntry"],
  keywords: ["ChangelogEntry", "changelog", "log", "release", "timeline", "履歴", "更新"],
  examples: [
    {
      id: "default",
      title: "フィルターと詳細展開",
      description: "種別チップでリリース・展示・論文を絞り込み、行を押すと詳細が滑らかに開きます。",
      code: "<ChangelogEntry />",
      render: () => <ChangelogEntry />,
    },
    {
      id: "custom",
      title: "独自のログ",
      description: "entries 配列で日付・見出し・本文・ハイライト・メタ情報を差し替えられます。",
      code: `<ChangelogEntry
  entries={[
    {
      id: "v1",
      date: "2026.01",
      version: "v1.0",
      type: "release",
      title: "初回リリース",
      summary: "最初の版を公開しました。",
      body: "詳細な本文がここに展開されます。",
      highlights: ["主要機能を追加"],
      meta: [{ label: "担当", value: "設計・実装" }],
    },
  ]}
/>`,
      render: () => (
        <ChangelogEntry
          entries={[
            {
              id: "v1",
              date: "2026.01",
              version: "v1.0",
              type: "release",
              title: "初回リリース",
              summary: "最初の版を公開しました。",
              body: "詳細な本文がここに展開されます。",
              highlights: ["主要機能を追加"],
              meta: [{ label: "担当", value: "設計・実装" }],
            },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "entries",
      type: "readonly ChangelogEntryItem[]",
      description: "表示するログ項目の配列。",
    },
    {
      name: "defaultFilter",
      type: "LogFilterId",
      defaultValue: '"all"',
      description: "初期の種別フィルター。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "展開行のヘッダーは button で、aria-expanded と aria-controls により詳細領域と紐づきます。",
    "件数表示と詳細領域は aria-live で更新を通知します。",
    "種別フィルターは fieldset と aria-pressed で状態を示します。",
  ],
  notes: [
    "詳細の開閉は grid-template-rows の遷移で高さを測らず滑らかに行います。",
    "各詳細領域の ID は useId を基に生成され、複数配置でも衝突しません。",
  ],
  related: ["project-index-table", "timeline-lane-grid", "pricing-ledger"],
};

const pricingLedgerPage: CatalogPage = {
  slug: "pricing-ledger",
  title: "PricingLedger",
  subtitle: "1px 罫の料金比較台帳",
  group: "data-display",
  signature: true,
  description:
    "月額 / 年額の切替と差分ハイライトを備えた 1px 罫の料金プラン比較表。プランを選ぶと下部に見積条件がまとまります。",
  components: ["PricingLedger"],
  keywords: ["PricingLedger", "pricing", "plans", "billing", "ledger", "料金", "比較", "台帳"],
  examples: [
    {
      id: "default",
      title: "月額 / 年額と差分ハイライト",
      description:
        "請求期間を切り替えると価格と注記が更新されます。差分ハイライトを押すとプラン間で値が異なる行が強調されます。",
      code: "<PricingLedger />",
      render: () => <PricingLedger />,
    },
    {
      id: "custom",
      title: "独自プランと機能",
      description: "plans と features を渡して自社サービス向けの比較台帳にできます。",
      code: `<PricingLedger
  plans={[
    { id: "personal", name: "Solo", tagline: "個人利用", monthly: 0, yearly: 0, cta: "無料ではじめる", featured: false },
  ]}
  features={[
    { id: "projects", label: "プロジェクト数", values: { personal: "3", studio: "5", enterprise: "10" } },
  ]}
/>`,
      render: () => (
        <PricingLedger
          features={[
            {
              id: "projects",
              label: "プロジェクト数",
              values: { personal: "3", studio: "5", enterprise: "10" },
            },
          ]}
          plans={[
            {
              id: "personal",
              name: "Solo",
              tagline: "個人利用",
              monthly: 0,
              yearly: 0,
              cta: "無料ではじめる",
              featured: false,
            },
          ]}
        />
      ),
    },
  ],
  props: [
    { name: "plans", type: "readonly PricingPlan[]", description: "比較するプラン定義。" },
    { name: "features", type: "readonly PricingFeature[]", description: "比較する機能行。" },
    {
      name: "defaultBilling",
      type: '"monthly" | "yearly"',
      defaultValue: '"monthly"',
      description: "初期の請求期間。",
    },
    {
      name: "defaultHighlightDiff",
      type: "boolean",
      defaultValue: "false",
      description: "初期の差分ハイライト状態。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "比較表は caption を持ち、各セルは scope 付きの th で構造化されています。",
    "請求期間と差分ハイライトの切替は aria-pressed を持ちます。",
    "選択中のプランと見積条件は aria-live のフッターに表示されます。",
  ],
  notes: [
    "表は横スクロール可能で、狭い画面でも 3 プランを比較できます。",
    "年額は月あたり換算額と年額請求額の両方を表示します。",
  ],
  related: ["comparison-ledger", "survey-bar-list", "kpi-strip"],
};

const surveyBarListPage: CatalogPage = {
  slug: "survey-bar-list",
  title: "SurveyBarList",
  subtitle: "横棒アンケート集計",
  group: "data-display",
  signature: true,
  description:
    "アンケートの単一選択回答を横棒で並べ、選択肢を押すと回答者属性の内訳へ切り替わる集計コンポーネント。最多回答と割合を等幅数字で示します。",
  components: ["SurveyBarList"],
  keywords: [
    "SurveyBarList",
    "survey",
    "bar",
    "chart",
    "questionnaire",
    "アンケート",
    "集計",
    "グラフ",
  ],
  examples: [
    {
      id: "default",
      title: "回答バーと属性内訳",
      description: "選択肢を押すと右の内訳がすーっと切り替わります。もう一度全体表示に戻せます。",
      code: "<SurveyBarList />",
      render: () => <SurveyBarList />,
    },
    {
      id: "custom",
      title: "独自の設問と選択肢",
      description:
        "question / options / breakdown / total を差し替えて任意のアンケート結果を表示できます。",
      code: `<SurveyBarList
  question="最もよく使う機能は？"
  options={[
    { id: "a", label: "検索", count: 42, segments: [{ label: "チームA", count: 22 }] },
  ]}
  breakdown={[{ label: "チームA", count: 42 }]}
/>`,
      render: () => (
        <SurveyBarList
          breakdown={[{ label: "チームA", count: 42 }]}
          options={[
            { id: "a", label: "検索", count: 42, segments: [{ label: "チームA", count: 22 }] },
            { id: "b", label: "共有", count: 28, segments: [{ label: "チームA", count: 12 }] },
          ]}
          question="最もよく使う機能は？"
        />
      ),
    },
  ],
  props: [
    { name: "question", type: "string", description: "見出しに表示する設問文。" },
    {
      name: "options",
      type: "readonly SurveyOptionItem[]",
      description: "回答選択肢と件数・内訳。",
    },
    {
      name: "breakdown",
      type: "readonly SurveySegment[]",
      description: "未選択時に表示する全体内訳。",
    },
    { name: "total", type: "number", description: "有効回答数。省略時は選択肢の合計を使います。" },
    {
      name: "defaultSelectedId",
      type: "string | null",
      defaultValue: "null",
      description: "初期選択の選択肢 ID。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "選択肢一覧は fieldset と aria-label でグループ化され、各ボタンは aria-pressed を持ちます。",
    "回答内訳の更新は aria-live の aside で通知されます。",
    "棒グラフは装飾で、件数と割合はテキストでも表示されます。",
  ],
  notes: [
    "棒の長さは最多回答を 100% とした相対値、数値は有効回答数に対する割合です。",
    "total に 0 や未指定で選択肢も空の場合も 0.0% として安全に表示します。",
  ],
  related: ["proportional-bar-grid", "kpi-strip", "pricing-ledger"],
};

const quoteSpecimenPage: CatalogPage = {
  slug: "quote-specimen",
  title: "QuoteSpecimen",
  subtitle: "コーナー括弧の引用標本",
  group: "typography",
  signature: true,
  description:
    "証言やインタビュー引用を、左上と右下の 1px L 字コーナー括弧と反転引用アイコンセルで額装する標本。属性タグ・出典メタ・引用切替を備えます。",
  components: ["QuoteSpecimen"],
  keywords: [
    "QuoteSpecimen",
    "quote",
    "blockquote",
    "citation",
    "testimony",
    "引用",
    "証言",
    "インタビュー",
  ],
  examples: [
    {
      id: "default",
      title: "引用標本と切替",
      description:
        "3 件の証言を番号ボタンまたは前後ボタンで切り替えられます。枠は左線を使わず L 字コーナーで囲みます。",
      code: "<QuoteSpecimen />",
      render: () => <QuoteSpecimen />,
    },
    {
      id: "custom",
      title: "独自の引用",
      description: "quotes 配列で本文・氏名・属性・出典を差し替えられます。",
      code: `<QuoteSpecimen
  quotes={[
    {
      id: "x",
      text: "引用の本文をここに置きます。",
      name: "山田 太郎",
      role: "デザイナー",
      age: "30 歳",
      city: "東京",
      date: "2026.01.01",
      source: "INTERVIEW ARCHIVE",
    },
  ]}
/>`,
      render: () => (
        <QuoteSpecimen
          quotes={[
            {
              id: "x",
              text: "引用の本文をここに置きます。余白と罫線の判断が読みやすさを決めます。",
              name: "山田 太郎",
              role: "デザイナー",
              age: "30 歳",
              city: "東京",
              date: "2026.01.01",
              source: "INTERVIEW ARCHIVE",
            },
          ]}
        />
      ),
    },
  ],
  props: [
    { name: "quotes", type: "readonly QuoteItem[]", description: "表示する引用項目の配列。" },
    {
      name: "defaultIndex",
      type: "number",
      defaultValue: "0",
      description: "初期表示する引用の番号。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "引用本文は blockquote、氏名・出典は figcaption で構造化されています。",
    "番号切替ボタンは「何件目: 誰の引用か」を aria-label に含み、aria-pressed で現在位置を示します。",
    "前後ボタンで引用を循環でき、件数カウンターは aria-live で更新されます。",
  ],
  notes: [
    "強調は左端の縦線ではなく、12×12px の L 字コーナー括弧と反転引用アイコンセルで行います。",
    "引用の切替時は 220ms のぴたっとした収まりで表示されます。",
  ],
  related: ["marginalia-doc", "blockquote", "kpi-strip"],
};

const kpiStripPage: CatalogPage = {
  slug: "kpi-strip",
  title: "KpiStrip",
  subtitle: "5 枠 KPI 帯",
  group: "data-display",
  signature: true,
  description:
    "5 つの主要指標を 1px 罫の等幅セルで並べ、期間切替とセル選択による定義・期間別値の確認ができる KPI ストリップ。",
  components: ["KpiStrip"],
  keywords: ["KpiStrip", "KPI", "metrics", "stats", "dashboard", "指標", "サマリー", "統計"],
  examples: [
    {
      id: "default",
      title: "期間切替とセル詳細",
      description:
        "7日 / 30日 / 全期間を切り替え、各セルを押すと定義と期間別の値が下に展開されます。",
      code: "<KpiStrip />",
      render: () => <KpiStrip />,
    },
    {
      id: "custom",
      title: "独自の指標",
      description: "items 配列でラベル・単位・定義・期間別の値を差し替えられます。",
      code: `<KpiStrip
  defaultPeriod="7d"
  items={[
    {
      id: "signups",
      label: "登録数",
      code: "SIGNUPS",
      unit: "",
      definition: "新規登録の合計。",
      periods: {
        "7d": { value: "10", delta: "+1", direction: "up", good: true, compare: "前期間比" },
        "30d": { value: "20", delta: "+2", direction: "up", good: true, compare: "前期間比" },
        all: { value: "30", delta: "+3", direction: "up", good: true, compare: "前年比" },
      },
    },
  ]}
/>`,
      render: () => (
        <KpiStrip
          defaultPeriod="7d"
          items={[
            {
              id: "signups",
              label: "登録数",
              code: "SIGNUPS",
              unit: "",
              definition: "新規登録の合計。",
              periods: {
                "7d": {
                  value: "10",
                  delta: "+1",
                  direction: "up",
                  good: true,
                  compare: "前期間比",
                },
                "30d": {
                  value: "20",
                  delta: "+2",
                  direction: "up",
                  good: true,
                  compare: "前期間比",
                },
                all: { value: "30", delta: "+3", direction: "up", good: true, compare: "前年比" },
              },
            },
          ]}
        />
      ),
    },
  ],
  props: [
    { name: "items", type: "readonly KpiItem[]", description: "表示する KPI セルの配列。" },
    {
      name: "defaultPeriod",
      type: '"7d" | "30d" | "all"',
      defaultValue: '"30d"',
      description: "初期の集計期間。",
    },
    {
      name: "defaultSelectedId",
      type: "string | null",
      defaultValue: "null",
      description: "初期選択の KPI ID。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "各セルは aria-label に指標名・値・比較・増減を含み、aria-pressed で選択状態を示します。",
    "詳細パネルは aria-live で更新され、選択解除ボタンには aria-label があります。",
    "期間切替は fieldset と aria-pressed でグループ化されています。",
  ],
  notes: [
    "セルは 5 等分の 1px 罫グリッドで、狭い画面では横スクロールせずに縮みます。",
    "増減の良し悪しと矢印の向きは独立して指定できます。",
  ],
  related: ["spec-grid", "survey-bar-list", "rolling-value"],
};

const propertyInspectorPage: CatalogPage = {
  slug: "property-inspector",
  title: "PropertyInspector",
  subtitle: "形状プロパティ欄",
  group: "forms",
  signature: true,
  description:
    "W / H / R をドラッグまたは矢印キー・数値入力で調整できるスクラブ入力と、影・アクセント切替、ライブプレビューを備えた形状インスペクタ。",
  components: ["PropertyInspector"],
  keywords: [
    "PropertyInspector",
    "inspector",
    "scrub",
    "input",
    "shape",
    "プロパティ",
    "数値",
    "インスペクタ",
  ],
  examples: [
    {
      id: "default",
      title: "スクラブ調整とライブプレビュー",
      description:
        "W / H / R のラベルを左右にドラッグするか矢印キー・数値入力で調整でき、右のプレビューキューブとトークン表示が即座に更新されます。",
      code: "<PropertyInspector />",
      render: () => <PropertyInspector />,
    },
    {
      id: "custom-defaults",
      title: "初期値の指定",
      description: "defaultValue で幅・高さ・角丸・影・アクセントの初期値を指定できます。",
      code: '<PropertyInspector defaultValue={{ accent: "ai", height: 120, radius: 4, shadow: false, width: 160 }} />',
      render: () => (
        <PropertyInspector
          defaultValue={{ accent: "ai", height: 120, radius: 4, shadow: false, width: 160 }}
        />
      ),
    },
  ],
  props: [
    {
      name: "defaultValue",
      type: "Partial<ShapeState>",
      description: "初期の width / height / radius / shadow / accent。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "W / H / R の調整ハンドルは button で、左右・上下矢印、Home、End、PageUp / PageDown に対応します。",
    "数値入力は input[type=number] で aria-label を持ち、範囲外はクランプされます。",
    "影のトグルとアクセントスウォッチは aria-pressed で状態を示します。",
  ],
  notes: [
    "ポインタースクラブは 2px の移動ごとに 1 ステップとして値を更新します。",
    "プレビューキューブの角丸は外側 R から 3px 内側へ入れ子にしています。",
  ],
  related: ["detent-slider", "number-input", "layer-list"],
};

const layerListPage: CatalogPage = {
  slug: "layer-list",
  title: "LayerList",
  subtitle: "表示・ロック・重なり順レイヤー一覧",
  group: "tree",
  signature: true,
  description:
    "レイヤーの表示・ロック・上下移動・選択を行えるレイヤーパネル。操作は右側の重ね合わせプレビューへ即座に反映されます。",
  components: ["LayerList"],
  keywords: [
    "LayerList",
    "layers",
    "visibility",
    "lock",
    "reorder",
    "レイヤー",
    "重なり",
    "ロック",
  ],
  examples: [
    {
      id: "default",
      title: "レイヤー操作と重ね合わせプレビュー",
      description:
        "目玉・ロック・上下ボタンでレイヤーを操作し、行またはプレビューのシートを選ぶと選択状態が同期します。",
      code: "<LayerList />",
      render: () => <LayerList />,
    },
    {
      id: "custom",
      title: "独自レイヤー",
      description: "layers 配列で任意のレイヤー構成を渡せます。",
      code: `<LayerList
  layers={[
    { id: "bg", name: "Background", kind: "frame", kindLabel: "FRAME" },
    { id: "title", name: "Title", kind: "text", kindLabel: "TEXT" },
  ]}
/>`,
      render: () => (
        <LayerList
          layers={[
            { id: "bg", name: "Background", kind: "frame", kindLabel: "FRAME" },
            { id: "title", name: "Title", kind: "text", kindLabel: "TEXT" },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "layers",
      type: "readonly LayerItem[]",
      description: "初期のレイヤー配列（最上位が先頭）。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "表示・ロック・移動の各アイコンボタンは、対象レイヤー名を含む aria-label を持ちます。",
    "非表示またはロック中のプレビューシートは disabled になり、操作対象から外れます。",
    "表示件数と選択中レイヤーは aria-live で通知されます。",
  ],
  notes: [
    "非表示・ロックの状態は選択状態とは独立して保持されます。",
    "上下移動は境界で no-op となり、端のボタンは disabled になります。",
  ],
  related: ["tree", "branch-tree-canvas", "property-inspector"],
};

export const portfolioPublishingPages: CatalogPage[] = [
  marqueeRibbonPage,
  changelogEntryPage,
  pricingLedgerPage,
  surveyBarListPage,
  quoteSpecimenPage,
  kpiStripPage,
  propertyInspectorPage,
  layerListPage,
];
