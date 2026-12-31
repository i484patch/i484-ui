import {
  ArrowCounterClockwise,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CaretDown,
  CaretRight,
  ChartBar,
  Check,
  Eye,
  EyeSlash,
  Lock,
  LockOpen,
  Pause,
  Play,
  Quotes,
  SlidersHorizontal,
  Stack,
  TrendDown,
  TrendUp,
  X,
} from "@phosphor-icons/react";
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { useEffect, useId, useRef, useState } from "react";

import { useI484T } from "./i18n.tsx";
import { useOptionalI484Theme } from "./provider.tsx";

import styles from "./portfolio-publishing.module.css";

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function usePrefersReducedMotion(): boolean {
  const theme = useOptionalI484Theme();
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent): void => {
      setReduced(event.matches);
    };
    query.addEventListener("change", handleChange);
    return () => {
      query.removeEventListener("change", handleChange);
    };
  }, []);

  return Boolean(theme?.reducedMotion) || reduced;
}

/* ============================================================================
 * #09 MarqueeRibbon — grain-cube ticker belt
 * ========================================================================== */

export type MarqueeDirection = "left" | "right";
export type MarqueeSpeedId = "slow" | "standard" | "fast";

const MARQUEE_SPEEDS: readonly { id: MarqueeSpeedId; pxPerSecond: number }[] = [
  { id: "slow", pxPerSecond: 28 },
  { id: "standard", pxPerSecond: 56 },
  { id: "fast", pxPerSecond: 104 },
];

const MARQUEE_ITEMS: readonly string[] = [
  "TypeScript",
  "React 19",
  "Vite 6",
  "Playwright",
  "i484-ui",
  "Design Tokens",
  "1px ヘアライン",
  "アクセシビリティ",
];

export interface MarqueeRibbonProps {
  className?: string;
  defaultDirection?: MarqueeDirection;
  defaultPlaying?: boolean;
  defaultSpeed?: MarqueeSpeedId;
  /** Items rendered as independent nata de coco grain tiles. */
  items?: readonly string[];
}

function MarqueeListItems({
  items,
  duplicate = false,
}: {
  duplicate?: boolean;
  items: readonly string[];
}): ReactNode {
  return items.map((item, index) => (
    <li
      className={styles.marqueeItem}
      key={duplicate ? `dup-${index}-${item}` : `${index}-${item}`}
    >
      <span aria-hidden="true" className={styles.marqueeDot} />
      <span className={styles.marqueeLabel}>{item}</span>
    </li>
  ));
}

export function MarqueeRibbon({
  className,
  defaultDirection = "left",
  defaultPlaying = true,
  defaultSpeed = "standard",
  items = MARQUEE_ITEMS,
}: MarqueeRibbonProps): ReactNode {
  const t = useI484T();
  const [direction, setDirection] = useState<MarqueeDirection>(defaultDirection);
  const [speed, setSpeed] = useState<MarqueeSpeedId>(defaultSpeed);
  const [playing, setPlaying] = useState(defaultPlaying);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const trackRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);

  const speedMeta = MARQUEE_SPEEDS.find((item) => item.id === speed) ?? MARQUEE_SPEEDS[1];
  const pxPerSecond = speedMeta ? speedMeta.pxPerSecond : 56;
  const directionLabel = (value: MarqueeDirection): string =>
    value === "left" ? t("mrLeft", "左") : t("mrRight", "右");
  const speedLabel = (value: MarqueeSpeedId): string =>
    value === "slow"
      ? t("mrSlow", "遅")
      : value === "fast"
        ? t("mrFast", "速")
        : t("mrStandard", "標");
  const paused = reducedMotion || !playing || hovered || focused;

  useEffect(() => {
    if (reducedMotion) {
      offsetRef.current = 0;
      return;
    }
    const track = trackRef.current;
    const list = listRef.current;
    if (!track || !list) {
      return;
    }

    let loopWidth = list.getBoundingClientRect().width;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        loopWidth = entry.contentRect.width;
      }
    });
    resizeObserver.observe(list);

    let frameId = 0;
    let lastTime = performance.now();
    const tick = (now: number): void => {
      const elapsed = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
      lastTime = now;
      if (loopWidth > 0) {
        const delta = pxPerSecond * elapsed;
        const raw = direction === "left" ? offsetRef.current + delta : offsetRef.current - delta;
        const wrapped = ((raw % loopWidth) + loopWidth) % loopWidth;
        offsetRef.current = wrapped;
        track.style.transform = `translate3d(${-wrapped}px, 0, 0)`;
      }
      frameId = window.requestAnimationFrame(tick);
    };

    if (!paused) {
      frameId = window.requestAnimationFrame(tick);
    }
    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
    };
  }, [direction, paused, pxPerSecond, reducedMotion]);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node || reducedMotion) {
      return;
    }
    const handleEnter = (event: PointerEvent): void => {
      if (event.pointerType === "mouse") {
        setHovered(true);
      }
    };
    const handleLeave = (event: PointerEvent): void => {
      if (event.pointerType === "mouse") {
        setHovered(false);
      }
    };
    node.addEventListener("pointerenter", handleEnter);
    node.addEventListener("pointerleave", handleLeave);
    return () => {
      node.removeEventListener("pointerenter", handleEnter);
      node.removeEventListener("pointerleave", handleLeave);
      setHovered(false);
    };
  }, [reducedMotion]);

  const statusState = reducedMotion ? "static" : paused ? "paused" : "running";
  const statusLabel = reducedMotion
    ? t("mrStaticStatus", "低モーション: 静止表示")
    : !playing
      ? t("mrManualPaused", "手動停止中")
      : hovered
        ? t("mrHoverPaused", "ホバーで一時停止中")
        : focused
          ? t("mrFocusPaused", "フォーカスで一時停止中")
          : t("mrRunning", "再生中");

  return (
    <div className={cx(styles.proto, styles.marqueeRibbon, className)}>
      <section className={styles.panel} aria-label={t("mrAria", "硬質ティッカー帯")}>
        <header className={styles.panelHead}>
          <div className={styles.panelTitleGroup}>
            <span className={styles.kicker}>
              <ChartBar aria-hidden="true" size={12} weight="bold" />
              TICKER RIBBON
            </span>
            <h3 className={styles.panelTitle}>{t("mrTitle", "技術スタック帯")}</h3>
          </div>
          <div className={styles.controlRow}>
            <fieldset aria-label={t("mrDirectionAria", "流れる方向")} className={styles.segGroup}>
              {(["left", "right"] as const).map((id) => (
                <button
                  data-i484-press="grain"
                  data-i484-focus="ring"
                  aria-pressed={direction === id}
                  className={styles.segBtn}
                  disabled={reducedMotion}
                  key={id}
                  onClick={() => setDirection(id)}
                  type="button"
                >
                  {id === "left" ? (
                    <ArrowLeft aria-hidden="true" size={12} weight="bold" />
                  ) : (
                    <ArrowRight aria-hidden="true" size={12} weight="bold" />
                  )}
                  {directionLabel(id)}
                </button>
              ))}
            </fieldset>
            <fieldset aria-label={t("mrSpeedAria", "流れる速度")} className={styles.segGroup}>
              {MARQUEE_SPEEDS.map((item) => (
                <button
                  data-i484-press="grain"
                  data-i484-focus="ring"
                  aria-pressed={speed === item.id}
                  className={styles.segBtn}
                  disabled={reducedMotion}
                  key={item.id}
                  onClick={() => setSpeed(item.id)}
                  type="button"
                >
                  {speedLabel(item.id)}
                </button>
              ))}
            </fieldset>
          </div>
        </header>

        {reducedMotion ? (
          <ul aria-label={t("mrStaticAria", "技術スタック一覧")} className={styles.marqueeStatic}>
            <MarqueeListItems items={items} />
          </ul>
        ) : (
          <div className={styles.marqueeViewport} ref={viewportRef}>
            <button
              data-i484-press="grain"
              data-i484-focus="inset"
              aria-label={
                playing
                  ? t("mrPauseToggle", "ティッカーを一時停止")
                  : t("mrPlayToggle", "ティッカーを再生")
              }
              className={styles.marqueeToggle}
              onBlur={() => setFocused(false)}
              onClick={(event) => {
                setPlaying((previous) => !previous);
                event.currentTarget.blur();
              }}
              onFocus={() => setFocused(true)}
              type="button"
            >
              {playing ? (
                <Pause aria-hidden="true" size={13} weight="bold" />
              ) : (
                <Play aria-hidden="true" size={13} weight="bold" />
              )}
              <span className={styles.marqueeToggleLabel}>
                {playing ? t("mrStop", "停止") : t("mrPlay", "再生")}
              </span>
            </button>
            <div className={styles.marqueeClip}>
              <div className={styles.marqueeTrack} ref={trackRef}>
                <ul className={styles.marqueeList} ref={listRef}>
                  <MarqueeListItems items={items} />
                </ul>
                <ul aria-hidden="true" className={styles.marqueeList}>
                  <MarqueeListItems duplicate items={items} />
                </ul>
              </div>
            </div>
          </div>
        )}

        <footer className={styles.marqueeFoot}>
          <span className={styles.marqueeStatus} data-state={statusState}>
            <span aria-hidden="true" className={styles.statusSwatch} />
            {statusLabel}
          </span>
          <span className={styles.mutedMono}>
            {reducedMotion
              ? t("mrStaticNote", "OS の低モーション設定に従い静止表示しています")
              : t("mrSummary", "方向 {direction} / 速度 {speed}（{px}px/s）", {
                  direction: directionLabel(direction),
                  px: pxPerSecond,
                  speed: speedLabel(speed),
                })}
          </span>
        </footer>
      </section>
    </div>
  );
}

