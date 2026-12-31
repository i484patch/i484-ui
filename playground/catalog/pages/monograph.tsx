import { ArtFrame } from "../../../src/components/art-frame.tsx";
import { Button } from "../../../src/components/button.tsx";
import { ChapterOpener, Colophon } from "../../../src/components/monograph.tsx";
import { Stamp } from "../../../src/components/stamp.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol } from "../ui.tsx";

const PLATE_BG = "var(--i484-well)";

function PlateSample() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "4 / 3",
        overflow: "hidden",
        background: PLATE_BG,
        borderRadius: "var(--i484-radius-sm)",
      }}
    >
      <span
        style={{
          position: "absolute",
          insetBlockStart: "16%",
          insetInlineStart: "12%",
          width: "34%",
          aspectRatio: "1 / 1",
          background: "var(--i484-accent)",
          borderRadius: "var(--i484-radius-sm)",
        }}
      />
      <span
        style={{
          position: "absolute",
          insetBlockEnd: "14%",
          insetInlineEnd: "10%",
          width: "42%",
          height: "1px",
          background: "var(--i484-hairline-strong)",
        }}
      />
    </div>
  );
}

function ChapterOpenerDemo() {
  return (
    <div style={{ width: "100%", maxWidth: 960 }}>
      <ChapterOpener
        actions={
          <>
            <Button size="sm" variant="primary">
              章を読む
            </Button>
            <Button size="sm" variant="secondary">
              目次を見る
            </Button>
          </>
        }
        chapter="01"
        lead={
          <p>
            余白・罫線・書体の比率を 12
            列グリッドに落とし込み、章の入口で読者の視線を静かに整えるモノグラフの章扉。
          </p>
        }
        title="紙面の骨格と余白"
        visual={
          <ArtFrame caption="標準プレート" mat="none" plateCode="PL. 01" ratio="4/3">
            <PlateSample />
          </ArtFrame>
        }
      />
    </div>
  );
}

function ChapterOpenerSingleDemo() {
  return (
    <div style={{ width: "100%", maxWidth: 720 }}>
      <ChapterOpener
        actions={
          <Button size="sm" variant="primary">
            序章を開く
          </Button>
        }
        chapter="02"
        lead={
          <p>
            ビジュアルプレートを持たない章では、本文が 12
            列すべてに広がり、見出しとリードの比率だけで構成します。
          </p>
        }
        title="声と余白のあいだ"
      />
    </div>
  );
}

function ColophonDemo() {
  const colophonProps = {
    edition: <Stamp code="ED" label="01 / 250" />,
    medium: "Offset ink on paper",
    project: "紙の文法",
    role: "Editorial design",
    year: "2026",
  };
  return (
    <DemoCol style={{ width: "100%", maxWidth: 880 }}>
      <Colophon {...colophonProps} />
    </DemoCol>
  );
}

function ColophonPlainDemo() {
  const colophonProps = {
    medium: "Digital / variable type",
    project: "Specimen Book",
    role: "Art direction",
    year: "2025",
  };
  return (
    <DemoCol style={{ width: "100%", maxWidth: 720 }}>
      <Colophon {...colophonProps} />
    </DemoCol>
  );
}

