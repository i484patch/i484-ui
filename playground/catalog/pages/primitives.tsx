import { Check, Warning } from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";

import { Button } from "../../../src/components/button.tsx";
import { useI484Theme } from "../../../src/components/provider.tsx";
import {
  getContrastRatio,
  I484_NEUTRAL_ACCENT,
  I484_PALETTE,
} from "../../../src/tokens/palette.ts";
import type { I484AccentDef, I484ThemeId } from "../../../src/tokens/palette.ts";
import { useCompletionEcho } from "../../../src/utils/completion-echo.ts";
import { useInputModality } from "../../../src/utils/input-modality.ts";
import type { CatalogPage } from "../types.ts";
import { CodeBlock, DocSection } from "../ui.tsx";

const PRESS_TOKENS = ["--i484-dur-press", "--i484-press-y", "--i484-press-scale"] as const;

const PRESS_KINDS = [
  {
    id: "grain",
    token: "translateY(var(--i484-press-y)) scale(var(--i484-press-scale))",
    title: "grain",
    ja: "粒の押下",
    detail: "1px 沈み込み + 0.985 倍。接地影は圧縮されて消える。",
  },
  {
    id: "row",
    token: "background-color: var(--i484-grain-hover)",
    title: "row",
    ja: "行・フルブリード",
    detail: "変形せず、背景と内側の影だけを沈める。",
  },
  {
    id: "key",
    token: "translateY(calc(var(--i484-press-y) * 2))",
    title: "key",
    ja: "メカニカルキー",
    detail: "2 倍の深さで沈み、3px のキー影を 1px に圧縮する。",
  },
] as const;

type PressKind = (typeof PRESS_KINDS)[number]["id"];

function useCssTokenValues(names: readonly string[]): Record<string, string> {
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }
    const read = () => {
      const computed = window.getComputedStyle(document.documentElement);
      const next: Record<string, string> = {};
      for (const name of names) {
        next[name] = computed.getPropertyValue(name).trim() || "—";
      }
      setValues(next);
    };
    read();
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    media?.addEventListener?.("change", read);
    return () => media?.removeEventListener?.("change", read);
  }, [names]);
  return values;
}

/* ============================================================================
 * 1. Press primitives (くっ)
 * ============================================================================ */

function PressPrimitivesSection() {
  const tokens = useCssTokenValues(PRESS_TOKENS);
  const [counts, setCounts] = useState<Record<PressKind, number>>({
    grain: 0,
    row: 0,
    key: 0,
  });

  return (
    <DocSection
      description="押下の 3 プリミティブを横並びで押し比べます。トークン 1 つで沈み込み量・スケール・時間が全コンポーネントに反映されます。"
      title="Press Primitives（くっ）"
    >
      <div className="docs-primTokenRow" aria-label="押下トークンの現在値">
        {PRESS_TOKENS.map((name) => (
          <span className="docs-primTokenChip" key={name}>
            <code>{name}</code>
            <strong>{tokens[name] ?? "—"}</strong>
          </span>
        ))}
      </div>

      <div className="docs-primPressGrid">
        {PRESS_KINDS.map((kind) => (
          <button
            className={
              kind.id === "key" ? "docs-primPressCard docs-primPressCardKey" : "docs-primPressCard"
            }
            data-i484-focus="ring"
            data-i484-press={kind.id}
            data-i484-surface="grain"
            key={kind.id}
            onClick={() =>
              setCounts((current) => ({ ...current, [kind.id]: current[kind.id] + 1 }))
            }
            type="button"
          >
            <span className="docs-primPressKind">{kind.title}</span>
            <span className="docs-primPressJa">{kind.ja}</span>
            <span className="docs-primPressDetail">{kind.detail}</span>
            <code className="docs-primPressToken">{kind.token}</code>
            <span aria-live="polite" className="docs-primPressCount">
              press: {counts[kind.id]}
            </span>
          </button>
        ))}
      </div>

      <CodeBlock
        code={`<button data-i484-press="grain" data-i484-focus="ring" data-i484-surface="grain">
  粒の押下
</button>`}
        compact
        filename="press.tsx"
      />
    </DocSection>
  );
}