/* ============================================================================
 * #10 ChangelogEntry — 活動履歴・制作ログ構造
 * ========================================================================== */

export type LogType = "release" | "exhibition" | "paper";
export type LogFilterId = "all" | LogType;

export interface ChangelogEntryItem {
  id: string;
  date: string;
  version: string;
  type: LogType;
  title: string;
  summary: string;
  body: string;
  highlights: readonly string[];
  meta: readonly { label: string; value: string }[];
}

const CHANGELOG_ENTRIES: readonly ChangelogEntryItem[] = [
  {
    id: "v2-0",
    date: "2026.12",
    version: "v2.0",
    type: "release",
    title: "ポートフォリオ基盤 v2.0 を公開",
    summary: "Hard Nata de Coco v2 のトークンと 24 件の UI 試作を統合。",
    body: "デザイントークンを単一の CSS DAG に再編し、色・角丸・モーションの判断を 1 か所へ集約した。判定ボードは 2 列レイアウトと検索に対応し、試作の比較を同じ画面で完結できる。",
    highlights: [
      "CSS トークンを 5 レイヤーへ整理",
      "判定ボードに 2 列表示と検索を追加",
      "ダークテーマのコントラストを再検証",
    ],
    meta: [
      { label: "成果物", value: "i484-ui v2.0" },
      { label: "媒体", value: "Web リリース" },
      { label: "担当", value: "設計・実装" },
    ],
  },
  {
    id: "exhibition-autumn",
    date: "2026.10",
    version: "v1.9",
    type: "exhibition",
    title: "企画展「余白の採集」に出展",
    summary: "調査レポートの組版と横棒グラフを展示パネルへ展開。",
    body: "A4 の調査レポートを A1 パネルへ拡張し、罫線の太さと余白の比率はそのままに、遠景でも読める文字サイズへ調整した。会場では来場者 64 名への短い聞き取りを実施した。",
    highlights: [
      "A1 パネル 2 点と実物標本 12 点を展示",
      "会場アンケートを 64 名から回収",
      "展示構成を制作ケーススタディに記録",
    ],
    meta: [
      { label: "成果物", value: "展示パネル 2 点" },
      { label: "媒体", value: "企画展" },
      { label: "会期", value: "10.10 – 10.18" },
    ],
  },
  {
    id: "paper-survey",
    date: "2026.08",
    version: "v1.8",
    type: "paper",
    title: "回答集計の可読性に関する事例研究",
    summary: "横棒集計と表組みの比較から、読み取り時間の差を検証。",
    body: "単一選択のアンケート集計を題材に、横棒リストと数値表の 2 形式で回答者 32 名の読み取り時間と正答率を比較した。横棒リストは順位の把握が速く、数値表は差分の確認に強い傾向が見られた。",
    highlights: [
      "回答者 32 名による比較実験",
      "横棒リストは順位把握が有意に速い",
      "付録に実験用の集計テンプレートを収録",
    ],
    meta: [
      { label: "成果物", value: "研究ノート 12 頁" },
      { label: "媒体", value: "学会予稿" },
      { label: "査読", value: "あり" },
    ],
  },
  {
    id: "release-v1-8",
    date: "2026.06",
    version: "v1.8",
    type: "release",
    title: "レポートテンプレート v1.8 を配布",
    summary: "5 枠 KPI 帯と引用標本の組版規則を追加。",
    body: "表紙の指標帯を 5 枠に固定し、数値は等幅数字で揃える規則を追加した。引用は左 3px 罫と出典メタを必須とし、本文中の証言を出所まで追えるようにした。",
    highlights: [
      "表紙に 5 枠 KPI 帯の規則を追加",
      "引用標本の余白と出典メタを標準化",
      "PDF と DOCX の出力差を 0.5mm 以内に調整",
    ],
    meta: [
      { label: "成果物", value: "テンプレート一式" },
      { label: "媒体", value: "Web 配布" },
      { label: "対象", value: "調査レポート" },
    ],
  },
  {
    id: "exhibition-spring",
    date: "2026.04",
    version: "v1.6",
    type: "exhibition",
    title: "春の制作展でドキュメント設計を展示",
    summary: "紙面と Web の対になる集計 UI を並べて公開。",
    body: "同じ回答データを A4 の紙面と Web の操作画面として並置し、媒体ごとに残す情報と削る情報を比較できる構成にした。会場では紙面から Web へ遷移する動線を検証した。",
    highlights: [
      "紙面と Web を 1 組にした展示 4 組",
      "QR 経由の閲覧数を会期中に計測",
      "来場者からの改善点を 18 件記録",
    ],
    meta: [
      { label: "成果物", value: "展示 4 組" },
      { label: "媒体", value: "制作展" },
      { label: "会期", value: "04.04 – 04.12" },
    ],
  },
  {
    id: "paper-typography",
    date: "2026.02",
    version: "v1.5",
    type: "paper",
    title: "和文組版における罫線の知覚に関する考察",
    summary: "1px 罫と余白が情報のまとまりに与える影響を整理。",
    body: "表組みの罫線を 1px に統一した場合と、行間と余白だけで区切った場合を比較し、情報のまとまりの知覚に差が出る条件を整理した。罫線を減らすほど、余白の設計精度が重要になる。",
    highlights: [
      "罫線あり・なしの 2 条件を比較",
      "行間 1.5 倍以上でまとまりの評価が安定",
      "余白設計のチェックリストを付録化",
    ],
    meta: [
      { label: "成果物", value: "考察ノート 8 頁" },
      { label: "媒体", value: "研究例会" },
      { label: "査読", value: "なし" },
    ],
  },
];

export interface ChangelogEntryProps {
  className?: string;
  defaultFilter?: LogFilterId;
  /** Activity log entries; defaults to the built-in six-item specimen. */
  entries?: readonly ChangelogEntryItem[];
}