export const monographPages: CatalogPage[] = [
  {
    slug: "chapter-opener",
    title: "ChapterOpener",
    subtitle: "Monograph Chapter Opener",
    group: "layout",
    signature: true,
    description:
      "モノグラフの章扉を 12 列 7:5 の建築的なグリッドで組むコンポーネント。01 / CHAPTER のモノ eyebrow、display-xl の Source Han Heavy 見出し、30em に制限した 16px / 1.9 のリード、任意のアクションと右側ビジュアルプレートを備え、900px 以下で 1 カラムに折り返します。",
    keywords: [
      "ChapterOpener",
      "chapter",
      "章扉",
      "モノグラフ",
      "monograph",
      "layout",
      "display-xl",
      "typography",
    ],
    components: ["ChapterOpener"],
    examples: [
      {
        id: "full-spread",
        title: "7:5 の章扉とビジュアルプレート",
        description:
          "12 列グリッドの左 7 列に eyebrow・見出し・リード・アクション、右 5 列にプレートを置きます。",
        code: `<ChapterOpener
  chapter="01"
  title="紙面の骨格と余白"
  lead={
    <p>
      余白・罫線・書体の比率を 12 列グリッドに落とし込み、
      章の入口で読者の視線を静かに整えるモノグラフの章扉。
    </p>
  }
  actions={
    <>
      <Button size="sm" variant="primary">章を読む</Button>
      <Button size="sm" variant="secondary">目次を見る</Button>
    </>
  }
  visual={
    <ArtFrame caption="標準プレート" mat="none" plateCode="PL. 01" ratio="4/3">
      <PlateSample />
    </ArtFrame>
  }
/>`,
        render: () => <ChapterOpenerDemo />,
      },
      {
        id: "no-visual",
        title: "ビジュアルなしの 1 カラム",
        description:
          "visual を省略すると本文が 12 列すべてを使い、見出しとリードだけで構成します。",
        code: `<ChapterOpener
  chapter="02"
  title="声と余白のあいだ"
  lead={<p>ビジュアルプレートを持たない章では、本文が 12 列すべてに広がります。</p>}
  actions={<Button size="sm" variant="primary">序章を開く</Button>}
/>`,
        render: () => <ChapterOpenerSingleDemo />,
      },
    ],
    props: [
      {
        name: "chapter",
        type: "string | number",
        description: 'スラッシュの前に表示する章番号（例: "01"）。',
      },
      {
        name: "title",
        type: "ReactNode",
        description: "必須。--i484-display-xl で表示する章見出し。",
      },
      {
        name: "lead",
        type: "ReactNode",
        description: "16px / 1.9 のリード文。30em の行長に制限されます。",
      },
      {
        name: "actions",
        type: "ReactNode",
        description: "リード下に並べるアクションスロット。",
      },
      {
        name: "visual",
        type: "ReactNode",
        description: "右 5 列に置くビジュアル／プレートスロット。省略時は 1 カラム。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"CHAPTER"',
        description: "eyebrow のスラッシュ後に表示するラベル。",
      },
      {
        name: "headingLevel",
        type: "1 | 2 | 3 | 4 | 5 | 6",
        defaultValue: "2",
        description: "章見出しの見出しレベル。",
      },
      {
        name: "as",
        type: '"section" | "article" | "header" | "div"',
        defaultValue: '"section"',
        description: "ルート要素のタグ。",
      },
      {
        name: "className / style",
        type: "string / CSSProperties",
        description: "ルート要素に追加するクラスとインラインスタイル。",
      },
    ],
    a11y: [
      "ルートは aria-labelledby で章見出しと自動的に結び付きます。見出しは headingLevel でページ構造に合わせて変更できます。",
      '右の visual スロットに置く画像や SVG には、内容に応じて alt や role="img" + aria-label を指定し、装飾のみなら aria-hidden="true" にします。',
      "900px 以下では 1 カラムに折り返し、DOM 順（見出し → リード → アクション → ビジュアル）の読み上げ順を保ちます。",
    ],
    related: ["split-hero", "colophon", "container"],
  },
  {
    slug: "colophon",
    title: "Colophon",
    subtitle: "Monograph Colophon Band",
    group: "layout",
    signature: true,
    description:
      "プロジェクト・役割・年・媒体を 4 列（モバイルでは 2 列）に並べるモノグラフのコロフォン帯。1px の強ヘアラインを上端に引き、10px のモノラベルと引き締まった値、任意で版を刻む Stamp スロットを備えます。",
    keywords: [
      "Colophon",
      "colophon",
      "奥付",
      "コロフォン",
      "monograph",
      "layout",
      "Stamp",
      "クレジット",
    ],
    components: ["Colophon"],
    examples: [
      {
        id: "edition-stamp",
        title: "4 列のコロフォンと版の Stamp",
        description: "edition スロットに Stamp を渡すと、帯の右上に版情報が刻まれます。",
        code: `<Colophon
  project="紙の文法"
  role="Editorial design"
  year="2026"
  medium="Offset ink on paper"
  edition={<Stamp code="ED" label="01 / 250" />}
/>`,
        render: () => <ColophonDemo />,
      },
      {
        id: "plain",
        title: "版なしの 4 列",
        description: "edition を省略すると 1px の上罫と 4 列のラベル・値だけの静かな帯になります。",
        code: `<Colophon
  project="Specimen Book"
  role="Art direction"
  year="2025"
  medium="Digital / variable type"
/>`,
        render: () => <ColophonPlainDemo />,
      },
    ],
    props: [
      {
        name: "project",
        type: "ReactNode",
        description: "Project 列の値。",
      },
      {
        name: "role",
        type: "ReactNode",
        description: "Role 列の値。",
      },
      {
        name: "year",
        type: "ReactNode",
        description: "Year 列の値。",
      },
      {
        name: "medium",
        type: "ReactNode",
        description: "Medium 列の値。",
      },
      {
        name: "edition",
        type: "ReactNode",
        description: "任意。右上に表示する版情報スロット（Stamp を想定）。",
      },
      {
        name: "labels",
        type: "{ project?: ReactNode; role?: ReactNode; year?: ReactNode; medium?: ReactNode }",
        description: "4 列のラベルを部分的に差し替えます。既定は Project / Role / Year / Medium。",
      },
      {
        name: "as",
        type: '"section" | "footer" | "div"',
        defaultValue: '"section"',
        description: "ルート要素のタグ。",
      },
      {
        name: "className / style",
        type: "string / CSSProperties",
        description: "ルート要素に追加するクラスとインラインスタイル。",
      },
    ],
    a11y: [
      "dl / dt / dd でラベルと値を意味付けており、スクリーンリーダーでも各項目の対応が保たれます。",
      'ルートには既定で aria-label（書誌情報 / Colophon）が付きます。文書構造に合わせて as="footer" も選べます。',
      "ラベルは 10px のモノスペースですが、値は 13px のセミボールドで十分なコントラストを確保します。",
    ],
    related: ["chapter-opener", "stamp", "art-frame"],
  },
];