/* ============================================================================
 * 2. 6 motion vocabularies live bench
 * ============================================================================ */

function ModalityTester() {
  const { modality, instant, containerProps } = useInputModality();
  const [right, setRight] = useState(false);

  return (
    <div className="docs-primModalityCard">
      <div className="docs-primModalityHead">
        <div>
          <p className="docs-primBenchJa">Keyboard 0ms vs Pointer</p>
          <p className="docs-primModalityHint">
            クリック / タップは すーっ glide、矢印キー・Enter・Space は 0ms instant。
          </p>
        </div>
        <output
          aria-live="polite"
          className="docs-primModalityStatus"
          data-instant={instant ? "true" : "false"}
        >
          {modality === "keyboard" ? "keyboard → 0ms instant" : "pointer → すーっ glide"}
        </output>
      </div>

      <button
        aria-label="入力モダリティ検証。クリックで往復、左右キーで移動"
        className="docs-primModalityStage"
        data-i484-focus="ring"
        onClick={() => setRight((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            setRight(false);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            setRight(true);
          }
        }}
        type="button"
        {...containerProps}
      >
        <span
          aria-hidden="true"
          className="docs-primModalityCube"
          data-right={right ? "true" : "false"}
          style={{
            transitionDuration: instant
              ? "0ms"
              : "calc(var(--i484-dur-settle) * var(--i484-dur-scale))",
            transitionProperty: "transform",
            transitionTimingFunction: "var(--i484-ease-glide)",
          }}
        />
      </button>
      <p className="docs-primCaption">
        直前の入力が pointer なら 220ms の すーっ、keyboard なら 0ms で即座に切り替わります。
      </p>
    </div>
  );
}

function ExitEchoSpecimen({ cleanupMs }: { cleanupMs?: number }) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const echo = useCompletionEcho(triggerRef, cleanupMs === undefined ? undefined : { cleanupMs });
  const [exitKey, setExitKey] = useState(0);

  return (
    <div className="docs-primBenchStage">
      <span aria-hidden="true" className="docs-primExitStage">
        {exitKey > 0 ? (
          <span className="docs-primExitChip docs-primExitChipRun" key={`exit-${exitKey}`} />
        ) : (
          <span className="docs-primExitChip" />
        )}
      </span>
      <Button
        onClick={() => {
          echo.trigger();
          setExitKey((current) => current + 1);
        }}
        ref={triggerRef}
        size="sm"
        variant="secondary"
      >
        ぱつっ を再生
        {echo.echoes.map((key) => (
          <span
            aria-hidden="true"
            className="docs-primEchoFrame"
            data-i484-echo=""
            data-i484-echo-tone="accent"
            key={key}
            onAnimationEnd={() => echo.handleAnimationEnd(key)}
          />
        ))}
      </Button>
    </div>
  );
}

const MOTION_MODES = [
  { id: "normal", label: "通常 1×" },
  { id: "slow", label: "Slow-mo ×4" },
  { id: "reduced", label: "Reduced 0ms" },
] as const;

type MotionMode = (typeof MOTION_MODES)[number]["id"];

