import { Check } from "@phosphor-icons/react";

import { useI484Theme } from "../../../src/components/provider.tsx";
import { I484_NEUTRAL_ACCENT, I484_PALETTE, isI484PigmentId } from "../../../src/tokens/palette.ts";
import type { CatalogPage } from "../types.ts";
import { CodeBlock, DocSection } from "../ui.tsx";

const INSTALL_COMMAND =
  "pnpm add @i484patch/i484-ui @base-ui/react @phosphor-icons/react motion react react-dom";
const MONO_LIGHT = "#000000" as const;
const MONO_DARK = "#ffffff" as const;

function StartBody() {
  return (
    <>
      <DocSection title="概要">
        <p>
          @i484patch/i484-ui は「Grain &amp; Dense Elasticity（粒立ち）」にもとづく UI
          コンポーネントと、フレームワーク非依存のデザイントークンを提供するパッケージです。
        </p>
        <p>
          React Mode は React 19 と CSS Modules でコンポーネントを利用する構成、Token-Only Mode は
          tokens.css のみで CSS 変数とデータ属性を利用する構成（React 非依存）です。
        </p>
        <p>
          このカタログの見出しは Source Han Sans JP Heavy、本文は YuGothic
          系システムフォント、数値・データは M PLUS Rounded 1c（SIL OFL 1.1）で表示しています。
        </p>
        <p>
          テーマ（ライト / ダーク）と無彩色の黒（<code>black</code> / #000000、ダーク時
          #FFFFFF）＋和顔料 12
          色のアクセントカラーを組み合わせて配色を調整できます。既定のアクセントは無彩色の黒
          #000000（ダーク時 #FFFFFF）で、<code>black</code> は和顔料と同じように Card や Stamp の
          accent にも指定できます。詳しくは「テーマと色」を参照してください。
        </p>
      </DocSection>
      <DocSection title="インストール">
        <CodeBlock code={INSTALL_COMMAND} compact filename="terminal" />
      </DocSection>
      <DocSection title="使い方">
        <CodeBlock
          collapsible={false}
          filename="App.tsx"
          code={`import "@i484patch/i484-ui/styles.css";
import "@i484patch/i484-ui/fonts.css";
import { Button, I484Provider } from "@i484patch/i484-ui";

export function App() {
  return (
    <I484Provider theme="light">
      <Button variant="primary">保存する</Button>
    </I484Provider>
  );
}`}
        />
      </DocSection>
    </>
  );
}

function ThemeBody() {
  const ctx = useI484Theme();
  const activePigmentId = isI484PigmentId(ctx.accent) ? ctx.accent : null;
  const selected = activePigmentId
    ? I484_PALETTE.find((item) => item.id === activePigmentId)
    : undefined;
  const monoDisplayHex = ctx.theme === "dark" ? MONO_DARK : MONO_LIGHT;
  const isMono = activePigmentId === null;
  const currentLabel = selected
    ? `${selected.name} ${selected.hex}`
    : `無彩色の黒 ${monoDisplayHex}`;

  return (
    <div className="docs-themePage">
      <p style={{ margin: 0 }}>
        既定のアクセントカラーは無彩色の黒 <code>black</code>（#000000、ダーク時
        #FFFFFF）です。右上の「テーマ」からライト / ダーク、無彩色の黒と和顔料 12 色を選択できます。
        <code>black</code> は <code>data-i484-accent=&quot;black&quot;</code> として Card や Stamp
        など和顔料を受け付ける場所すべてに置けます。
      </p>
      <p style={{ margin: 0 }}>
        下の無彩色の黒と和顔料 12
        色のスウォッチをクリックすると、アクセントカラーをその場で試せます。I484_PALETTE は 12
        色の和顔料のみを保ち、無彩色の黒は I484_NEUTRAL_ACCENT として別枠です。RTL
        表示はコンポーネントのデモにのみ適用され、このページ自体は LTR のままです。
      </p>
      <fieldset aria-label="アクセントカラー" className="docs-themeSwatches">
        <button
          aria-label={`黒（無彩）（${MONO_LIGHT}）`}
          aria-pressed={isMono}
          className="docs-themeSwatch docs-themeSwatchMono"
          onClick={() =>
            ctx.startTransition("pigment", () => ctx.setAccent(I484_NEUTRAL_ACCENT.id))
          }
          title={`黒（無彩） ${MONO_LIGHT}（id: black / ダーク時 ${MONO_DARK}）`}
          type="button"
        >
          {isMono ? <Check aria-hidden="true" size={14} weight="bold" /> : null}
        </button>
        {I484_PALETTE.map((swatch) => {
          const active = activePigmentId === swatch.id;
          return (
            <button
              aria-label={`${swatch.name}（${swatch.hex}）`}
              aria-pressed={active}
              className="docs-themeSwatch"
              key={swatch.id}
              onClick={() => ctx.startTransition("pigment", () => ctx.setAccent(swatch.id))}
              style={{ backgroundColor: swatch.hex, color: swatch.ink }}
              title={`${swatch.name} ${swatch.hex}`}
              type="button"
            >
              {active ? <Check aria-hidden="true" size={14} weight="bold" /> : null}
            </button>
          );
        })}
      </fieldset>
      <p className="docs-themeCurrent">{currentLabel}</p>
    </div>
  );
}

export const startPages: CatalogPage[] = [
  {
    slug: "introduction",
    title: "はじめに",
    subtitle: "Getting Started",
    group: "docs",
    description: "パッケージの導入、React Mode / Token-Only Mode、テーマと色の概要。",
    keywords: ["introduction", "はじめに", "install", "インストール", "使い方", "start"],
    components: ["I484Provider"],
    body: () => <StartBody />,
  },
  {
    slug: "colors",
    title: "テーマと色",
    subtitle: "Themes & Pigments",
    group: "foundations",
    description:
      '無彩色の黒（"black" / #000000、ダーク時 #FFFFFF）と和顔料 12 色からアクセントカラーを試せます。',
    keywords: [
      "theme",
      "color",
      "テーマ",
      "色",
      "palette",
      "pigment",
      "顔料",
      "黒",
      "無彩色",
      "12色",
    ],
    components: ["I484_PALETTE", "I484_NEUTRAL_ACCENT", "I484Provider"],
    body: () => <ThemeBody />,
  },
];
