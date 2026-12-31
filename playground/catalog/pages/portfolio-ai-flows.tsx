import {
  ApprovalGate,
  CitationChip,
  OnboardingChecklist,
  PromptBar,
  ShortcutSheet,
  StreamTextBlock,
  SystemStatusStrip,
  ThinkingTrace,
} from "../../../src/components/portfolio-ai-flows.tsx";
import type { CatalogPage } from "../types.ts";

const promptBarPage: CatalogPage = {
  slug: "prompt-bar",
  title: "PromptBar",
  subtitle: "一体型プロンプト入力帯",
  group: "forms",
  signature: true,
  description:
    "1px 罫の硬質な入力シャーシに、添付チップ・モード切替・文字数カウンタ・送信ボタンをまとめた AI プロンプト入力。送信すると こりっ と沈み込み、送信ログへ 1 行ずつ積み上がります。",
  components: ["PromptBar"],
  keywords: ["PromptBar", "prompt", "AI", "textarea", "send", "プロンプト", "入力", "送信"],
  examples: [
    {
      id: "default",
      title: "標準の入力シャーシと送信ログ",
      description:
        "⌘+Enter / Ctrl+Enter で送信でき、添付チップと調査・設計・実装のモードを切り替えられます。送信内容は下のログに追記されます。",
      code: "<PromptBar />",
      render: () => <PromptBar />,
    },
    {
      id: "custom",
      title: "独自のプレースホルダーとログ",
      description:
        "maxLength・placeholder・defaultLog を差し替えて、任意の用途のプロンプト入力として使えます。",
      code: `<PromptBar
  defaultMode="design"
  defaultLog={[]}
  maxLength={160}
  placeholder="配色の相談を入力…"
/>`,
      render: () => (
        <PromptBar
          defaultLog={[]}
          defaultMode="design"
          maxLength={160}
          placeholder="配色の相談を入力…"
        />
      ),
    },
  ],
  props: [
    {
      name: "defaultValue",
      type: "string",
      defaultValue: '""',
      description: "入力欄の初期テキスト。",
    },
    {
      name: "defaultMode",
      type: '"research" | "design" | "build"',
      defaultValue: '"research"',
      description: "初期のモード。",
    },
    {
      name: "defaultAttached",
      type: "boolean",
      defaultValue: "false",
      description: "初期の添付チップ状態。",
    },
    {
      name: "defaultLog",
      type: "readonly PromptLogEntry[]",
      description: "送信ログの初期項目。省略時は見本の 1 件を表示します。",
    },
    {
      name: "maxLength",
      type: "number",
      defaultValue: "280",
      description: "入力できる最大文字数。",
    },
    {
      name: "modes",
      type: "readonly PromptModeOption[]",
      description: "モード切替ボタンの定義。省略時は調査 / 設計 / 実装。",
    },
    { name: "placeholder", type: "string", description: "入力欄のプレースホルダー。" },
    {
      name: "showLog",
      type: "boolean",
      defaultValue: "true",
      description: "送信ログを表示するか。",
    },
    {
      name: "onSend",
      type: "(entry: PromptLogEntry) => void",
      description: "送信時のコールバック。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "入力欄は aria-label と aria-keyshortcuts（Meta+Enter / Control+Enter）を持ちます。",
    "添付チップとモード切替は aria-pressed で選択状態を示します。",
    "送信完了は aria-live のステータス領域で通知されます。",
  ],
  notes: [
    "送信ボタンは くっ → こりっ の 120ms デテントで沈み、送信済み表示のあと通常状態へ戻ります。",
    "文字数上限に達するとカウンタが警告色に切り替わります。",
  ],
  related: ["textarea", "shortcut-sheet", "stream-text-block"],
};

const thinkingTracePage: CatalogPage = {
  slug: "thinking-trace",
  title: "ThinkingTrace",
  subtitle: "折りたたみ可能な実行トレース",
  group: "data-display",
  signature: true,
  description:
    "エージェントのツール実行手順を 1px 罫の行で並べ、経過ミリ秒と完了スタンプを表示する実行ログ。再生ボタンで ころっ と 1 ステップずつ再実行できます。",
  components: ["ThinkingTrace"],
  keywords: [
    "ThinkingTrace",
    "trace",
    "agent",
    "tool",
    "log",
    "reasoning",
    "実行ログ",
    "推論",
    "再生",
  ],
  examples: [
    {
      id: "default",
      title: "5 ステップの実行トレース",
      description:
        "展開 / 折りたたみを切り替えられ、再生を押すと 230ms 間隔でステップが順に点灯します。合計時間は等幅数字で揃います。",
      code: "<ThinkingTrace />",
      render: () => <ThinkingTrace />,
    },
    {
      id: "custom",
      title: "独自のツール手順と折りたたみ初期状態",
      description: "steps 配列と defaultOpen で任意の実行ログを表示できます。",
      code: `<ThinkingTrace
  defaultOpen={false}
  steps={[
    { id: "fetch", tool: "fetch_url", detail: "仕様ページを取得", ms: 240 },
    { id: "parse", tool: "parse_html", detail: "見出しを抽出", ms: 96 },
  ]}
/>`,
      render: () => (
        <ThinkingTrace
          defaultOpen={false}
          steps={[
            { id: "fetch", tool: "fetch_url", detail: "仕様ページを取得", ms: 240 },
            { id: "parse", tool: "parse_html", detail: "見出しを抽出", ms: 96 },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "steps",
      type: "readonly TraceStep[]",
      description: "表示する実行ステップ（id / tool / detail / ms）。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "true",
      description: "初期の展開状態。",
    },
    {
      name: "replayIntervalMs",
      type: "number",
      defaultValue: "230",
      description: "再生時に 1 ステップ進む間隔。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "展開ボタンは aria-expanded と aria-controls でステップ一覧と紐づきます。",
    "実行ステップは ol / li で構造化され、状態アイコンは装飾として aria-hidden です。",
    "低モーション設定では再生がアニメーションなしで完了状態に切り替わります。",
  ],
  notes: [
    "折りたたみの高さ変化は AutoHeightGrain により滑らかに測ります。",
    "再生中は実行中の行に 7px のアクセント粒が表示されます。",
  ],
  related: ["stream-text-block", "approval-gate", "timeline"],
};

const streamTextBlockPage: CatalogPage = {
  slug: "stream-text-block",
  title: "StreamTextBlock",
  subtitle: "四角カーソル付きストリーミング応答",
  group: "typography",
  signature: true,
  description:
    "応答テキストをトークン単位で流し込むライブ生成カード。6×14px の直角カーソルと 1px の進捗罫を備え、完了時は こりっ の完了スタンプで着地します。",
  components: ["StreamTextBlock"],
  keywords: [
    "StreamTextBlock",
    "stream",
    "typing",
    "cursor",
    "AI",
    "ストリーミング",
    "応答",
    "カーソル",
  ],
  examples: [
    {
      id: "default",
      title: "ライブストリーミングと再生 / 停止",
      description:
        "読み込みと同時にトークンが流れ始めます。停止で一時停止し、再生で最初から流し直せます。",
      code: "<StreamTextBlock />",
      render: () => <StreamTextBlock />,
    },
    {
      id: "custom",
      title: "独自トークンと完了状態",
      description: "tokens・model・defaultStatus を指定して任意の応答を表示できます。",
      code: `<StreamTextBlock
  defaultStatus="done"
  model="i484-pro"
  tokens={["罫線は", "1px", "、", "余白は", "8px", "刻み。"]}
/>`,
      render: () => (
        <StreamTextBlock
          defaultStatus="done"
          model="i484-pro"
          tokens={["罫線は", "1px", "、", "余白は", "8px", "刻み。"]}
        />
      ),
    },
  ],
  props: [
    {
      name: "tokens",
      type: "readonly string[]",
      description: "流し込むトークンの配列。",
    },
    {
      name: "intervalMs",
      type: "number",
      defaultValue: "52",
      description: "1 トークン進む間隔。",
    },
    {
      name: "defaultStatus",
      type: '"streaming" | "done" | "stopped"',
      defaultValue: '"streaming"',
      description: "初期の生成状態。",
    },
    { name: "model", type: "string", defaultValue: '"i484-mini"', description: "モデル名バッジ。" },
    { name: "title", type: "string", description: "ヘッダーの見出し。" },
    { name: "onComplete", type: "() => void", description: "生成完了時のコールバック。" },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "再生・停止ボタンは aria-label ではなく可視ラベルで操作でき、状態に応じて disabled が切り替わります。",
    "完了通知は aria-live のステータス領域で読み上げられます。",
    "低モーション設定ではタイマーを待たずに全文と完了スタンプを表示します。",
  ],
  notes: [
    "カーソルは回転・点滅に頼らず、6×14px の直角ブロックで表示します。",
    "進捗罫はトークン数の割合に追従し、完了時に 100% へ着地します。",
  ],
  related: ["thinking-trace", "prompt-bar", "progress"],
};

const citationChipPage: CatalogPage = {
  slug: "citation-chip",
  title: "CitationChip",
  subtitle: "出典チップと標本カード",
  group: "typography",
  signature: true,
  description:
    "本文中の [1] [2] [3] を 1px 枠の四角いチップとして配置し、ホバーやフォーカスで出典標本カードをプレビュー、クリックで固定できる注釈コンポーネント。Esc または外側クリックで解除します。",
  components: ["CitationChip"],
  keywords: ["CitationChip", "citation", "source", "reference", "popover", "出典", "注釈", "引用"],
  examples: [
    {
      id: "default",
      title: "出典チップと固定カード",
      description:
        "チップに触れると出典カードが ぴたっ と現れ、クリックで固定、Esc または外側クリックで ぱつっ と閉じます。",
      code: "<CitationChip />",
      render: () => <CitationChip />,
    },
    {
      id: "custom",
      title: "独自の出典と本文",
      description: "sources と renderBody を渡して、任意の本文中に出典チップを埋め込めます。",
      code: `<CitationChip
  sources={[
    {
      id: "spec",
      number: 1,
      code: "REF 01",
      site: "仕様書",
      title: "余白の基準",
      excerpt: "余白は 4px グリッドで管理する。",
      href: "https://example.org/spacing",
    },
  ]}
  renderBody={(chip) => (
    <>
      余白の基準は 4px グリッドです {chip({ id: "spec", number: 1, code: "REF 01", site: "仕様書", title: "余白の基準", excerpt: "余白は 4px グリッドで管理する。", href: "https://example.org/spacing" })}。
    </>
  )}
/>`,
      render: () => {
        const source = {
          id: "spec",
          number: 1,
          code: "REF 01",
          site: "仕様書",
          title: "余白の基準",
          excerpt: "余白は 4px グリッドで管理する。",
          href: "https://example.org/spacing",
        };
        return (
          <CitationChip
            renderBody={(chip) => (
              <>
                余白の基準は 4px グリッドです {chip(source)}。段落は行間 1.7
                倍で揃え、余白を測る物差しは常に同じにします。
              </>
            )}
            sources={[source]}
          />
        );
      },
    },
  ],
  props: [
    {
      name: "sources",
      type: "readonly CitationSource[]",
      description: "出典の配列（id / number / code / site / title / excerpt / href）。",
    },
    {
      name: "renderBody",
      type: "(renderChip) => ReactNode",
      description: "任意の本文にチップを埋め込むレンダー関数。",
    },
    {
      name: "defaultPinnedId",
      type: "string | null",
      defaultValue: "null",
      description: "初期状態で固定する出典 ID。",
    },
    { name: "metaLabel", type: "string", description: "上部の件数ラベル。" },
    { name: "hint", type: "string", description: "上部の操作ヒント。" },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "各チップは出典番号とタイトルを含む aria-label と aria-expanded を持ちます。",
    "カードは aria-label を持ち、Esc キーと外側クリックで解除できます。",
    "リンクは別タブで開き、rel=noreferrer を付与します。",
  ],
  notes: [
    "カードは本文幅に追従し、340px を上限にチップの中心へ揃えて配置します。",
    "カードの開閉は ぴたっ のスプリングと ぱつっ の 110ms 終了で行います。",
  ],
  related: ["quote-specimen", "marginalia-doc", "link"],
};

const approvalGatePage: CatalogPage = {
  slug: "approval-gate",
  title: "ApprovalGate",
  subtitle: "エージェント実行前の承認カード",
  group: "overlays",
  signature: true,
  description:
    "実行コマンドと差分サマリを 1px 罫のカードに表示し、承認して実行・却下・リセットを選べる実行前ゲート。状態に応じて こりっ の承認スタンプや ぱつっ の却下表示へ切り替わります。",
  components: ["ApprovalGate"],
  keywords: ["ApprovalGate", "approval", "agent", "command", "diff", "承認", "実行", "却下"],
  examples: [
    {
      id: "default",
      title: "承認 / 却下 / リセットの状態遷移",
      description:
        "承認すると成功色の枠とスタンプに、却下すると危険色の枠と表示に切り替わります。リセットで承認待ちへ戻ります。",
      code: "<ApprovalGate />",
      render: () => <ApprovalGate />,
    },
    {
      id: "custom",
      title: "独自のコマンドと差分ファイル",
      description: "command・files・requestId を差し替えて、任意の実行前確認に使えます。",
      code: `<ApprovalGate
  command="pnpm build && pnpm test"
  files={[{ path: "src/index.ts", added: 12, removed: 3 }]}
  requestId="REQ-9001"
/>`,
      render: () => (
        <ApprovalGate
          command="pnpm build && pnpm test"
          files={[{ path: "src/index.ts", added: 12, removed: 3 }]}
          requestId="REQ-9001"
        />
      ),
    },
  ],
  props: [
    {
      name: "command",
      type: "string",
      defaultValue: '"pnpm lint --fix && pnpm test"',
      description: "実行予定のコマンド。",
    },
    {
      name: "files",
      type: "readonly ApprovalDiffFile[]",
      description: "差分サマリに並べるファイルと追加 / 削除行数。",
    },
    {
      name: "requestId",
      type: "string",
      defaultValue: '"REQ-0412"',
      description: "右上のリクエスト番号。",
    },
    { name: "title", type: "string", description: "カード見出し。" },
    { name: "description", type: "string", description: "カードの説明文。" },
    {
      name: "defaultStatus",
      type: '"pending" | "approved" | "rejected"',
      defaultValue: '"pending"',
      description: "初期の承認状態。",
    },
    {
      name: "onApprove / onReject / onReset",
      type: "(...) => void",
      description: "各操作時のコールバック。",
    },
    { name: "className", type: "string", description: "ルート要素に付与する class。" },
  ],
  a11y: [
    "見出しはカードの aria-labelledby と紐づきます。",
    "承認・却下・リセットのボタンは状態に応じて disabled になります。",
    "状態の変化は aria-live の領域でスタンプと説明文を読み上げます。",
  ],
  notes: [
    "承認時は成功色、却下時は危険色の 1px 枠に切り替わります。",
    "差分の追加 / 削除行数は等幅数字で揃え、合計をヘッダー右に表示します。",
  ],
  related: ["thinking-trace", "alert-dialog", "prompt-bar"],
};

const shortcutSheetPage: CatalogPage = {
  slug: "shortcut-sheet",
  title: "ShortcutSheet",
  subtitle: "分類付きキーボードショートカット一覧",
  group: "overlays",
  signature: true,
  description:
    "検索・編集・実行・表示などの分類ごとに、2 列のグリッドでキー操作を並べる一覧シート。検索で絞り込め、実際にキーを押すと該当行が こりっ と点灯します。",
  components: ["ShortcutSheet"],
  keywords: [
    "ShortcutSheet",
    "shortcut",
    "keyboard",
    "kbd",
    "help",
    "ショートカット",
    "キー",
    "一覧",
  ],
  examples: [
    {
      id: "default",
      title: "分類別グリッドとキー連動ハイライト",
      description:
        "⌘K / Ctrl+K や ⌘S / Ctrl+S などを押すと該当行が点灯します。検索欄では名前・分類・キーで絞り込めます。",
      code: "<ShortcutSheet />",
      render: () => <ShortcutSheet />,
    },
    {
      id: "custom",
      title: "独自のショートカット定義",
      description: "shortcuts 配列で分類・ラベル・キー・照合条件を差し替えられます。",
      code: `<ShortcutSheet
  shortcuts={[
    {
      id: "palette",
      category: "移動",
      label: "コマンドを開く",
      keys: ["⌘", "P"],
      match: { key: "p", mod: true },
    },
  ]}
/>`,
      render: () => (
        <ShortcutSheet
          shortcuts={[
            {
              id: "palette",
              category: "移動",
              label: "コマンドを開く",
              keys: ["⌘", "P"],
              match: { key: "p", mod: true },
            },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "shortcuts",
      type: "readonly ShortcutDef[]",
      description: "表示するショートカット定義の配列。",
    },
    {
      name: "categories",
      type: "readonly string[]",
      description: "分類の並び順。省略時は定義に現れた順。",
    },
    { name: "defaultQuery", type: "string", defaultValue: '""', description: "検索欄の初期値。" },
    {
      name: "highlightMs",
      type: "number",
      defaultValue: "700",
      description: "キー押下時のハイライト継続時間。",
    },
    { name: "placeholder", type: "string", description: "検索欄のプレースホルダー。" },
    { name: "className", type: "string", description: "ルート要素に付与する class。" },
  ],
  a11y: [
    "検索欄は aria-label を持ち、履歴をクリアするボタンにも aria-label があります。",
    "件数は aria-live で更新され、該当なしの場合は空状態メッセージを表示します。",
    "キーは Kbd コンポーネントで描画され、入力中の通常キーとは干渉しません。",
  ],
  notes: [
    "検索欄が空のときに Escape を押すと検索をクリアします。",
    "該当行は左線ではなく、1px の内側リングと背景で点灯します。",
  ],
  related: ["kbd", "command-palette", "prompt-bar"],
};

const onboardingChecklistPage: CatalogPage = {
  slug: "onboarding-checklist",
  title: "OnboardingChecklist",
  subtitle: "完了消去オンボーディング",
  group: "actions",
  signature: true,
  description:
    "初期設定のタスクを 1px 罫のボタン行で並べ、チェックすると GrainList の連続したレイアウトで滑らかに消去されるオンボーディング。全完了でスタンプ付きの完了パネルとリセットを表示します。",
  components: ["OnboardingChecklist"],
  keywords: [
    "OnboardingChecklist",
    "onboarding",
    "setup",
    "checklist",
    "progress",
    "オンボーディング",
    "チェックリスト",
    "初期設定",
  ],
  examples: [
    {
      id: "default",
      title: "タスク完了と消去アニメーション",
      description:
        "各タスク行を押すと完了になり、行が滑らかに消えて残りのタスクが すーっ と詰まります。4 件すべて完了すると完了パネルが現れます。",
      code: "<OnboardingChecklist />",
      render: () => <OnboardingChecklist />,
    },
    {
      id: "custom",
      title: "独自タスクと完了済みの初期状態",
      description: "tasks と defaultCompletedIds を渡して任意のセットアップ項目を表示できます。",
      code: `<OnboardingChecklist
  defaultCompletedIds={["account", "theme"]}
  tasks={[
    { id: "account", code: "01", title: "アカウント作成", detail: "メールアドレスを登録" },
    { id: "theme", code: "02", title: "テーマ選択", detail: "色と書体を選ぶ" },
    { id: "invite", code: "03", title: "メンバー招待", detail: "チームを追加" },
  ]}
/>`,
      render: () => (
        <OnboardingChecklist
          defaultCompletedIds={["account", "theme"]}
          tasks={[
            { id: "account", code: "01", title: "アカウント作成", detail: "メールアドレスを登録" },
            { id: "theme", code: "02", title: "テーマ選択", detail: "色と書体を選ぶ" },
            { id: "invite", code: "03", title: "メンバー招待", detail: "チームを追加" },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "tasks",
      type: "readonly SetupTaskDef[]",
      description: "セットアップ項目（id / code / title / detail / icon）。",
    },
    {
      name: "defaultCompletedIds",
      type: "readonly string[]",
      description: "初期状態で完了済みにするタスク ID。",
    },
    { name: "progressLabel", type: "string", description: "進捗バーのラベル。" },
    { name: "resetLabel", type: "string", description: "完了パネルのリセットボタン文言。" },
    {
      name: "onComplete",
      type: "(id: string) => void",
      description: "タスク完了時のコールバック。",
    },
    { name: "onReset", type: "() => void", description: "リセット時のコールバック。" },
    { name: "className", type: "string", description: "ルート要素に付与する class。" },
  ],
  a11y: [
    "各タスク行は「〜を完了にする」を含む aria-label を持つボタンです。",
    "進捗バーは Progress コンポーネントで値と最大値を読み上げます。",
    "完了パネルは aria-live で通知されます。",
  ],
  notes: [
    "タスクの消去と高さの変化は GrainList と AutoHeightGrain に委ね、手動の高さ計算をしません。",
    "完了パネルの SETUP DONE スタンプは こりっ のデテントで着地します。",
  ],
  related: ["grain-list", "progress", "approval-gate"],
};

const systemStatusStripPage: CatalogPage = {
  slug: "system-status-strip",
  title: "SystemStatusStrip",
  subtitle: "3 粒ステータス帯",
  group: "data-display",
  signature: true,
  description:
    "稼働状況を 1px 罫の静かな帯にまとめ、3 つの正方形キューブと状態ラベルで表示するステータスバー。4 状態の切り替えと、相談へつながるインラインリンクを備えます。",
  components: ["SystemStatusStrip"],
  keywords: [
    "SystemStatusStrip",
    "status",
    "availability",
    "indicator",
    "稼働",
    "ステータス",
    "相談",
    "状態",
  ],
  examples: [
    {
      id: "default",
      title: "4 状態の切り替えと相談リンク",
      description:
        "下のスイッチャーで稼働中・相談受付可・集中制作中・メンテナンスを切り替えられ、3 粒キューブが ころっ と点灯します。",
      code: "<SystemStatusStrip />",
      render: () => <SystemStatusStrip />,
    },
    {
      id: "custom",
      title: "独自の状態定義",
      description:
        "statuses 配列で状態コード・ラベル・説明・キューブ点灯・トーンを差し替えられます。",
      code: `<SystemStatusStrip
  defaultStatusId="busy"
  statuses={[
    { id: "busy", code: "01", label: "対応中", note: "順次返信します", tone: "ink", cubes: [true, true, false] },
    { id: "open", code: "02", label: "受付可", note: "相談を受け付けています", tone: "success", cubes: [true, true, true] },
  ]}
/>`,
      render: () => (
        <SystemStatusStrip
          defaultStatusId="busy"
          statuses={[
            {
              id: "busy",
              code: "01",
              label: "対応中",
              note: "順次返信します",
              tone: "ink",
              cubes: [true, true, false],
            },
            {
              id: "open",
              code: "02",
              label: "受付可",
              note: "相談を受け付けています",
              tone: "success",
              cubes: [true, true, true],
            },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "statuses",
      type: "readonly SystemStatusDef[]",
      description: "状態定義の配列（id / code / label / note / tone / cubes）。",
    },
    {
      name: "defaultStatusId",
      type: "string",
      defaultValue: '"active"',
      description: "初期の状態 ID。",
    },
    { name: "actionLabel", type: "string", description: "インラインリンクの文言。" },
    {
      name: "actionHref",
      type: "string",
      defaultValue: '"#consult"',
      description: "リンクの href。",
    },
    {
      name: "onAction",
      type: "(status: SystemStatusDef) => void",
      description: "リンク押下時のコールバック。",
    },
    { name: "className", type: "string", description: "ルート要素に付与する class。" },
  ],
  a11y: [
    "状態表示は aria-label 付きの region で、現在の状態は output 要素で読み上げられます。",
    "状態切替ボタンは fieldset でグループ化され、aria-pressed で選択状態を示します。",
    "リンク押下時の通知は aria-live の領域で伝えます。",
  ],
  notes: [
    "キューブは 11px の正方形で、点灯時に こりっ のデテントと 30ms の ころっ 遅延で順に点灯します。",
    "アクションリンクは画面遷移を防ぎ、相談受付可があればその状態へ切り替えます。",
  ],
  related: ["badge", "status-pill", "approval-gate"],
};

export const portfolioAiFlowsPages: CatalogPage[] = [
  promptBarPage,
  thinkingTracePage,
  streamTextBlockPage,
  citationChipPage,
  approvalGatePage,
  shortcutSheetPage,
  onboardingChecklistPage,
  systemStatusStripPage,
];
