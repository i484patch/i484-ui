import {
  AudioPlate,
  BrowserFrame,
  CodeDiffFrame,
  DeviceFrame,
  LinkEmbedCard,
  ProjectIndexTable,
  TerminalFrame,
  VideoFrame,
} from "../../../src/components/portfolio-embeds.tsx";
import type { CatalogPage } from "../types.ts";

const videoFramePage: CatalogPage = {
  slug: "video-frame",
  title: "VideoFrame",
  subtitle: "動画額装 + 硬質コントロールバー",
  group: "cards",
  signature: true,
  description:
    "動画を 1px 罫の額装に収め、モーダル内で再生・シーク・速度・ミュート・全画面を操作できるプレーヤー。src・youtubeId・オフラインデモの 3 モードに対応します。",
  components: ["VideoFrame"],
  keywords: ["VideoFrame", "video", "youtube", "player", "modal", "動画", "再生", "速度"],
  examples: [
    {
      id: "offline-demo",
      title: "オフライン再生デモ",
      description:
        "src も youtubeId も渡さない場合はネットワーク不要の標本デモとして動作します。モーダルを開くと 0.5×〜2.0× の速度切替、ミュート、全画面、シークバーが使えます。",
      code: "<VideoFrame />",
      render: () => <VideoFrame />,
    },
    {
      id: "youtube",
      title: "YouTube 埋め込み",
      description:
        "youtubeId を渡すと YouTube の埋め込みプレーヤーを読み込み、カスタムコントロールから postMessage で再生を制御します。",
      code: '<VideoFrame title="YouTube specimen" youtubeId="aqz-KE-bpKQ" />',
      render: () => <VideoFrame title="YouTube specimen" youtubeId="aqz-KE-bpKQ" />,
    },
  ],
  props: [
    {
      name: "src",
      type: "string",
      description: "ネイティブ <video> の動画 URL。指定時は youtubeId より優先されます。",
    },
    {
      name: "youtubeId",
      type: "string",
      description: "YouTube 動画 ID。IFrame API の postMessage でカスタム操作します。",
    },
    { name: "poster", type: "string", description: "ネイティブ動画のポスター画像 URL。" },
    { name: "title", type: "string", description: "モーダルに表示するプレーヤータイトル。" },
    { name: "caption", type: "string", description: "額装フッター左の仕様キャプション。" },
    {
      name: "meta",
      type: "string",
      defaultValue: '"16:9 / 4K / 01:42"',
      description: "額装ヘッダー右のメタ情報。",
    },
    {
      name: "durationSeconds",
      type: "number",
      defaultValue: "102",
      description: "オフラインデモの総再生時間（秒）。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "再生モーダルは aria-modal と見出し ID を持ち、Escape キーで閉じられます。",
    "再生・一時停止・速度・ミュート・全画面の各コントロールは aria-label と aria-pressed を持ちます。",
    "シークバーは input[type=range] で、現在時刻と総時間を aria-valuetext に読み上げます。",
    "prefers-reduced-motion では開閉アニメーションを無効化します。",
  ],
  notes: [
    "YouTube 埋め込みは youtube-nocookie.com の enablejsapi=1 を使用します。",
    "オフラインモードでは 200ms 刻みのタイマーで 0.5×〜2.0× の速度を反映します。",
  ],
  related: ["audio-plate", "browser-frame", "device-frame"],
};

const browserFramePage: CatalogPage = {
  slug: "browser-frame",
  title: "BrowserFrame",
  subtitle: "1px ブラウザクローム",
  group: "cards",
  signature: true,
  description:
    "1px 罫のブラウザウィンドウに URL バー・コピー・履歴・Desktop / Mobile 幅切替を備えた額装コンポーネント。任意のページを children として埋め込めます。",
  components: ["BrowserFrame"],
  keywords: ["BrowserFrame", "browser", "chrome", "url", "viewport", "ブラウザ", "額装"],
  examples: [
    {
      id: "specimen",
      title: "標本サイトの閲覧",
      description:
        "内蔵の標本サイトを Works / Profile へ移動でき、戻る・進む・再読み込みと URL コピー、Desktop / Mobile 幅の切替を試せます。",
      code: "<BrowserFrame />",
      render: () => <BrowserFrame />,
    },
    {
      id: "children",
      title: "任意ページの埋め込み",
      description: "children を渡すと URL バーとクロームを保ったまま独自のページ内容を表示します。",
      code: `<BrowserFrame title="Custom page" url="https://example.com/demo">
  <p>Embedded page body</p>
</BrowserFrame>`,
      render: () => (
        <BrowserFrame title="Custom page" url="https://example.com/demo">
          <p style={{ margin: 0 }}>Embedded page body</p>
        </BrowserFrame>
      ),
    },
  ],
  props: [
    {
      name: "url",
      type: "string",
      description: "URL バーに表示する固定 URL。省略時は標本サイトのパスを表示します。",
    },
    { name: "title", type: "string", description: "ビューポート領域のアクセシブル名。" },
    {
      name: "children",
      type: "ReactNode",
      description: "ビューポート内に描画する任意ページ内容。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "戻る・進む・再読み込み・幅切替の各ボタンは日本語の aria-label を持ちます。",
    "URL バーは取得可能な URL をタイトル属性にも保持し、CopyButton でコピーできます。",
    "Device 切替は aria-pressed で現在の幅モードを示します。",
  ],
  notes: [
    "内蔵標本ページはネットワークに接続せず、すべてローカル状態で遷移します。",
    "Mobile 幅は 1px 枠のビューポート内でページを縦に組み替えます。",
  ],
  related: ["device-frame", "video-frame", "link-embed-card"],
};

const deviceFramePage: CatalogPage = {
  slug: "device-frame",
  title: "DeviceFrame",
  subtitle: "Phone / Tablet 硬質筐体",
  group: "cards",
  signature: true,
  description:
    "Phone / Tablet と縦横を切り替えられる 1px 筐体に、スクロール可能な標本画面を収めたデバイス額装。children で独自のアプリ画面も表示できます。",
  components: ["DeviceFrame"],
  keywords: ["DeviceFrame", "phone", "tablet", "portrait", "landscape", "筐体", "モバイル"],
  examples: [
    {
      id: "specimen",
      title: "展示アプリの標本",
      description: "Phone / Tablet と縦 / 横を切り替え、展示・図録・地図の 3 タブを操作できます。",
      code: "<DeviceFrame />",
      render: () => <DeviceFrame />,
    },
    {
      id: "children",
      title: "独自画面の埋め込み",
      description: "children を渡すと筐体とステータスバーを残して画面内容だけを差し替えます。",
      code: `<DeviceFrame defaultDevice="tablet" defaultOrientation="landscape">
  <p style={{ padding: 16 }}>Custom app screen</p>
</DeviceFrame>`,
      render: () => (
        <DeviceFrame defaultDevice="tablet" defaultOrientation="landscape">
          <p style={{ padding: 16 }}>Custom app screen</p>
        </DeviceFrame>
      ),
    },
  ],
  props: [
    {
      name: "defaultDevice",
      type: '"phone" | "tablet"',
      defaultValue: '"phone"',
      description: "初期の端末種別。",
    },
    {
      name: "defaultOrientation",
      type: '"portrait" | "landscape"',
      defaultValue: '"portrait"',
      description: "初期の画面の向き。",
    },
    { name: "children", type: "ReactNode", description: "筐体内に表示する任意の画面内容。" },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "端末種別・画面の向きの切替は fieldset と aria-label でグループ化され、各ボタンは aria-pressed を持ちます。",
    "画面領域はスクロール可能なリージョンとしてアクセシブル名を持ちます。",
  ],
  notes: ["1px の筐体枠と下方向の硬い影で、柔らかい影や角丸過多を避けています。"],
  related: ["browser-frame", "video-frame", "project-index-table"],
};

const terminalFramePage: CatalogPage = {
  slug: "terminal-frame",
  title: "TerminalFrame",
  subtitle: "硬質ターミナル実行窓",
  group: "data-display",
  signature: true,
  description:
    "コマンドタブと CopyButton、30ms 間隔で流れる出力ストリーム、経過時間付きステータスを備えたターミナル額装。commands で独自の実行手順を渡せます。",
  components: ["TerminalFrame"],
  keywords: ["TerminalFrame", "terminal", "command", "stream", "CLI", "ターミナル", "コマンド"],
  examples: [
    {
      id: "specimen",
      title: "3 コマンドの実行デモ",
      description:
        "pnpm add / pnpm check / pnpm build のタブを切り替え、実行すると出力が 30ms ごとに流れます。",
      code: "<TerminalFrame />",
      render: () => <TerminalFrame />,
    },
    {
      id: "custom-commands",
      title: "独自コマンド",
      description: "commands 配列でタブ名・コマンド・出力行・経過時間を差し替えられます。",
      code: `<TerminalFrame
  commands={[
    { id: "lint", tab: "pnpm lint", command: "pnpm lint", elapsed: "0.3s", lines: ["Checked 12 files", "Done"] },
  ]}
/>`,
      render: () => (
        <TerminalFrame
          commands={[
            {
              id: "lint",
              tab: "pnpm lint",
              command: "pnpm lint",
              elapsed: "0.3s",
              lines: ["Checked 12 files", "Done"],
            },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "commands",
      type: "readonly TerminalCommandDef[]",
      description: "タブごとのコマンド定義。id / tab / command / elapsed / lines を持ちます。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "コマンド選択は tablist / tab / tabpanel の ARIA パターンを持ち、左右矢印キーで移動できます。",
    "実行ボタンは実行中のみ disabled になり、出力領域は aria-labelledby で現在のタブに紐づきます。",
  ],
  notes: [
    "出力行は 1 行あたり 30ms の cascading interval で表示されます。",
    "コピーボタンは選択中のコマンド文字列をコピーします。",
  ],
  related: ["code-diff-frame", "terminal-window", "copy-button"],
};

const linkEmbedCardPage: CatalogPage = {
  slug: "link-embed-card",
  title: "LinkEmbedCard",
  subtitle: "2 ペイン OGP 標本カード",
  group: "cards",
  signature: true,
  description:
    "記事のタイトル・抜粋・タグ・日付メタと表紙プレートを 2 ペインで構成した OGP 標本カード。Full / Compact の密度切替と URL コピーを備えます。",
  components: ["LinkEmbedCard"],
  keywords: ["LinkEmbedCard", "OGP", "link", "embed", "card", "リンク", "埋め込み"],
  examples: [
    {
      id: "default",
      title: "Full / Compact 切替",
      description: "Full と Compact を切り替えると、抜粋とメタの表示密度が変わります。",
      code: "<LinkEmbedCard />",
      render: () => <LinkEmbedCard />,
    },
    {
      id: "custom",
      title: "カスタム記事",
      description:
        "title / excerpt / tags / domain などを差し替えて任意の記事カードとして使えます。",
      code: `<LinkEmbedCard
  domain="example.org"
  title="Custom embed title"
  excerpt="Custom excerpt."
  tags={["ALPHA", "BETA"]}
  url="https://example.org/post"
/>`,
      render: () => (
        <LinkEmbedCard
          coverIndex="07"
          coverTitle="Custom cover"
          domain="example.org"
          excerpt="Custom excerpt."
          meta="2026.01.01 / 3 MIN READ"
          tags={["ALPHA", "BETA"]}
          title="Custom embed title"
          url="https://example.org/post"
        />
      ),
    },
  ],
  props: [
    { name: "url", type: "string", description: "コピー対象の URL。" },
    { name: "domain", type: "string", description: "出典ドメイン表示。" },
    { name: "title", type: "string", description: "記事タイトル。" },
    { name: "excerpt", type: "string", description: "Full 表示時の抜粋文。" },
    { name: "tags", type: "readonly string[]", description: "カード下部のタグ一覧。" },
    { name: "meta", type: "string", description: "日付・読了時間などのメタ文字列。" },
    { name: "coverTitle", type: "string", description: "右ペイン表紙のタイトル。" },
    { name: "coverIndex", type: "string", description: "右ペイン表紙の番号。" },
    {
      name: "defaultLayout",
      type: '"full" | "compact"',
      defaultValue: '"full"',
      description: "初期の表示密度。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "表示密度切替は fieldset でグループ化され、各ボタンは aria-pressed を持ちます。",
    "タグ一覧は ul / li で、aria-label によりタグ一覧であることを示します。",
  ],
  notes: [
    "Compact では抜粋とメタを省略し、表紙プレートを細い列に折りたたみます。",
    "表紙プレートは装飾として aria-hidden になっています。",
  ],
  related: ["browser-frame", "card", "copy-button"],
};

const audioPlatePage: CatalogPage = {
  slug: "audio-plate",
  title: "AudioPlate",
  subtitle: "粒キューブ波形オーディオ標本",
  group: "cards",
  signature: true,
  description:
    "角丸キューブを縦に積んだ粒カラムで波形を描くオーディオ標本。再生ヘッドが通過したカラムは 2.5px 弾んでアクセントへ反転し、再生・シーク・速度切替で音源の標本を確認できます。",
  components: ["AudioPlate"],
  keywords: ["AudioPlate", "audio", "waveform", "grain", "cube", "音声", "波形", "速度"],
  examples: [
    {
      id: "default",
      title: "粒キューブ波形",
      description:
        "再生すると各カラムのキューブが 30ms の stagger で弾み、アクセント色へ反転してから落ち着きます。シークバーで任意の位置へ移動できます。",
      code: "<AudioPlate />",
      render: () => <AudioPlate />,
    },
    {
      id: "custom-track",
      title: "トラック情報の差し替え",
      description: "タイトル・サブタイトル・キッカー・再生時間・開始位置を指定できます。",
      code: `<AudioPlate
  title="静かな作業場"
  subtitle="Field Recording / 2026"
  durationSeconds={60}
  startSeconds={0}
/>`,
      render: () => (
        <AudioPlate
          durationSeconds={60}
          kicker="RECORDING NOTE 01 — STUDIO"
          startSeconds={0}
          subtitle="Field Recording / 2026"
          title="静かな作業場"
        />
      ),
    },
  ],
  props: [
    { name: "title", type: "string", description: "トラックタイトル。" },
    { name: "subtitle", type: "string", description: "トラックのサブタイトル。" },
    { name: "kicker", type: "string", description: "タイトル上の小さなキッカー。" },
    {
      name: "durationSeconds",
      type: "number",
      defaultValue: "84",
      description: "再生時間（秒）。",
    },
    {
      name: "startSeconds",
      type: "number",
      defaultValue: "18",
      description: "初期の再生位置（秒）。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "再生・一時停止・速度切替・シークバーはそれぞれ aria-label を持ちます。",
    "波形カラムは装飾として aria-hidden にし、時刻は等幅数字で読みやすく表示します。",
    "prefers-reduced-motion ではキューブのアニメーションとトランジションを無効化します。",
  ],
  notes: [
    "波形は 48 カラム × 最大 16 個の 1.5px 角丸キューブで構成しています。",
    "速度は 1.0× / 1.5× / 2.0× の 3 段階です。",
  ],
  related: ["video-frame", "waveform", "kpi-strip"],
};

const codeDiffFramePage: CatalogPage = {
  slug: "code-diff-frame",
  title: "CodeDiffFrame",
  subtitle: "コード差分額装",
  group: "data-display",
  signature: true,
  description:
    "ファイル名・増減行数バッジ・Unified / Split 切替・パッチコピーを備えたコード差分ビューア。rows で任意の差分データを表示できます。",
  components: ["CodeDiffFrame"],
  keywords: ["CodeDiffFrame", "diff", "patch", "unified", "split", "差分", "コード"],
  examples: [
    {
      id: "default",
      title: "Unified / Split 表示",
      description: "表示形式を切り替えると、同じ差分を統合表示または左右分割表示で確認できます。",
      code: "<CodeDiffFrame />",
      render: () => <CodeDiffFrame />,
    },
    {
      id: "custom",
      title: "独自の差分",
      description: "fileName / hunk / rows を差し替えて、任意のパッチを表示できます。",
      code: `<CodeDiffFrame
  fileName="src/demo.ts"
  hunk="@@ -1,2 +1,2 @@"
  rows={[
    { kind: "context", oldLine: 1, newLine: 1, text: "keep" },
    { kind: "remove", oldLine: 2, newLine: null, text: "old" },
    { kind: "add", oldLine: null, newLine: 2, text: "new" },
  ]}
/>`,
      render: () => (
        <CodeDiffFrame
          fileName="src/demo.ts"
          hunk="@@ -1,2 +1,2 @@"
          rows={[
            { kind: "context", oldLine: 1, newLine: 1, text: "keep" },
            { kind: "remove", oldLine: 2, newLine: null, text: "old" },
            { kind: "add", oldLine: null, newLine: 2, text: "new" },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "fileName",
      type: "string",
      defaultValue: '"src/components/SpecimenFrame.tsx"',
      description: "ヘッダーに表示するファイル名。",
    },
    { name: "hunk", type: "string", description: "ハンクヘッダー文字列。" },
    {
      name: "rows",
      type: "readonly DiffRow[]",
      description: "差分行の配列。kind / oldLine / newLine / text を持ちます。",
    },
    { name: "patch", type: "string", description: "コピーするパッチ文字列を明示的に指定します。" },
    {
      name: "defaultView",
      type: '"unified" | "split"',
      defaultValue: '"unified"',
      description: "初期の表示形式。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "Unified / Split の切替は fieldset と aria-pressed で状態を示します。",
    "差分行の領域は fieldset と aria-label で統合表示・分割表示を区別します。",
    "増減行数バッジは aria-label 付きのグループとして読み上げられます。",
  ],
  notes: [
    "行番号・記号・コードは等幅フォントと tabular-nums で揃えています。",
    "パッチは rows から自動生成され、patch を渡すと上書きできます。",
  ],
  related: ["terminal-frame", "diff-mirror-pane", "copy-button"],
};

const projectIndexTablePage: CatalogPage = {
  slug: "project-index-table",
  title: "ProjectIndexTable",
  subtitle: "ホバープレビュー付き作品アーカイブ表",
  group: "data-display",
  signature: true,
  description:
    "作品アーカイブを年・プロジェクト・役割・スタックの表で一覧し、ホバーやフォーカスに合わせて右の標本プレビューカードを切り替えるインデックス表。",
  components: ["ProjectIndexTable"],
  keywords: ["ProjectIndexTable", "archive", "table", "preview", "portfolio", "作品", "一覧"],
  examples: [
    {
      id: "default",
      title: "アーカイブ表と標本プレビュー",
      description:
        "カテゴリで絞り込み、行をホバーまたはフォーカスすると右のプレビューがぴたっと切り替わります。選択行は粒面と 1px 枠、先頭の 6×6px アクセント粒で強調されます。",
      code: "<ProjectIndexTable />",
      render: () => <ProjectIndexTable />,
    },
  ],
  props: [
    {
      name: "projects",
      type: "readonly ArchiveProject[]",
      description: "表示する作品データの配列。",
    },
    {
      name: "defaultCategory",
      type: "CategoryFilter",
      defaultValue: '"ALL"',
      description: "初期のカテゴリ絞り込み。",
    },
    { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
  ],
  a11y: [
    "作品一覧は table / th / td の意味構造を持ち、aria-label で作品アーカイブ表であることを示します。",
    "行内のボタンはフォーカス可能で、フォーカス移動に合わせてプレビューが切り替わります。",
    "プレビュー領域は aside と aria-label で選択中作品の表示であることを示します。",
  ],
  notes: [
    "選択行は左端の縦線を使わず、粒面・1px アウトライン・接地した硬い影・6×6px アクセント粒で強調します。",
    "カテゴリ件数は projects から自動集計されます。",
  ],
  related: ["changelog-entry", "pricing-ledger", "browser-frame"],
};

export const portfolioEmbedsPages: CatalogPage[] = [
  videoFramePage,
  browserFramePage,
  deviceFramePage,
  terminalFramePage,
  linkEmbedCardPage,
  audioPlatePage,
  codeDiffFramePage,
  projectIndexTablePage,
];