function MotionBenchSection() {
  const [detentKey, setDetentKey] = useState(0);
  const [glideOn, setGlideOn] = useState(false);
  const [settleKey, setSettleKey] = useState(0);
  const [cascadeKey, setCascadeKey] = useState(0);
  const [pressCount, setPressCount] = useState(0);
  const [motionMode, setMotionMode] = useState<MotionMode>("normal");
  const slowMoStyle =
    motionMode === "slow" ? ({ ["--i484-dur-scale" as string]: 4 } as CSSProperties) : undefined;

  return (
    <DocSection
      description="6 語彙（くっ / こりっ / すーっ / ぴたっ / ぱつっ / ころっ）と、キーボード 0ms の入力モダリティを実際に押して確かめます。下の速度切替で Slow-mo ×4 と Reduced 0ms を Motion Bench 内で検証できます。"
      title="6 Motion Vocabularies Live Bench"
    >
      <fieldset aria-label="モーション再生速度" className="docs-primModeSwitch">
        {MOTION_MODES.map((mode) => (
          <button
            aria-pressed={motionMode === mode.id}
            className="docs-primModeBtn"
            data-i484-focus="ring"
            data-i484-press="row"
            data-i484-surface="grain"
            key={mode.id}
            onClick={() => setMotionMode(mode.id)}
            type="button"
          >
            {mode.label}
          </button>
        ))}
      </fieldset>
      <div
        className="docs-primMotionScope"
        data-i484-reduced-motion={motionMode === "reduced" ? "true" : undefined}
        style={slowMoStyle}
      >
        <div className="docs-primBenchGrid">
          <article className="docs-primBenchCard">
            <header className="docs-primBenchHead">
              <span className="docs-primBenchJa">くっ</span>
              <span className="docs-primBenchEn">press</span>
            </header>
            <div className="docs-primBenchStage">
              <button
                className="docs-primCubeBtn"
                data-i484-focus="ring"
                data-i484-press="grain"
                onClick={() => setPressCount((current) => current + 1)}
                type="button"
              >
                くっ
              </button>
            </div>
            <p className="docs-primCaption">押し続けて 60ms の底付きを確認（{pressCount} 回）</p>
          </article>

          <article className="docs-primBenchCard">
            <header className="docs-primBenchHead">
              <span className="docs-primBenchJa">こりっ</span>
              <span className="docs-primBenchEn">detent</span>
            </header>
            <div className="docs-primBenchStage">
              <span
                aria-hidden="true"
                className={detentKey > 0 ? "docs-primChip docs-primDetentChipRun" : "docs-primChip"}
                key={`detent-${detentKey}`}
              />
            </div>
            <Button
              onClick={() => setDetentKey((current) => current + 1)}
              size="sm"
              variant="secondary"
            >
              こりっ を再生
            </Button>
          </article>

          <article className="docs-primBenchCard">
            <header className="docs-primBenchHead">
              <span className="docs-primBenchJa">すーっ</span>
              <span className="docs-primBenchEn">glide</span>
            </header>
            <div className="docs-primBenchStage">
              <span aria-hidden="true" className="docs-primGlideTrack">
                <span className="docs-primGlideCube" data-on={glideOn ? "true" : "false"} />
              </span>
            </div>
            <Button onClick={() => setGlideOn((current) => !current)} size="sm" variant="secondary">
              すーっ を往復
            </Button>
          </article>

          <article className="docs-primBenchCard">
            <header className="docs-primBenchHead">
              <span className="docs-primBenchJa">ぴたっ</span>
              <span className="docs-primBenchEn">settle</span>
            </header>
            <div className="docs-primBenchStage">
              <span
                aria-hidden="true"
                className={settleKey > 0 ? "docs-primChip docs-primSettleChipRun" : "docs-primChip"}
                key={`settle-${settleKey}`}
              >
                <Check size={16} weight="bold" />
              </span>
            </div>
            <Button
              onClick={() => setSettleKey((current) => current + 1)}
              size="sm"
              variant="secondary"
            >
              ぴたっ を再生
            </Button>
          </article>

          <article className="docs-primBenchCard">
            <header className="docs-primBenchHead">
              <span className="docs-primBenchJa">ぱつっ</span>
              <span className="docs-primBenchEn">exit + echo</span>
            </header>
            <ExitEchoSpecimen cleanupMs={motionMode === "slow" ? 1200 : 320} />
            <p className="docs-primCaption">110ms の退出と +6px に開く 1px 完了エコー</p>
          </article>

          <article className="docs-primBenchCard">
            <header className="docs-primBenchHead">
              <span className="docs-primBenchJa">ころっ</span>
              <span className="docs-primBenchEn">cascade 30ms</span>
            </header>
            <div className="docs-primBenchStage">
              <span className="docs-primCascadeRow" key={`cascade-${cascadeKey}`}>
                {Array.from({ length: 6 }, (_, index) => (
                  <span
                    aria-hidden="true"
                    className={
                      cascadeKey > 0
                        ? "docs-primCascadeGrain docs-primCascadeGrainRun"
                        : "docs-primCascadeGrain"
                    }
                    key={index}
                    style={{ ["--i484-i" as string]: index } as CSSProperties}
                  />
                ))}
              </span>
            </div>
            <Button
              onClick={() => setCascadeKey((current) => current + 1)}
              size="sm"
              variant="secondary"
            >
              ころっ を再生
            </Button>
          </article>

          <ModalityTester />
        </div>
      </div>
    </DocSection>
  );
}