export function ChangelogEntry({
  className,
  entries = CHANGELOG_ENTRIES,
  defaultFilter = "all",
}: ChangelogEntryProps): ReactNode {
  const t = useI484T();
  const baseId = useId().replace(/:/gu, "");
  const [filter, setFilter] = useState<LogFilterId>(defaultFilter);
  const [openIds, setOpenIds] = useState<readonly string[]>([]);

  const visibleEntries =
    filter === "all" ? entries : entries.filter((entry) => entry.type === filter);

  const typeLabel = (type: LogType): string =>
    type === "release"
      ? t("clTypeRelease", "リリース")
      : type === "exhibition"
        ? t("clTypeExhibition", "展示")
        : t("clTypePaper", "論文");

  const filterDefs: readonly { id: LogFilterId; label: string }[] = [
    { id: "all", label: t("clFilterAll", "すべて") },
    { id: "release", label: typeLabel("release") },
    { id: "exhibition", label: typeLabel("exhibition") },
    { id: "paper", label: typeLabel("paper") },
  ];

  const filterCount = (id: LogFilterId): number =>
    id === "all" ? entries.length : entries.filter((entry) => entry.type === id).length;

  const toggleEntry = (id: string): void => {
    setOpenIds((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
    );
  };

  return (
    <div className={cx(styles.proto, styles.changelog, className)}>
      <section className={styles.panel} aria-label={t("clAria", "活動履歴・制作ログ")}>
        <header className={styles.panelHead}>
          <div className={styles.panelTitleGroup}>
            <span className={styles.kicker}>ACTIVITY LOG</span>
            <h3 className={styles.panelTitle}>{t("clTitle", "活動履歴・制作ログ")}</h3>
          </div>
          <span aria-live="polite" className={styles.resultCount}>
            {t("clCount", "{visible} / {total} 件", {
              total: entries.length,
              visible: visibleEntries.length,
            })}
          </span>
        </header>

        <fieldset aria-label={t("clFilterAria", "種別で絞り込む")} className={styles.filterRow}>
          {filterDefs.map((item) => (
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-pressed={filter === item.id}
              className={styles.chipBtn}
              key={item.id}
              onClick={() => setFilter(item.id)}
              type="button"
            >
              {item.label}
              <span className={styles.chipCount}>{filterCount(item.id)}</span>
            </button>
          ))}
        </fieldset>

        {visibleEntries.length === 0 ? (
          <p className={styles.emptyNote}>{t("clEmpty", "該当するログはありません。")}</p>
        ) : (
          <ol className={styles.logList}>
            {visibleEntries.map((entry) => {
              const open = openIds.includes(entry.id);
              const detailId = `${baseId}-log-detail-${entry.id}`;
              return (
                <li
                  className={styles.logItem}
                  data-open={open}
                  data-type={entry.type}
                  key={entry.id}
                >
                  <button
                    data-i484-press="row"
                    data-i484-focus="ring"
                    aria-controls={detailId}
                    aria-expanded={open}
                    className={styles.logHead}
                    onClick={() => toggleEntry(entry.id)}
                    type="button"
                  >
                    <span className={styles.logDate}>{entry.date}</span>
                    <span className={styles.logVersion}>{entry.version}</span>
                    <span className={styles.logMain}>
                      <span className={styles.logTitleRow}>
                        <span className={styles.logTypeTag} data-type={entry.type}>
                          {typeLabel(entry.type)}
                        </span>
                        <span className={styles.logTitle}>{entry.title}</span>
                      </span>
                      <span className={styles.logSummary}>{entry.summary}</span>
                    </span>
                    <span className={styles.logChevron}>
                      {open ? (
                        <CaretDown aria-hidden="true" size={14} weight="bold" />
                      ) : (
                        <CaretRight aria-hidden="true" size={14} weight="bold" />
                      )}
                    </span>
                  </button>
                  <div
                    aria-hidden={!open}
                    className={styles.logDetail}
                    data-open={open}
                    id={detailId}
                  >
                    <div className={styles.logDetailClip}>
                      <div className={styles.logDetailBody}>
                        <p className={styles.logBody}>{entry.body}</p>
                        <ul className={styles.logHighlights}>
                          {entry.highlights.map((highlight) => (
                            <li key={highlight}>{highlight}</li>
                          ))}
                        </ul>
                        <dl className={styles.logMetaGrid}>
                          {entry.meta.map((meta) => (
                            <div className={styles.logMetaItem} key={meta.label}>
                              <dt>{meta.label}</dt>
                              <dd>{meta.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <p className={styles.mutedNote}>
          {t("clHint", "行を押すと詳細を展開します。種別タグで絞り込みができます。")}
        </p>
      </section>
    </div>
  );
}

/* ============================================================================
 * #11 PricingLedger — 1px 罫の標本比較台帳
 * ========================================================================== */

export type BillingPeriod = "monthly" | "yearly";
export type PlanId = "personal" | "studio" | "enterprise";

export interface PricingPlan {
  id: PlanId;
  name: string;
  tagline: string;
  monthly: number;
  yearly: number;
  cta: string;
  featured: boolean;
}

export interface PricingFeature {
  id: string;
  label: string;
  values: Record<PlanId, string>;
}

const PRICING_PLANS: readonly PricingPlan[] = [
  {
    id: "personal",
    name: "Personal",
    tagline: "個人の試作と記録に",
    monthly: 0,
    yearly: 0,
    cta: "無料ではじめる",
    featured: false,
  },
  {
    id: "studio",
    name: "Studio",
    tagline: "小規模チームの制作に",
    monthly: 1980,
    yearly: 1650,
    cta: "Studio を選択",
    featured: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "組織の運用と統制に",
    monthly: 4800,
    yearly: 3980,
    cta: "Enterprise を選択",
    featured: false,
  },
];

const PRICING_FEATURES: readonly PricingFeature[] = [
  {
    id: "projects",
    label: "プロジェクト数",
    values: { personal: "1", studio: "5", enterprise: "無制限" },
  },
  {
    id: "members",
    label: "メンバー数",
    values: { personal: "1 名", studio: "5 名", enterprise: "20 名〜" },
  },
  {
    id: "exports",
    label: "月間書き出し",
    values: { personal: "3 本", studio: "無制限", enterprise: "無制限" },
  },
  {
    id: "domain",
    label: "独自ドメイン",
    values: { personal: "—", studio: "対応", enterprise: "対応" },
  },
  {
    id: "backup",
    label: "SSL・自動バックアップ",
    values: { personal: "標準", studio: "標準", enterprise: "標準" },
  },
  {
    id: "support",
    label: "優先サポート",
    values: { personal: "—", studio: "—", enterprise: "対応" },
  },
  {
    id: "sso",
    label: "SSO・監査ログ",
    values: { personal: "—", studio: "—", enterprise: "対応" },
  },
  {
    id: "retention",
    label: "データ保持期間",
    values: { personal: "30 日", studio: "1 年", enterprise: "無期限" },
  },
];

const YEN_FORMATTER = new Intl.NumberFormat("ja-JP");

function formatYen(value: number): string {
  return `¥${YEN_FORMATTER.format(value)}`;
}

function hasFeatureDifference(feature: PricingFeature): boolean {
  const base = feature.values.personal;
  return feature.values.studio !== base || feature.values.enterprise !== base;
}

function describeSelection(plan: PricingPlan, billing: BillingPeriod): string {
  if (billing === "yearly") {
    if (plan.yearly === 0) {
      return "年額 ¥0（無料）";
    }
    return `年額 ${formatYen(plan.yearly * 12)}（月あたり ${formatYen(plan.yearly)}）`;
  }
  return `月額 ${formatYen(plan.monthly)}${plan.monthly === 0 ? "（無料）" : ""}`;
}

export interface PricingLedgerProps {
  className?: string;
  defaultBilling?: BillingPeriod;
  defaultHighlightDiff?: boolean;
  /** Feature comparison rows. */
  features?: readonly PricingFeature[];
  /** Plan columns; defaults to Personal / Studio / Enterprise. */
  plans?: readonly PricingPlan[];
}

export function PricingLedger({
  className,
  plans = PRICING_PLANS,
  features = PRICING_FEATURES,
  defaultBilling = "monthly",
  defaultHighlightDiff = false,
}: PricingLedgerProps): ReactNode {
  const t = useI484T();
  const [billing, setBilling] = useState<BillingPeriod>(defaultBilling);
  const [highlightDiff, setHighlightDiff] = useState(defaultHighlightDiff);
  const [selectedPlan, setSelectedPlan] = useState<PlanId | null>(null);

  const selectedSpec =
    selectedPlan === null ? null : (plans.find((plan) => plan.id === selectedPlan) ?? null);

  return (
    <div className={cx(styles.proto, styles.pricing, className)}>
      <section className={styles.panel} aria-label={t("plAria", "料金プラン比較台帳")}>
        <header className={styles.panelHead}>
          <div className={styles.panelTitleGroup}>
            <span className={styles.kicker}>PRICING LEDGER</span>
            <h3 className={styles.panelTitle}>{t("plTitle", "標本比較台帳")}</h3>
          </div>
          <div className={styles.controlRow}>
            <fieldset aria-label={t("plBillingAria", "請求期間")} className={styles.segGroup}>
              <button
                data-i484-press="grain"
                data-i484-focus="ring"
                aria-pressed={billing === "monthly"}
                className={styles.segBtn}
                onClick={() => setBilling("monthly")}
                type="button"
              >
                {t("plMonthly", "月額")}
              </button>
              <button
                data-i484-press="grain"
                data-i484-focus="ring"
                aria-pressed={billing === "yearly"}
                className={styles.segBtn}
                onClick={() => setBilling("yearly")}
                type="button"
              >
                {t("plYearly", "年額")}
                <span className={styles.saveTag}>{t("plYearlySave", "2 ヶ月分お得")}</span>
              </button>
            </fieldset>
            <button
              data-i484-surface="grain"
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-pressed={highlightDiff}
              className={styles.ctl}
              onClick={() => setHighlightDiff((previous) => !previous)}
              type="button"
            >
              <SlidersHorizontal aria-hidden="true" size={13} weight="bold" />
              {t("plDiff", "差分ハイライト")}
            </button>
          </div>
        </header>

        <section
          aria-label={t("plScrollAria", "料金プラン比較表。横にスクロールできます")}
          className={styles.pricingScroll}
        >
          <table className={styles.pricingTable} data-highlight={highlightDiff}>
            <caption className={styles.srOnly}>
              {t("plTableCaption", "Personal / Studio / Enterprise の料金と機能比較")}
            </caption>
            <thead>
              <tr>
                <th className={styles.featureHead} scope="col">
                  {t("plFeatureHead", "比較項目")}
                </th>
                {plans.map((plan) => {
                  const price = billing === "yearly" ? plan.yearly : plan.monthly;
                  return (
                    <th
                      className={styles.planHeadCell}
                      data-featured={plan.featured}
                      key={plan.id}
                      scope="col"
                    >
                      <span className={styles.planNameRow}>
                        <span className={styles.planName}>{plan.name}</span>
                        {plan.featured ? (
                          <span className={styles.planBadge}>{t("plRecommended", "おすすめ")}</span>
                        ) : null}
                      </span>
                      <span className={styles.planTagline}>{plan.tagline}</span>
                      <span className={styles.planPriceRow}>
                        <span className={styles.planPrice} key={`${plan.id}-${billing}`}>
                          {formatYen(price)}
                        </span>
                        <span className={styles.planUnit}>{t("plPerMonth", "/ 月")}</span>
                      </span>
                      <span className={styles.planNote}>
                        {price === 0
                          ? t("plFree", "無料プラン")
                          : billing === "yearly"
                            ? t("plYearlyBill", "年額 {price} 請求", {
                                price: formatYen(price * 12),
                              })
                            : t("plMonthlyBill", "毎月請求・いつでも解約")}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {features.map((feature) => {
                const different = hasFeatureDifference(feature);
                const baseline = feature.values.personal;
                return (
                  <tr className={styles.pricingRow} data-different={different} key={feature.id}>
                    <th className={styles.featureCell} scope="row">
                      <span className={styles.featureLabel}>{feature.label}</span>
                      <span aria-hidden="true" className={styles.diffTag}>
                        {t("plDiffTag", "差分")}
                      </span>
                    </th>
                    {plans.map((plan) => {
                      const value = feature.values[plan.id];
                      return (
                        <td
                          className={styles.pricingCell}
                          data-dash={value === "—"}
                          data-diff={value !== baseline}
                          data-featured={plan.featured}
                          key={plan.id}
                        >
                          {value}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th className={styles.footLabel} scope="row">
                  {t("plSelectTitle", "プランを選択")}
                </th>
                {plans.map((plan) => {
                  const selected = selectedPlan === plan.id;
                  return (
                    <td
                      className={styles.pricingCtaCell}
                      data-featured={plan.featured}
                      key={plan.id}
                    >
                      <button
                        data-i484-press="grain"
                        data-i484-focus="ring"
                        aria-pressed={selected}
                        className={cx(styles.pricingCta, plan.featured && styles.pricingCtaPrimary)}
                        onClick={() => setSelectedPlan(selected ? null : plan.id)}
                        type="button"
                      >
                        {selected ? <Check aria-hidden="true" size={14} weight="bold" /> : null}
                        {selected ? t("plSelected", "選択中") : plan.cta}
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </section>

        <p className={styles.pricingScrollHint}>
          {t("plScrollHint", "横にスクロールして 3 プランを比較できます")}
        </p>

        <footer aria-live="polite" className={styles.pricingSummary}>
          {selectedSpec ? (
            <span className={styles.pricingSummaryText}>
              <Check aria-hidden="true" size={13} weight="bold" />
              {t("plSummarySelected", "{plan} を選択: {price}", {
                plan: selectedSpec.name,
                price: describeSelection(selectedSpec, billing),
              })}
            </span>
          ) : (
            <span className={styles.mutedNote}>
              {t(
                "plSummaryHint",
                "下部のボタンからプランを選択すると、見積条件がここに表示されます。",
              )}
            </span>
          )}
        </footer>
      </section>
    </div>
  );
}

/* ============================================================================
 * #12 SurveyBarList — 横棒アンケート集計の Web 版
 * ========================================================================== */

export interface SurveySegment {
  label: string;
  count: number;
}

export interface SurveyOptionItem {
  id: string;
  label: string;
  count: number;
  segments: readonly SurveySegment[];
}

const SURVEY_OPTIONS: readonly SurveyOptionItem[] = [
  {
    id: "tokens",
    label: "一貫したトークン設計",
    count: 46,
    segments: [
      { label: "デザイナー", count: 22 },
      { label: "エンジニア", count: 15 },
      { label: "ディレクター", count: 9 },
    ],
  },
  {
    id: "a11y",
    label: "アクセシビリティ担保",
    count: 33,
    segments: [
      { label: "デザイナー", count: 15 },
      { label: "エンジニア", count: 12 },
      { label: "ディレクター", count: 6 },
    ],
  },
  {
    id: "reuse",
    label: "コンポーネントの再利用性",
    count: 24,
    segments: [
      { label: "デザイナー", count: 10 },
      { label: "エンジニア", count: 11 },
      { label: "ディレクター", count: 3 },
    ],
  },
  {
    id: "docs",
    label: "ドキュメントの充実",
    count: 15,
    segments: [
      { label: "デザイナー", count: 6 },
      { label: "エンジニア", count: 4 },
      { label: "ディレクター", count: 5 },
    ],
  },
  {
    id: "migration",
    label: "導入・移行のしやすさ",
    count: 10,
    segments: [
      { label: "デザイナー", count: 5 },
      { label: "エンジニア", count: 2 },
      { label: "ディレクター", count: 3 },
    ],
  },
];

const SURVEY_OVERALL: readonly SurveySegment[] = [
  { label: "デザイナー", count: 58 },
  { label: "エンジニア", count: 44 },
  { label: "ディレクター", count: 26 },
];

function formatPercent(part: number, total: number): string {
  if (total <= 0) {
    return "0.0%";
  }
  return `${((part / total) * 100).toFixed(1)}%`;
}

export interface SurveyBarListProps {
  /** Overall respondent breakdown shown before selecting an option. */
  breakdown?: readonly SurveySegment[];
  className?: string;
  /** Default selected option id (controlled initial state). */
  defaultSelectedId?: string | null;
  /** Answer options, already ordered. */
  options?: readonly SurveyOptionItem[];
  /** Survey question displayed above the bars. */
  question?: string;
  /** Total valid responses; defaults to the sum of option counts. */
  total?: number;
}

export function SurveyBarList({
  className,
  options = SURVEY_OPTIONS,
  breakdown = SURVEY_OVERALL,
  question,
  total,
  defaultSelectedId = null,
}: SurveyBarListProps): ReactNode {
  const t = useI484T();
  const resolvedQuestion = question ?? t("svQuestion", "デザインシステムで最も重視する項目は？");
  const resolvedTotal = total ?? options.reduce((sum, option) => sum + option.count, 0);
  const maxCount = options.reduce((max, option) => Math.max(max, option.count), 0);
  const [selectedId, setSelectedId] = useState<string | null>(defaultSelectedId);
  const selectedOption =
    selectedId === null ? null : (options.find((option) => option.id === selectedId) ?? null);
  const segments = selectedOption ? selectedOption.segments : breakdown;
  const breakdownTotal = selectedOption ? selectedOption.count : resolvedTotal;
  const breakdownKey = selectedOption ? selectedOption.id : "all";

  return (
    <div className={cx(styles.proto, styles.survey, className)}>
      <section className={styles.panel} aria-label={t("svAria", "横棒アンケート集計")}>
        <header className={styles.surveyHead}>
          <div className={styles.panelTitleGroup}>
            <span className={styles.kicker}>
              <ChartBar aria-hidden="true" size={12} weight="bold" />
              SURVEY BAR LIST · Q03
            </span>
            <h3 className={styles.panelTitle}>{resolvedQuestion}</h3>
          </div>
          <span className={styles.surveyTotalBadge}>
            {t("svTotalBadge", "有効回答 {total} 件 / 単一選択", { total: resolvedTotal })}
          </span>
        </header>

        <div className={styles.surveyBody}>
          <div className={styles.surveyBars}>
            <fieldset
              aria-label={t("svOptionsAria", "回答選択肢")}
              className={styles.surveyBarList}
            >
              {options.map((option, index) => {
                const rank = index + 1;
                const selected = selectedId === option.id;
                const share = maxCount > 0 ? (option.count / maxCount) * 100 : 0;
                return (
                  <button
                    data-i484-press="row"
                    data-i484-focus="ring"
                    aria-pressed={selected}
                    className={styles.surveyOption}
                    data-rank={rank}
                    data-selected={selected}
                    key={option.id}
                    onClick={() => setSelectedId(selected ? null : option.id)}
                    type="button"
                  >
                    <span className={styles.surveyRank}>{String(rank).padStart(2, "0")}</span>
                    <span className={styles.surveyLabelRow}>
                      <span className={styles.surveyLabel}>{option.label}</span>
                      {rank === 1 ? (
                        <span className={styles.surveyTopTag}>{t("svTopTag", "最多")}</span>
                      ) : null}
                      {selected ? (
                        <Check
                          aria-hidden="true"
                          className={styles.surveyCheck}
                          size={13}
                          weight="bold"
                        />
                      ) : null}
                    </span>
                    <span className={styles.surveyStats}>
                      <span className={styles.surveyCount}>{option.count}件</span>
                      <span className={styles.surveyPct}>
                        {formatPercent(option.count, resolvedTotal)}
                      </span>
                    </span>
                    <span aria-hidden="true" className={styles.surveyTrack}>
                      <span
                        className={styles.surveyFill}
                        style={{ "--bar-width": `${share}%` } as CSSProperties}
                      />
                    </span>
                  </button>
                );
              })}
            </fieldset>
            <p className={styles.surveyLegend}>
              {t(
                "svLegend",
                "棒の長さは最多回答（{max} 件）を 100% とした相対値。数値は有効回答 {total} 件に対する比率です。",
                { max: maxCount, total: resolvedTotal },
              )}
            </p>
          </div>

          <aside aria-live="polite" className={styles.surveyBreakdown}>
            <div className={styles.breakdownHead}>
              <span className={styles.kicker}>RESPONDENT BREAKDOWN</span>
              <h4 className={styles.breakdownTitle}>
                {selectedOption
                  ? t("svBreakdownSelected", "「{label}」の内訳", { label: selectedOption.label })
                  : t("svBreakdownOverall", "回答者属性の内訳（全体）")}
              </h4>
              <p className={styles.breakdownMeta}>
                {selectedOption
                  ? t("svBreakdownMetaSelected", "{count} 件を選択中 / 全 {total} 件", {
                      count: selectedOption.count,
                      total: resolvedTotal,
                    })
                  : t("svBreakdownMetaAll", "全体 {total} 件", { total: resolvedTotal })}
              </p>
            </div>
            <ul className={styles.breakdownList} key={breakdownKey}>
              {segments.map((segment) => (
                <li className={styles.breakdownItem} key={segment.label}>
                  <div className={styles.breakdownRow}>
                    <span className={styles.breakdownLabel}>{segment.label}</span>
                    <span className={styles.breakdownCount}>{segment.count}件</span>
                    <span className={styles.breakdownPct}>
                      {formatPercent(segment.count, breakdownTotal)}
                    </span>
                  </div>
                  <span aria-hidden="true" className={styles.breakdownTrack}>
                    <span
                      className={styles.breakdownFill}
                      style={
                        {
                          "--bar-width": `${(segment.count / breakdownTotal) * 100}%`,
                        } as CSSProperties
                      }
                    />
                  </span>
                </li>
              ))}
            </ul>
            {selectedOption ? (
              <button
                data-i484-surface="grain"
                data-i484-press="grain"
                data-i484-focus="ring"
                className={cx(styles.ctl, styles.surveyReset)}
                onClick={() => setSelectedId(null)}
                type="button"
              >
                <ArrowCounterClockwise aria-hidden="true" size={13} weight="bold" />
                {t("svReset", "全体表示に戻す")}
              </button>
            ) : (
              <p className={styles.breakdownHint}>
                {t("svBreakdownHint", "選択肢を押すと、その回答者の属性内訳に切り替わります。")}
              </p>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * #13 QuoteSpecimen — corner-bracket quote specimen
 * ========================================================================== */

export interface QuoteItem {
  id: string;
  text: string;
  name: string;
  role: string;
  age: string;
  city: string;
  date: string;
  source: string;
}

const QUOTES: readonly QuoteItem[] = [
  {
    id: "saeki",
    text: "良いインターフェースは、使う人の判断を増やさない。迷った時点で、それはまだ設計の途中だ。",
    name: "佐伯 遥",
    role: "プロダクトデザイナー",
    age: "34 歳",
    city: "東京",
    date: "2026.11.08",
    source: "INTERVIEW ARCHIVE / 2026-W45",
  },
  {
    id: "morishita",
    text: "素材の手触りを残したまま、情報の順序だけを整える。装飾を足すより、余白を削る判断のほうが難しい。",
    name: "森下 凛",
    role: "インフォメーションデザイナー",
    age: "41 歳",
    city: "京都",
    date: "2026.09.21",
    source: "INTERVIEW ARCHIVE / 2026-W38",
  },
  {
    id: "fujii",
    text: "数字は結論ではなく、次の質問の置き場所だ。集計のあとに何を聞くかを決められるかで、調査の質が変わる。",
    name: "藤井 直人",
    role: "リサーチャー",
    age: "29 歳",
    city: "福岡",
    date: "2026.07.03",
    source: "INTERVIEW ARCHIVE / 2026-W27",
  },
];

export interface QuoteSpecimenProps {
  className?: string;
  defaultIndex?: number;
  /** Quote items; defaults to the built-in three-testimony specimen. */
  quotes?: readonly QuoteItem[];
}

export function QuoteSpecimen({
  className,
  quotes = QUOTES,
  defaultIndex = 0,
}: QuoteSpecimenProps): ReactNode {
  const t = useI484T();
  const [index, setIndex] = useState(defaultIndex);
  const current = quotes[index] ?? quotes[0];

  if (!current) {
    return null;
  }

  const total = quotes.length;

  const showPrevious = (): void => {
    setIndex((previous) => (previous - 1 + total) % total);
  };

  const showNext = (): void => {
    setIndex((previous) => (previous + 1) % total);
  };

  return (
    <div className={cx(styles.proto, styles.quote, className)}>
      <section className={styles.panel} aria-label={t("qsAria", "引用標本")}>
        <header className={styles.panelHead}>
          <div className={styles.panelTitleGroup}>
            <span className={styles.kicker}>QUOTE SPECIMEN</span>
            <h3 className={styles.panelTitle}>{t("qsTitle", "証言引用の標本")}</h3>
          </div>
          <span aria-live="polite" className={styles.quoteCounter}>
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </header>

        <figure className={styles.quoteFigure} key={current.id}>
          <div className={styles.quoteFrame}>
            <span aria-hidden="true" className={styles.quoteCornerStart} />
            <span aria-hidden="true" className={styles.quoteCornerEnd} />
            <span className={styles.quoteMark}>
              <Quotes aria-hidden="true" size={18} weight="bold" />
            </span>
            <blockquote className={styles.quoteText}>{current.text}</blockquote>
          </div>
          <figcaption className={styles.quoteMeta}>
            <div className={styles.quoteAuthorRow}>
              <span className={styles.quoteAuthor}>{current.name}</span>
              <span className={styles.quoteDate}>{current.date}</span>
            </div>
            <div className={styles.quoteTags}>
              {[current.role, current.age, current.city].map((tag) => (
                <span className={styles.quoteTag} key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <span className={styles.quoteSource}>
              {t("qsSource", "出典: {source}", { source: current.source })}
            </span>
          </figcaption>
        </figure>

        <footer className={styles.quoteSwitcher}>
          <fieldset
            aria-label={t("qsSwitcherAria", "引用を切り替える")}
            className={styles.segGroup}
          >
            {quotes.map((quote, quoteIndex) => (
              <button
                data-i484-press="grain"
                data-i484-focus="ring"
                aria-label={t("qsIndexAria", "{index} 件目: {name} の引用を表示", {
                  index: quoteIndex + 1,
                  name: quote.name,
                })}
                aria-pressed={quoteIndex === index}
                className={cx(styles.segBtn, styles.quoteIndexBtn)}
                key={quote.id}
                onClick={() => setIndex(quoteIndex)}
                type="button"
              >
                {String(quoteIndex + 1).padStart(2, "0")}
              </button>
            ))}
          </fieldset>
          <div className={styles.quoteArrows}>
            <button
              data-i484-surface="grain"
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-label={t("qsPrev", "前の引用を表示")}
              className={styles.iconBtn}
              onClick={showPrevious}
              type="button"
            >
              <ArrowLeft aria-hidden="true" size={14} weight="bold" />
            </button>
            <button
              data-i484-surface="grain"
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-label={t("qsNext", "次の引用を表示")}
              className={styles.iconBtn}
              onClick={showNext}
              type="button"
            >
              <ArrowRight aria-hidden="true" size={14} weight="bold" />
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

/* ============================================================================
 * #14 KpiStrip — 5 枠 KPI 帯の Web 版
 * ========================================================================== */

export type KpiPeriodId = "7d" | "30d" | "all";
export type KpiDirection = "up" | "down";

export interface KpiPeriodValue {
  value: string;
  delta: string;
  direction: KpiDirection;
  good: boolean;
  compare: string;
}

export interface KpiItem {
  id: string;
  label: string;
  code: string;
  unit: string;
  definition: string;
  periods: Record<KpiPeriodId, KpiPeriodValue>;
}

const KPI_PERIOD_IDS: readonly KpiPeriodId[] = ["7d", "30d", "all"];

const KPI_ITEMS: readonly KpiItem[] = [
  {
    id: "sessions",
    label: "セッション",
    code: "SESSIONS",
    unit: "",
    definition:
      "期間内に開始された訪問セッションの合計。同一ユーザーの 30 分以上の無操作で区切る。",
    periods: {
      "7d": { value: "3,240", delta: "+8.4%", direction: "up", good: true, compare: "前期間比" },
      "30d": { value: "12,860", delta: "+4.1%", direction: "up", good: true, compare: "前期間比" },
      all: { value: "84,920", delta: "+18.6%", direction: "up", good: true, compare: "前年比" },
    },
  },
  {
    id: "pageviews",
    label: "閲覧数",
    code: "PAGEVIEWS",
    unit: "",
    definition: "公開ページと資料ページの表示回数の合計。再読み込みを含む。",
    periods: {
      "7d": { value: "12,480", delta: "+12.3%", direction: "up", good: true, compare: "前期間比" },
      "30d": { value: "48,210", delta: "+6.8%", direction: "up", good: true, compare: "前期間比" },
      all: { value: "312,640", delta: "+22.4%", direction: "up", good: true, compare: "前年比" },
    },
  },
  {
    id: "downloads",
    label: "資料DL",
    code: "DOWNLOADS",
    unit: "",
    definition: "PDF・DOCX 形式のレポートがダウンロードされた件数。",
    periods: {
      "7d": { value: "186", delta: "-3.1%", direction: "down", good: false, compare: "前期間比" },
      "30d": { value: "742", delta: "+9.2%", direction: "up", good: true, compare: "前期間比" },
      all: { value: "5,318", delta: "+14.7%", direction: "up", good: true, compare: "前年比" },
    },
  },
  {
    id: "dwell",
    label: "滞在時間",
    code: "AVG. TIME",
    unit: "",
    definition: "1 セッションあたりの平均滞在時間（分:秒）。直帰セッションを除く。",
    periods: {
      "7d": { value: "2:14", delta: "+4.4%", direction: "up", good: true, compare: "前期間比" },
      "30d": { value: "2:38", delta: "+9.1%", direction: "up", good: true, compare: "前期間比" },
      all: { value: "2:21", delta: "+5.0%", direction: "up", good: true, compare: "前年比" },
    },
  },
  {
    id: "bounce",
    label: "直帰率",
    code: "BOUNCE RATE",
    unit: "%",
    definition: "1 ページのみで離脱したセッションの割合。低いほど望ましい。",
    periods: {
      "7d": { value: "38.2", delta: "-2.4pt", direction: "down", good: true, compare: "前期間比" },
      "30d": { value: "34.6", delta: "-4.1pt", direction: "down", good: true, compare: "前期間比" },
      all: { value: "36.1", delta: "+0.6pt", direction: "up", good: false, compare: "前年比" },
    },
  },
];

export interface KpiStripProps {
  className?: string;
  defaultPeriod?: KpiPeriodId;
  defaultSelectedId?: string | null;
  /** KPI cells; defaults to the five-cell cover specimen. */
  items?: readonly KpiItem[];
}

export function KpiStrip({
  className,
  items = KPI_ITEMS,
  defaultPeriod = "30d",
  defaultSelectedId = null,
}: KpiStripProps): ReactNode {
  const t = useI484T();
  const [period, setPeriod] = useState<KpiPeriodId>(defaultPeriod);
  const [selectedId, setSelectedId] = useState<string | null>(defaultSelectedId);
  const selected =
    selectedId === null ? null : (items.find((item) => item.id === selectedId) ?? null);
  const periodLabel = (id: KpiPeriodId): string =>
    id === "7d" ? t("kp7d", "7日") : id === "30d" ? t("kp30d", "30日") : t("kpAll", "全期間");

  return (
    <div className={cx(styles.proto, styles.kpi, className)}>
      <section className={styles.panel} aria-label={t("kpAria", "5 枠 KPI 帯")}>
        <header className={styles.panelHead}>
          <div className={styles.panelTitleGroup}>
            <span className={styles.kicker}>COVER KPI STRIP</span>
            <h3 className={styles.panelTitle}>{t("kpTitle", "サマリー指標")}</h3>
          </div>
          <fieldset aria-label={t("kpPeriodAria", "集計期間")} className={styles.segGroup}>
            {KPI_PERIOD_IDS.map((id) => (
              <button
                data-i484-press="grain"
                data-i484-focus="ring"
                aria-pressed={period === id}
                className={styles.segBtn}
                key={id}
                onClick={() => setPeriod(id)}
                type="button"
              >
                {periodLabel(id)}
              </button>
            ))}
          </fieldset>
        </header>

        <fieldset aria-label={t("kpGridAria", "指標セル")} className={styles.kpiGrid}>
          {items.map((item) => {
            const periodValue = item.periods[period];
            const isSelected = selectedId === item.id;
            const DeltaIcon = periodValue.direction === "up" ? TrendUp : TrendDown;
            const tone = periodValue.good ? "good" : "bad";
            return (
              <button
                data-i484-press="row"
                data-i484-focus="ring"
                aria-label={t(
                  "kpCellAria",
                  "{label} {value}{unit}。{compare} {delta}。押して詳細を表示",
                  {
                    compare: periodValue.compare,
                    delta: periodValue.delta,
                    label: item.label,
                    unit: item.unit,
                    value: periodValue.value,
                  },
                )}
                aria-pressed={isSelected}
                className={styles.kpiCell}
                data-selected={isSelected}
                key={item.id}
                onClick={() => setSelectedId(isSelected ? null : item.id)}
                type="button"
              >
                <span className={styles.kpiCellTop}>
                  <span className={styles.kpiLabel}>{item.label}</span>
                  <span className={styles.kpiCode}>{item.code}</span>
                </span>
                <span className={styles.kpiValueRow}>
                  <span className={styles.kpiValue} key={`${period}-${item.id}`}>
                    {periodValue.value}
                  </span>
                  {item.unit ? <span className={styles.kpiUnit}>{item.unit}</span> : null}
                </span>
                <span className={styles.kpiDeltaRow} data-tone={tone}>
                  <DeltaIcon aria-hidden="true" size={12} weight="bold" />
                  <span className={styles.kpiDelta}>{periodValue.delta}</span>
                  <span className={styles.kpiCompare}>{periodValue.compare}</span>
                </span>
              </button>
            );
          })}
        </fieldset>

        <div aria-live="polite" className={styles.kpiInspect}>
          {selected ? (
            <>
              <div className={styles.kpiInspectHead}>
                <span className={styles.kpiInspectLabel}>
                  <span className={styles.kicker}>{selected.code}</span>
                  <strong className={styles.kpiInspectTitle}>{selected.label}</strong>
                </span>
                <button
                  data-i484-surface="grain"
                  data-i484-press="grain"
                  data-i484-focus="ring"
                  aria-label={t("kpClearSelection", "選択を解除")}
                  className={cx(styles.iconBtn, styles.kpiInspectClose)}
                  onClick={() => setSelectedId(null)}
                  type="button"
                >
                  <X aria-hidden="true" size={13} weight="bold" />
                </button>
              </div>
              <p className={styles.kpiDefinition}>{selected.definition}</p>
              <div className={styles.kpiPeriodGrid}>
                {KPI_PERIOD_IDS.map((id) => {
                  const periodValue = selected.periods[id];
                  const active = id === period;
                  return (
                    <div className={styles.kpiPeriodCell} data-active={active} key={id}>
                      <span className={styles.kpiPeriodLabel}>{periodLabel(id)}</span>
                      <span className={styles.kpiPeriodValue}>
                        {periodValue.value}
                        {selected.unit}
                      </span>
                      <span
                        className={styles.kpiPeriodDelta}
                        data-tone={periodValue.good ? "good" : "bad"}
                      >
                        {periodValue.delta}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className={styles.kpiHint}>
              {t(
                "kpHint",
                "各セルを押すと、指標の定義と期間別の値を確認できます。選択中のセルは枠線で強調されます。",
              )}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * #15 PropertyInspector — Figma 風 1px 罫プロパティ欄
 * ========================================================================== */

export type AccentId = "ink" | "shu" | "ai" | "wakakusa";

interface AccentSpec {
  id: AccentId;
  label: string;
  token: string;
  background: string;
  foreground: string;
}

const ACCENT_SPECS: Record<AccentId, AccentSpec> = {
  ink: {
    id: "ink",
    label: "墨",
    token: "--i484-ink",
    background: "var(--i484-ink)",
    foreground: "var(--i484-bg)",
  },
  shu: {
    id: "shu",
    label: "朱",
    token: "--i484-pigment-shu",
    background: "var(--i484-pigment-shu)",
    foreground: "var(--i484-pigment-shu-ink)",
  },
  ai: {
    id: "ai",
    label: "藍",
    token: "--i484-pigment-ai",
    background: "var(--i484-pigment-ai)",
    foreground: "var(--i484-pigment-ai-ink)",
  },
  wakakusa: {
    id: "wakakusa",
    label: "若草",
    token: "--i484-pigment-wakakusa",
    background: "var(--i484-pigment-wakakusa)",
    foreground: "var(--i484-pigment-wakakusa-ink)",
  },
};

const ACCENT_ORDER: readonly AccentId[] = ["ink", "shu", "ai", "wakakusa"];

export interface ShapeState {
  width: number;
  height: number;
  radius: number;
  shadow: boolean;
  accent: AccentId;
}

const DEFAULT_SHAPE: ShapeState = {
  width: 128,
  height: 96,
  radius: 8,
  shadow: true,
  accent: "ink",
};

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

interface ScrubFieldProps {
  label: string;
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

function ScrubField({ label, name, value, min, max, step, onChange }: ScrubFieldProps): ReactNode {
  const t = useI484T();
  const dragRef = useRef<{ pointerId: number; startX: number; startValue: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [draftState, setDraftState] = useState<{ text: string; base: number }>({
    text: String(value),
    base: value,
  });
  const draft = draftState.base === value ? draftState.text : String(value);
  const range = max - min;
  const meterPct = range > 0 ? ((value - min) / range) * 100 : 0;

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    if (event.button !== 0) {
      return;
    }
    event.preventDefault();
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startValue: value };
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    const steps = Math.round((event.clientX - drag.startX) / 2);
    onChange(clampNumber(drag.startValue + steps * step, min, max));
  };

  const endDrag = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    if (dragRef.current && dragRef.current.pointerId === event.pointerId) {
      dragRef.current = null;
      setDragging(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>): void => {
    let next: number | null = null;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      next = value - step;
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      next = value + step;
    } else if (event.key === "Home") {
      next = min;
    } else if (event.key === "End") {
      next = max;
    } else if (event.key === "PageDown") {
      next = value - step * 5;
    } else if (event.key === "PageUp") {
      next = value + step * 5;
    }
    if (next !== null) {
      event.preventDefault();
      onChange(clampNumber(next, min, max));
    }
  };

  return (
    <div className={styles.scrubField}>
      <button
        data-i484-focus="ring"
        aria-label={t("piScrubAria", "{name}（{label}）をドラッグまたは矢印キーで調整", {
          label,
          name,
        })}
        className={styles.scrubHandle}
        data-dragging={dragging}
        onKeyDown={handleKeyDown}
        onPointerCancel={endDrag}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        type="button"
      >
        {label}
      </button>
      <div aria-hidden="true" className={styles.scrubTrack}>
        <span className={styles.scrubMeter} style={{ width: `${meterPct}%` }} />
      </div>
      <div className={styles.scrubReadout}>
        <input
          aria-label={t("piInputAria", "{name}の数値", { name })}
          className={styles.scrubInput}
          data-i484-focus="ring"
          max={max}
          min={min}
          onChange={(event) => {
            const nextDraft = event.target.value;
            setDraftState({ text: nextDraft, base: value });
            const parsed = Number(nextDraft);
            if (
              nextDraft.trim() !== "" &&
              Number.isFinite(parsed) &&
              parsed >= min &&
              parsed <= max
            ) {
              onChange(Math.round(parsed));
            }
          }}
          onBlur={() => {
            const parsed = Number(draft);
            if (draft.trim() === "" || !Number.isFinite(parsed)) {
              setDraftState({ text: String(value), base: value });
              return;
            }
            const next = clampNumber(Math.round(parsed), min, max);
            onChange(next);
            setDraftState({ text: String(next), base: next });
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.currentTarget.blur();
            }
          }}
          step={step}
          type="number"
          value={draft}
        />
        <span className={styles.scrubUnit}>px</span>
      </div>
    </div>
  );
}

export interface PropertyInspectorProps {
  className?: string;
  /** Initial shape dimensions, radius, shadow and accent. */
  defaultValue?: Partial<ShapeState>;
}

export function PropertyInspector({ className, defaultValue }: PropertyInspectorProps): ReactNode {
  const t = useI484T();
  const [shape, setShape] = useState<ShapeState>(() => ({
    ...DEFAULT_SHAPE,
    ...defaultValue,
  }));
  const accent = ACCENT_SPECS[shape.accent];
  const accentLabel = (id: AccentId): string =>
    id === "ink"
      ? t("piInk", "墨")
      : id === "shu"
        ? t("piShu", "朱")
        : id === "ai"
          ? t("piAi", "藍")
          : t("piWakakusa", "若草");

  const updateShape = (patch: Partial<ShapeState>): void => {
    setShape((previous) => ({ ...previous, ...patch }));
  };

  const resetShape = (): void => {
    setShape({ ...DEFAULT_SHAPE });
  };

  const cubeStyle = {
    width: `${shape.width}px`,
    height: `${shape.height}px`,
    borderRadius: `${shape.radius}px`,
    "--cube-bg": accent.background,
    "--cube-fg": accent.foreground,
    "--cube-inner-radius": `${Math.max(0, shape.radius - 3)}px`,
  } as CSSProperties;

  return (
    <div className={cx(styles.proto, styles.inspector, className)}>
      <section className={styles.panel} aria-label={t("piAria", "Figma 風プロパティ欄")}>
        <header className={styles.panelHead}>
          <div className={styles.panelTitleGroup}>
            <span className={styles.kicker}>
              <SlidersHorizontal aria-hidden="true" size={12} weight="bold" />
              PROPERTY INSPECTOR
            </span>
            <h3 className={styles.panelTitle}>{t("piTitle", "形状プロパティ")}</h3>
          </div>
          <button
            data-i484-surface="grain"
            data-i484-press="grain"
            data-i484-focus="ring"
            className={styles.ctl}
            onClick={resetShape}
            type="button"
          >
            <ArrowCounterClockwise aria-hidden="true" size={13} weight="bold" />
            {t("piReset", "初期値に戻す")}
          </button>
        </header>

        <div className={styles.inspectorBody}>
          <div className={styles.inspectorPanel}>
            <div className={styles.inspectorSection}>
              <span className={styles.sectionLabel}>{t("piSizeSection", "寸法 / SIZE")}</span>
              <ScrubField
                label="W"
                max={240}
                min={48}
                name={t("piWidth", "幅")}
                onChange={(value) => updateShape({ width: value })}
                step={1}
                value={shape.width}
              />
              <ScrubField
                label="H"
                max={200}
                min={48}
                name={t("piHeight", "高さ")}
                onChange={(value) => updateShape({ height: value })}
                step={1}
                value={shape.height}
              />
              <ScrubField
                label="R"
                max={20}
                min={0}
                name={t("piRadius", "角丸")}
                onChange={(value) => updateShape({ radius: value })}
                step={1}
                value={shape.radius}
              />
            </div>

            <div className={styles.inspectorSection}>
              <span className={styles.sectionLabel}>
                {t("piAppearanceSection", "外観 / APPEARANCE")}
              </span>
              <div className={styles.inspectorRow}>
                <span className={styles.inspectorRowLabel}>Shadow</span>
                <button
                  data-i484-surface="grain"
                  data-i484-press="grain"
                  data-i484-focus="ring"
                  aria-pressed={shape.shadow}
                  className={cx(styles.ctl, styles.toggleBtn)}
                  onClick={() => updateShape({ shadow: !shape.shadow })}
                  type="button"
                >
                  <span aria-hidden="true" className={styles.toggleBox} data-on={shape.shadow}>
                    {shape.shadow ? <Check size={11} weight="bold" /> : null}
                  </span>
                  {shape.shadow ? t("piOn", "あり") : t("piOff", "なし")}
                </button>
              </div>
              <div className={styles.inspectorColumn}>
                <span className={styles.inspectorRowLabel}>Accent</span>
                <fieldset
                  aria-label={t("piAccentAria", "アクセントカラー")}
                  className={styles.swatchGroup}
                >
                  {ACCENT_ORDER.map((id) => {
                    return (
                      <button
                        data-i484-press="grain"
                        data-i484-focus="ring"
                        aria-pressed={shape.accent === id}
                        className={styles.swatchBtn}
                        key={id}
                        onClick={() => updateShape({ accent: id })}
                        type="button"
                      >
                        <span aria-hidden="true" className={styles.swatchChip} data-swatch={id} />
                        <span className={styles.swatchLabel}>{accentLabel(id)}</span>
                      </button>
                    );
                  })}
                </fieldset>
              </div>
            </div>

            <p className={styles.inspectorHint}>
              {t(
                "piHint",
                "W / H / R のラベルを左右にドラッグ、または数値を直接入力して調整できます。",
              )}
            </p>
          </div>

          <div className={styles.previewPanel}>
            <div className={styles.previewHead}>
              <span className={styles.kicker}>LIVE PREVIEW</span>
              <span className={styles.previewReadout}>
                {shape.width} × {shape.height} / R {shape.radius} /{" "}
                {shape.shadow
                  ? t("piPreviewShadowOn", "影あり")
                  : t("piPreviewShadowOff", "影なし")}
              </span>
            </div>
            <div className={styles.previewCanvas}>
              <div
                aria-hidden="true"
                className={styles.previewCube}
                data-shadow={shape.shadow}
                style={cubeStyle}
              >
                <span aria-hidden="true" className={styles.cubeLabel}>
                  Aa
                </span>
              </div>
            </div>
            <div className={styles.previewFoot}>
              <span className={styles.kicker}>TOKEN</span>
              <code className={styles.previewToken}>{accent.token}</code>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * #16 LayerList — 目玉・ロック・順入替レイヤー一覧
 * ========================================================================== */

export type LayerKind = "frame" | "grid" | "card" | "accent" | "text";

export interface LayerItem {
  id: string;
  name: string;
  kind: LayerKind;
  kindLabel: string;
}

const INITIAL_LAYERS: readonly LayerItem[] = [
  { id: "text", name: "見出しテキスト", kind: "text", kindLabel: "TEXT" },
  { id: "accent", name: "アクセント面", kind: "accent", kindLabel: "RECT" },
  { id: "card", name: "カード本体", kind: "card", kindLabel: "RECT" },
  { id: "grid", name: "罫線グリッド", kind: "grid", kindLabel: "LINE" },
  { id: "frame", name: "背景フレーム", kind: "frame", kindLabel: "FRAME" },
];

export interface LayerListProps {
  className?: string;
  /** Initial layer stack (topmost first). Defaults to the five-layer specimen. */
  layers?: readonly LayerItem[];
}

export function LayerList({ className, layers: customLayers }: LayerListProps): ReactNode {
  const t = useI484T();
  const [layers, setLayers] = useState<LayerItem[]>(() => {
    if (customLayers) {
      return [...customLayers];
    }
    return INITIAL_LAYERS.map((layer) => ({
      ...layer,
      name:
        layer.id === "text"
          ? t("llLayerText", "見出しテキスト")
          : layer.id === "accent"
            ? t("llLayerAccent", "アクセント面")
            : layer.id === "card"
              ? t("llLayerCard", "カード本体")
              : layer.id === "grid"
                ? t("llLayerGrid", "罫線グリッド")
                : t("llLayerFrame", "背景フレーム"),
    }));
  });
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(() => new Set());
  const [lockedIds, setLockedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [selectedId, setSelectedId] = useState<string>(
    () => customLayers?.[0]?.id ?? INITIAL_LAYERS[0]?.id ?? "text",
  );

  const visibleCount = layers.filter((layer) => !hiddenIds.has(layer.id)).length;
  const selectedLayer = layers.find((layer) => layer.id === selectedId) ?? null;
  const selectedMeta = selectedLayer
    ? `${selectedLayer.name}${
        hiddenIds.has(selectedLayer.id) ? t("llHiddenSuffix", "（非表示）") : ""
      }${lockedIds.has(selectedLayer.id) ? t("llLockedSuffix", "（ロック中）") : ""}`
    : t("llSelectedNone", "なし");

  const toggleHidden = (id: string): void => {
    setHiddenIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleLocked = (id: string): void => {
    setLockedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const moveLayer = (id: string, direction: "up" | "down"): void => {
    setLayers((previous) => {
      const index = previous.findIndex((layer) => layer.id === id);
      if (index < 0) {
        return previous;
      }
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= previous.length) {
        return previous;
      }
      const next = [...previous];
      const [moved] = next.splice(index, 1);
      if (!moved) {
        return previous;
      }
      next.splice(target, 0, moved);
      return next;
    });
  };

  return (
    <div className={cx(styles.proto, styles.layers, className)}>
      <section className={styles.panel} aria-label={t("llAria", "レイヤー一覧")}>
        <header className={styles.panelHead}>
          <div className={styles.panelTitleGroup}>
            <span className={styles.kicker}>
              <Stack aria-hidden="true" size={12} weight="bold" />
              LAYER LIST
            </span>
            <h3 className={styles.panelTitle}>{t("llTitle", "重なり順と表示状態")}</h3>
          </div>
          <span aria-live="polite" className={styles.resultCount}>
            {t("llCount", "表示 {visible} / {total}", {
              total: layers.length,
              visible: visibleCount,
            })}
          </span>
        </header>

        <div className={styles.layersBody}>
          <ul className={styles.layerList}>
            {layers.map((layer, index) => {
              const hidden = hiddenIds.has(layer.id);
              const locked = lockedIds.has(layer.id);
              const selected = selectedId === layer.id;
              return (
                <li
                  className={styles.layerRow}
                  data-hidden={hidden}
                  data-locked={locked}
                  data-selected={selected}
                  key={layer.id}
                >
                  <button
                    data-i484-press="row"
                    data-i484-focus="ring"
                    aria-pressed={selected}
                    className={styles.layerSelect}
                    onClick={() => setSelectedId(layer.id)}
                    type="button"
                  >
                    <span className={styles.layerOrder}>{String(index + 1).padStart(2, "0")}</span>
                    <span className={styles.layerKind} data-kind={layer.kind}>
                      {layer.kindLabel}
                    </span>
                    <span className={styles.layerName}>{layer.name}</span>
                  </button>
                  <div className={styles.layerActions}>
                    <button
                      data-i484-press="grain"
                      data-i484-focus="ring"
                      aria-label={
                        hidden
                          ? t("llShow", "{name} を表示する", { name: layer.name })
                          : t("llHide", "{name} を非表示にする", { name: layer.name })
                      }
                      className={styles.layerIconBtn}
                      data-active={hidden}
                      onClick={() => toggleHidden(layer.id)}
                      type="button"
                    >
                      {hidden ? (
                        <EyeSlash aria-hidden="true" size={14} weight="bold" />
                      ) : (
                        <Eye aria-hidden="true" size={14} weight="bold" />
                      )}
                    </button>
                    <button
                      data-i484-press="grain"
                      data-i484-focus="ring"
                      aria-label={
                        locked
                          ? t("llUnlock", "{name} のロックを解除する", { name: layer.name })
                          : t("llLock", "{name} をロックする", { name: layer.name })
                      }
                      className={styles.layerIconBtn}
                      data-active={locked}
                      onClick={() => toggleLocked(layer.id)}
                      type="button"
                    >
                      {locked ? (
                        <Lock aria-hidden="true" size={14} weight="bold" />
                      ) : (
                        <LockOpen aria-hidden="true" size={14} weight="bold" />
                      )}
                    </button>
                    <button
                      data-i484-press="grain"
                      data-i484-focus="ring"
                      aria-label={t("llMoveUp", "{name} を上へ移動", { name: layer.name })}
                      className={styles.layerIconBtn}
                      disabled={index === 0}
                      onClick={() => moveLayer(layer.id, "up")}
                      type="button"
                    >
                      <ArrowUp aria-hidden="true" size={14} weight="bold" />
                    </button>
                    <button
                      data-i484-press="grain"
                      data-i484-focus="ring"
                      aria-label={t("llMoveDown", "{name} を下へ移動", { name: layer.name })}
                      className={styles.layerIconBtn}
                      disabled={index === layers.length - 1}
                      onClick={() => moveLayer(layer.id, "down")}
                      type="button"
                    >
                      <ArrowDown aria-hidden="true" size={14} weight="bold" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className={styles.layerPreviewPanel}>
            <div className={styles.layerPreviewHead}>
              <span className={styles.kicker}>LIVE STACK</span>
              <span className={styles.layerPreviewMeta}>
                {t("llSelectedMeta", "選択: {meta}", { meta: selectedMeta })}
              </span>
            </div>
            <fieldset
              aria-label={t("llPreviewAria", "レイヤー合成プレビュー")}
              className={styles.layerPreviewBox}
            >
              <div className={styles.layerBoard}>
                {layers.map((layer, index) => {
                  const hidden = hiddenIds.has(layer.id);
                  const locked = lockedIds.has(layer.id);
                  const selected = selectedId === layer.id;
                  return (
                    <button
                      data-i484-press="row"
                      data-i484-focus="ring"
                      aria-label={t("llSelect", "{name} を選択", { name: layer.name })}
                      aria-pressed={selected}
                      className={styles.layerSheet}
                      data-kind={layer.kind}
                      data-locked={locked}
                      data-selected={selected}
                      data-visible={!hidden}
                      disabled={hidden || locked}
                      key={layer.id}
                      onClick={() => setSelectedId(layer.id)}
                      style={{
                        zIndex: layers.length - index,
                        transform: `translate(${index * 4}px, ${index * 3}px)`,
                      }}
                      type="button"
                    >
                      {layer.kind === "grid" ? (
                        <>
                          {[25, 50, 75].map((top) => (
                            <span
                              aria-hidden="true"
                              className={styles.gridH}
                              key={`h-${top}`}
                              style={{ top: `${top}%` }}
                            />
                          ))}
                          {[33.33, 66.66].map((left) => (
                            <span
                              aria-hidden="true"
                              className={styles.gridV}
                              key={`v-${left}`}
                              style={{ left: `${left}%` }}
                            />
                          ))}
                        </>
                      ) : null}
                      {layer.kind === "text" ? (
                        <span className={styles.sheetText}>{t("llSheetText", "標本見出し")}</span>
                      ) : null}
                      {locked ? (
                        <span className={styles.sheetLock}>
                          <Lock aria-hidden="true" size={11} weight="bold" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <p className={styles.layerPreviewFoot}>
              {t(
                "llHint",
                "行を選択し、上下ボタンで重なり順を変更。目玉とロックは即座にプレビューへ反映されます。",
              )}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