/* ============================================================================
 * 3. 4-layer matte surfaces
 * ============================================================================ */

const SURFACE_LAYERS = [
  {
    id: "bg",
    label: "01 bg",
    role: "Base / Syrup",
    token: "--i484-bg",
    surface: undefined,
    note: "キャンバス最下層",
  },
  {
    id: "well",
    label: "03 well",
    role: "Well",
    token: "--i484-well",
    surface: "well",
    note: "窪み・トラック・メディア",
  },
  {
    id: "grain",
    label: "02 grain",
    role: "Grain",
    token: "--i484-grain",
    surface: "grain",
    note: "粒・カード・操作面",
  },
  {
    id: "float",
    label: "04 float",
    role: "Float",
    token: "--i484-float",
    surface: "float",
    note: "モーダル・ポップオーバー",
  },
] as const;

type SurfaceId = (typeof SURFACE_LAYERS)[number]["id"];

interface SurfaceReadout {
  background: string;
  border: string;
  shadow: string;
  theme: I484ThemeId;
  token: string;
}

function SurfaceLayerSection() {
  const { theme } = useI484Theme();
  const [selected, setSelected] = useState<SurfaceId>("well");
  const selectedRef = useRef<HTMLButtonElement | null>(null);
  const [readout, setReadout] = useState<SurfaceReadout>({
    background: "—",
    border: "—",
    shadow: "—",
    theme,
    token: "—",
  });

  useEffect(() => {
    const node = selectedRef.current;
    if (!node) {
      return;
    }
    const layer = SURFACE_LAYERS.find((item) => item.id === selected) ?? SURFACE_LAYERS[0];
    const computed = window.getComputedStyle(node);
    setReadout({
      background: computed.backgroundColor,
      border: computed.borderColor,
      shadow: computed.boxShadow,
      theme,
      token: computed.getPropertyValue(layer.token).trim() || "—",
    });
  }, [selected, theme]);

  const activeLayer = SURFACE_LAYERS.find((item) => item.id === selected) ?? SURFACE_LAYERS[0];

  return (
    <DocSection
      description="bg → well → grain → float の 4 層。タイルを選ぶと、背景色・1px 輪郭・接地影とトークン値を実測で確認できます。"
      title="4-Layer Surfaces（surface）"
    >
      <div className="docs-primSurfaceGrid">
        {SURFACE_LAYERS.map((layer) => {
          const active = selected === layer.id;
          const classes = [
            "docs-primSurfaceTile",
            layer.surface === undefined ? "docs-primSurfaceBg" : null,
            active ? "docs-primSurfaceTileActive" : null,
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              aria-pressed={active}
              className={classes}
              data-i484-focus="ring"
              data-i484-surface={layer.surface}
              key={layer.id}
              onClick={() => setSelected(layer.id)}
              ref={active ? selectedRef : undefined}
              type="button"
            >
              <span className="docs-primSurfaceLayer">{layer.label}</span>
              <span className="docs-primSurfaceRole">{layer.role}</span>
              <span className="docs-primSurfaceToken">{layer.token}</span>
              <span className="docs-primSurfaceNote">{layer.note}</span>
            </button>
          );
        })}
      </div>

      <div className="docs-primSurfaceReadout" aria-live="polite">
        <span className="docs-primReadoutTitle">
          {activeLayer.label} / {activeLayer.role} — {activeLayer.token} ({readout.theme})
        </span>
        <dl className="docs-primKv">
          <div>
            <dt>token value</dt>
            <dd>{readout.token}</dd>
          </div>
          <div>
            <dt>background-color</dt>
            <dd>{readout.background}</dd>
          </div>
          <div>
            <dt>border-color</dt>
            <dd>{readout.border}</dd>
          </div>
          <div>
            <dt>box-shadow</dt>
            <dd>{readout.shadow}</dd>
          </div>
        </dl>
      </div>
      <p className="docs-primCaption">
        Light では bg / grain / float が同じ白でも、1px 輪郭と接地影で層を分けます。Dark
        では背景の明度差そのものが層を分けます。
      </p>
    </DocSection>
  );
}

/* ============================================================================
 * 4. Focus ring primitives + accent-ui contrast matrix
 * ============================================================================ */

const ACCENT_OPTIONS: readonly I484AccentDef[] = [I484_NEUTRAL_ACCENT, ...I484_PALETTE];
const THEME_IDS: readonly I484ThemeId[] = ["light", "dark"];

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function mixHex(hexA: string, hexB: string, weightA: number): string {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  const channels = a.map((channel, index) =>
    Math.round(channel * weightA + (b[index] ?? 0) * (1 - weightA)),
  );
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function accentHexForTheme(accent: I484AccentDef, theme: I484ThemeId): string {
  if (accent.id !== "black") {
    return accent.hex;
  }
  return theme === "dark" ? "#ffffff" : "#000000";
}

function accentUiContrast(accent: I484AccentDef, theme: I484ThemeId): number {
  const ink = theme === "dark" ? "#f5f5f5" : "#121212";
  const surface = theme === "dark" ? "#1c1c1c" : "#ffffff";
  const accentUi = mixHex(accentHexForTheme(accent, theme), ink, 0.45);
  return getContrastRatio(accentUi, surface);
}

function FocusPrimitivesSection() {
  return (
    <DocSection
      description="ring は 2px / +2px、inset は 2px / -2px。Tab でフォーカスを当てて違いを確認し、全アクセントの --i484-accent-ui が 4 層サーフェス上で AA を満たすか確認します。"
      title="Focus Ring Primitives（focus）"
    >
      <div className="docs-primFocusRow">
        <div className="docs-primFocusItem">
          <span className="docs-primLabel">ring — outline-offset: 2px</span>
          <button
            className="docs-primFocusSpec"
            data-i484-focus="ring"
            data-i484-press="grain"
            type="button"
          >
            Tab でここへ（ring）
          </button>
        </div>
        <div className="docs-primFocusItem">
          <span className="docs-primLabel">inset — outline-offset: -2px</span>
          <button
            className="docs-primFocusSpec docs-primFocusSpecInset"
            data-i484-focus="inset"
            data-i484-press="row"
            type="button"
          >
            Tab でここへ（inset）
          </button>
        </div>
      </div>

      <div className="docs-primContrastHead" aria-hidden="true">
        <span>accent</span>
        <span>light — accent-ui</span>
        <span>dark — accent-ui</span>
      </div>
      <ul className="docs-primAccentList" aria-label="12 顔料と黒の --i484-accent-ui コントラスト">
        {ACCENT_OPTIONS.map((accent) => (
          <li className="docs-primAccentRow" key={accent.id}>
            <span className="docs-primAccentName">
              <span
                aria-hidden="true"
                className="docs-primAccentSwatch"
                style={{ backgroundColor: accent.hex, color: accent.ink }}
              />
              <span>{accent.name}</span>
              <code className="docs-primAccentId">{accent.id}</code>
            </span>
            {THEME_IDS.map((theme) => {
              const ratio = accentUiContrast(accent, theme);
              const passes = ratio >= 4.5;
              return (
                <span
                  className="docs-primContrastCell"
                  data-i484-accent={accent.id}
                  data-i484-theme={theme}
                  key={theme}
                  title={`${accent.name} / ${theme} — accent-ui とサーフェスのコントラスト`}
                >
                  <span aria-hidden="true" className="docs-primAccentUiChip" />
                  <span className="docs-primContrastRatio">{ratio.toFixed(2)}:1</span>
                  <span
                    className={
                      passes
                        ? "docs-primContrastBadge docs-primContrastBadgePass"
                        : "docs-primContrastBadge docs-primContrastBadgeFail"
                    }
                  >
                    {passes ? "AA" : "NG"}
                  </span>
                </span>
              );
            })}
          </li>
        ))}
      </ul>
      <p className="docs-primCaption">
        --i484-accent-ui（accent 45% + base-ink 55%）を各テーマのベースサーフェスと比較。4.5:1
        以上を AA と表示しています。
      </p>
    </DocSection>
  );
}

/* ============================================================================
 * 5. Completion echo (ぱつっ)
 * ============================================================================ */

function EchoTrigger({
  danger = false,
  label,
  tone,
}: {
  danger?: boolean;
  label: string;
  tone: "accent" | "danger";
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const echo = useCompletionEcho(ref);

  return (
    <button
      className={
        danger ? "docs-primEchoTrigger docs-primEchoTriggerDanger" : "docs-primEchoTrigger"
      }
      data-i484-focus="ring"
      data-i484-press="grain"
      data-i484-surface="grain"
      onClick={() => echo.trigger()}
      ref={ref}
      type="button"
    >
      {echo.echoes.map((key) => (
        <span
          aria-hidden="true"
          className="docs-primEchoFrame"
          data-i484-echo=""
          data-i484-echo-tone={tone}
          key={key}
          onAnimationEnd={() => echo.handleAnimationEnd(key)}
        />
      ))}
      <span className="docs-primEchoLabel">
        {danger ? <Warning size={15} weight="bold" /> : <Check size={15} weight="bold" />}
        {label}
      </span>
    </button>
  );
}

function CompletionEchoSection() {
  return (
    <DocSection
      description="[data-i484-echo] は 1px の輪郭が +6px に開いて 140ms で消える ぱつっ の完了エコー。tone 属性で accent / danger を切り替えます。"
      title="Completion Echo（echo）"
    >
      <div className="docs-primEchoRow">
        <EchoTrigger label="accent エコーを再生" tone="accent" />
        <EchoTrigger danger label="danger エコーを再生" tone="danger" />
      </div>
      <p className="docs-primCaption">
        prefers-reduced-motion または data-i484-reduced-motion=&quot;true&quot;
        ではエコーを表示しません。
      </p>
    </DocSection>
  );
}

function PrimitivesBody() {
  return (
    <>
      <p>
        共有プリミティブ層は <code>tokens.css</code> の <code>@layer i484.primitives</code> と 2
        つのフック（<code>useCompletionEcho</code> / <code>useInputModality</code>）で構成されます。
        ここでは押下・フォーカス・4 層サーフェス・完了エコーと 6
        語彙モーションを一か所で検証できます。
      </p>
      <PressPrimitivesSection />
      <MotionBenchSection />
      <SurfaceLayerSection />
      <FocusPrimitivesSection />
      <CompletionEchoSection />
    </>
  );
}

export const primitivesPages: CatalogPage[] = [
  {
    slug: "primitives",
    title: "プリミティブ",
    subtitle: "Interaction & Motion Primitives",
    group: "foundations",
    description:
      "押下（くっ）・フォーカス・4 層サーフェス・完了エコー（ぱつっ）と 6 語彙モーションを、実際に触れて確認できる共有プリミティブ層。",
    keywords: [
      "primitives",
      "プリミティブ",
      "interaction",
      "motion",
      "press",
      "focus",
      "surface",
      "echo",
      "くっ",
      "こりっ",
      "すーっ",
      "ぴたっ",
      "ぱつっ",
      "ころっ",
      "0ms",
      "modality",
    ],
    components: ["Button", "useCompletionEcho", "useInputModality"],
    body: () => <PrimitivesBody />,
  },
];
