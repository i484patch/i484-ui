import {
  ArrowsDownUp,
  CaretRight,
  Check,
  Columns,
  CornersIn,
  CornersOut,
  FrameCorners,
  List,
  Minus,
  Plus,
  Ruler,
  SlidersHorizontal,
  SquaresFour,
} from "@phosphor-icons/react";
import type {
  CSSProperties,
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./structure-panes.module.css";

type Translate = ReturnType<typeof useI484T>;

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(Math.max(value, min), max);
}

/* ============================================================================
 * 1. PushingBento — 押し合いベンツ盤 (#01)
 * ========================================================================== */

export interface PushingBentoPane {
  id: string;
  code: string;
  title: string;
  kana?: string;
  tag: string;
  summary: string;
  note?: string;
  rows?: readonly (readonly [string, string])[];
}

export interface PushingBentoProps extends HTMLAttributes<HTMLDivElement> {
  /** Controlled active pane id. `null` shows the equal 1fr 1fr grid. */
  activeId?: string | null;
  defaultActiveId?: string | null;
  hint?: string;
  label?: string;
  onActiveChange?: (id: string | null) => void;
  panes?: readonly PushingBentoPane[];
  resetLabel?: string;
}

function buildDefaultBentoPanes(t: Translate): readonly PushingBentoPane[] {
  return [
    {
      id: "load",
      code: "01",
      title: t("bentoLoadTitle", "荷重"),
      kana: "LOAD",
      tag: t("tagStructure", "構造"),
      summary: t("bentoLoadSummary", "積載 3.2 kN/m²"),
      note: t("bentoLoadNote", "拡張したら梁のたわみ余裕を再計算する。"),
      rows: [
        [t("bentoRowLoad", "積載荷重"), "3.2 kN/m²"],
        [t("bentoRowBeamSpan", "梁スパン"), "6.4 m"],
        [t("specDeflection", "たわみ"), "1/320"],
      ],
    },
    {
      id: "partition",
      code: "02",
      title: t("bentoPartitionTitle", "区画"),
      kana: "PARTITION",
      tag: t("tagPlan", "平面"),
      summary: t("bentoPartitionSummary", "有効面積 18.6 m²"),
      note: t("bentoPartitionNote", "共有罫 1px を保ち、区画の境界を明示する。"),
      rows: [
        [t("specCount", "区画数"), "4"],
        [t("specArea", "有効面積"), "18.6 m²"],
        [t("bentoRowRule", "共有罫"), "1 px"],
      ],
    },
    {
      id: "flow",
      code: "03",
      title: t("bentoFlowTitle", "動線"),
      kana: "CIRCULATION",
      tag: t("tagPlanning", "計画"),
      summary: t("bentoFlowSummary", "主動線 2.8 m"),
      note: t("bentoFlowNote", "分岐は 3 箇所。回遊 1 系統を確保する。"),
      rows: [
        [t("bentoRowRoute", "主動線"), "2.8 m"],
        [t("bentoRowBranches", "分岐"), "3"],
        [t("bentoRowLoop", "回遊"), t("bentoValLoop", "1 系統")],
      ],
    },
    {
      id: "detail",
      code: "04",
      title: t("bentoDetailTitle", "納まり"),
      kana: "DETAIL",
      tag: t("tagDetail", "詳細"),
      summary: t("bentoDetailSummary", "取合い 12 箇所"),
      note: t("bentoDetailNote", "建具枠と見切りの取合いを 12 箇所で確認する。"),
      rows: [
        [t("bentoRowFrame", "建具枠"), "45 mm"],
        [t("bentoRowTrim", "見切り"), "6 mm"],
        [t("bentoRowJunction", "取合い"), t("bentoValJunctions", "12 箇所")],
      ],
    },
  ];
}

export function PushingBento({
  activeId,
  className,
  defaultActiveId,
  hint,
  label,
  onActiveChange,
  panes,
  resetLabel,
  ...rest
}: PushingBentoProps) {
  const t = useI484T();
  const defaultPanes = useMemo(() => buildDefaultBentoPanes(t), [t]);
  const resolvedPanes = panes ?? defaultPanes;
  const [internalActiveId, setInternalActiveId] = useState<string | null>(() =>
    defaultActiveId === undefined ? (resolvedPanes[0]?.id ?? null) : defaultActiveId,
  );
  const resolvedActiveId = activeId !== undefined ? activeId : internalActiveId;
  const activeIndex = resolvedPanes.findIndex((pane) => pane.id === resolvedActiveId);
  const activePane = activeIndex >= 0 ? resolvedPanes[activeIndex] : undefined;
  const resolvedLabel = label ?? t("bentoLabel", "2×2 押し合い");
  const resolvedHint = hint ?? t("bentoHint", "区画を押すと拡張、他は要約へ");
  const resolvedResetLabel = resetLabel ?? t("bentoReset", "等分に戻す");

  const readout = activePane
    ? t("bentoReadoutActive", "{code} を拡張 · 3.2 : 1", { code: activePane.code })
    : t("bentoReadoutEqual", "均等 · 1 : 1");

  function select(nextId: string | null) {
    if (activeId === undefined) {
      setInternalActiveId(nextId);
    }
    onActiveChange?.(nextId);
  }

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.bar}>
        <div className={styles.barLeft}>
          <SquaresFour aria-hidden="true" className={styles.barIcon} size={14} weight="bold" />
          <span className={styles.barTitle}>{resolvedLabel}</span>
          <span className={styles.barHint}>{resolvedHint}</span>
        </div>
        <div className={styles.barRight}>
          <output aria-live="polite" className={styles.barMeta}>
            {readout}
          </output>
          <button
            data-i484-surface="grain"
            data-i484-press="grain"
            data-i484-focus="ring"
            className={styles.actionBtn}
            disabled={activePane === undefined}
            onClick={() => select(null)}
            type="button"
          >
            <CornersIn aria-hidden="true" size={12} weight="bold" />
            {resolvedResetLabel}
          </button>
        </div>
      </div>

      <div className={styles.bento} data-active={activePane ? String(activeIndex) : "none"}>
        {resolvedPanes.map((pane, index) => {
          const isActive = activeIndex === index;
          return (
            <button
              data-i484-press="grain"
              data-i484-focus="inset"
              aria-pressed={isActive}
              className={styles.bentoPane}
              data-active={isActive}
              key={pane.id}
              onClick={() => select(isActive ? null : pane.id)}
              type="button"
            >
              <span className={styles.bentoHead}>
                <span className={styles.bentoCode}>{pane.code}</span>
                <span className={styles.tag}>{pane.tag}</span>
                <span className={styles.bentoIcon}>
                  {isActive ? (
                    <CornersIn aria-hidden="true" size={14} weight="bold" />
                  ) : (
                    <CornersOut aria-hidden="true" size={14} weight="bold" />
                  )}
                </span>
              </span>

              {isActive ? (
                <span className={styles.bentoDetail} key={`detail-${pane.id}`}>
                  <span className={styles.bentoTitle}>{pane.title}</span>
                  {pane.kana ? <span className={styles.bentoKana}>{pane.kana}</span> : null}
                  {pane.rows && pane.rows.length > 0 ? (
                    <span className={styles.bentoRows}>
                      {pane.rows.map(([rowLabel, rowValue]) => (
                        <span className={styles.bentoRow} key={rowLabel}>
                          <span>{rowLabel}</span>
                          <span className={styles.mono}>{rowValue}</span>
                        </span>
                      ))}
                    </span>
                  ) : null}
                  {pane.note ? <span className={styles.bentoNote}>{pane.note}</span> : null}
                </span>
              ) : (
                <span className={styles.bentoCompact}>
                  <span className={styles.bentoTitleSm}>{pane.title}</span>
                  <span className={styles.bentoSummary}>{pane.summary}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. RulerSplitWorkbench — 3 ペイン定規ワークベンチ (#04)
 * ========================================================================== */

export type RulerSplitMode = "1" | "2" | "3";
export type RulerSplitPaneId = "list" | "specimen" | "spec";

export interface RulerSpecimenBar {
  label: string;
  value: number;
  display: string;
}

export interface RulerSplitSpecimen {
  id: string;
  code: string;
  name: string;
  kana?: string;
  category: string;
  summary: string;
  specs: readonly (readonly [string, string])[];
  bars: readonly RulerSpecimenBar[];
}

export interface RulerSplitWorkbenchProps extends HTMLAttributes<HTMLDivElement> {
  defaultFocusedPane?: RulerSplitPaneId;
  defaultMode?: RulerSplitMode;
  defaultSelectedId?: string;
  focusedPane?: RulerSplitPaneId;
  hint?: string;
  label?: string;
  mode?: RulerSplitMode;
  onFocusedPaneChange?: (pane: RulerSplitPaneId) => void;
  onModeChange?: (mode: RulerSplitMode) => void;
  onSelectedChange?: (id: string) => void;
  selectedId?: string;
  specimens?: readonly RulerSplitSpecimen[];
}

const WORK_PANES: readonly RulerSplitPaneId[] = ["list", "specimen", "spec"];
const WORK_MODES: readonly RulerSplitMode[] = ["1", "2", "3"];
const WORK_COMPANION: Record<RulerSplitPaneId, RulerSplitPaneId> = {
  list: "specimen",
  specimen: "spec",
  spec: "list",
};
const WORK_TICKS = Array.from({ length: 28 }, (_, index) => index);

function buildDefaultRulerSpecimens(t: Translate): readonly RulerSplitSpecimen[] {
  const shearWall = t("tagShearWall", "耐力壁");
  return [
    {
      id: "s01",
      code: "S-01",
      name: t("rulerS01Name", "耐力壁 2P"),
      kana: t("rulerS01Kana", "たいりょくへき"),
      category: shearWall,
      summary: t("rulerS01Summary", "構造用合板 9mm を N50 で周辺固定し、壁倍率 2.5 を確保する。"),
      specs: [
        [t("rulerSpecWallFactor", "壁倍率"), "2.5"],
        [t("rulerSpecThickness", "厚さ"), "105 mm"],
        [t("rulerSpecPlywood", "面材"), "合板 9 mm"],
        [t("rulerSpecCodeRef", "基準"), t("rulerValNotice", "告示 1100 号")],
      ],
      bars: [
        { label: t("rulerSpecWallFactor", "壁倍率"), value: 83, display: "2.5" },
        { label: t("barRigidity", "剛性"), value: 72, display: "72" },
        { label: t("barBuildability", "施工性"), value: 64, display: "64" },
      ],
    },
    {
      id: "s02",
      code: "S-02",
      name: t("rulerS02Name", "独立柱 105"),
      kana: t("rulerS02Kana", "どくりつばしら"),
      category: t("tagTimberFrame", "在来軸組"),
      summary: t("rulerS02Summary", "105mm 角のスギ E65。圧縮 12.4 kN、座屈長さ 2.73m。"),
      specs: [
        [t("specSection", "断面"), "105×105"],
        [t("specSpecies", "樹種"), t("masonryValCedar", "スギ E65")],
        [t("specCompression", "圧縮"), "12.4 kN"],
        [t("rulerSpecBuckling", "座屈長さ"), "2.73 m"],
      ],
      bars: [
        { label: t("barCompressionMargin", "圧縮余力"), value: 76, display: "76" },
        { label: t("barBucklingRatio", "座屈比"), value: 48, display: "0.48" },
        { label: t("barBuildability", "施工性"), value: 70, display: "70" },
      ],
    },
    {
      id: "s03",
      code: "S-03",
      name: t("rulerS03Name", "床梁 240"),
      kana: t("rulerS03Kana", "ゆかばり"),
      category: t("tagFloorFraming", "床組"),
      summary: t("rulerS03Summary", "240×105、スパン 3.64m。曲げ 8.6 kN·m、たわみ 1/320。"),
      specs: [
        [t("specSection", "断面"), "240×105"],
        [t("specSpan", "スパン"), "3.64 m"],
        [t("specBending", "曲げ"), "8.6 kN·m"],
        [t("specDeflection", "たわみ"), "1/320"],
      ],
      bars: [
        { label: t("barBendingMargin", "曲げ余力"), value: 74, display: "74" },
        { label: t("barDeflectionRatio", "たわみ比"), value: 62, display: "1/320" },
        { label: t("barBuildability", "施工性"), value: 68, display: "68" },
      ],
    },
    {
      id: "s04",
      code: "S-04",
      name: t("rulerS04Name", "小屋梁 180"),
      kana: t("rulerS04Kana", "こやばり"),
      category: t("tagRoofFraming", "小屋組"),
      summary: t("rulerS04Summary", "180×120、スパン 2.73m。曲げ 6.2 kN·m、母屋 90mm 角を受ける。"),
      specs: [
        [t("specSection", "断面"), "180×120"],
        [t("specSpan", "スパン"), "2.73 m"],
        [t("specBending", "曲げ"), "6.2 kN·m"],
        [t("specPurlins", "母屋"), t("rulerVal90sq", "90 mm 角")],
      ],
      bars: [
        { label: t("barBendingMargin", "曲げ余力"), value: 81, display: "81" },
        { label: t("barDeflectionRatio", "たわみ比"), value: 66, display: "1/300" },
        { label: t("barBuildability", "施工性"), value: 72, display: "72" },
      ],
    },
    {
      id: "s05",
      code: "S-05",
      name: t("rulerS05Name", "筋交い 45"),
      kana: t("rulerS05Kana", "すじかい"),
      category: shearWall,
      summary: t("rulerS05Summary", "45×90 の筋交いを山形金物で固定し、倍率 2.0 を確保する。"),
      specs: [
        [t("specSection", "断面"), "45×90"],
        [t("specFactor", "倍率"), "2.0"],
        [t("specHardware", "金物"), t("masonryValBracket", "山形金物")],
        [t("specAttachment", "取付"), t("rulerValEnds", "柱・梁端部")],
      ],
      bars: [
        { label: t("specFactor", "倍率"), value: 80, display: "2.0" },
        { label: t("barRigidity", "剛性"), value: 68, display: "68" },
        { label: t("barBuildability", "施工性"), value: 58, display: "58" },
      ],
    },
  ];
}

export function RulerSplitWorkbench({
  className,
  defaultFocusedPane = "specimen",
  defaultMode = "3",
  defaultSelectedId,
  focusedPane,
  hint,
  label,
  mode,
  onFocusedPaneChange,
  onModeChange,
  onSelectedChange,
  selectedId,
  specimens,
  ...rest
}: RulerSplitWorkbenchProps) {
  const t = useI484T();
  const defaultSpecimens = useMemo(() => buildDefaultRulerSpecimens(t), [t]);
  const resolvedSpecimens = specimens ?? defaultSpecimens;
  const [internalMode, setInternalMode] = useState<RulerSplitMode>(defaultMode);
  const [internalFocused, setInternalFocused] = useState<RulerSplitPaneId>(defaultFocusedPane);
  const [internalSelectedId, setInternalSelectedId] = useState<string>(
    () => defaultSelectedId ?? resolvedSpecimens[0]?.id ?? "",
  );

  const resolvedMode = mode ?? internalMode;
  const resolvedFocused = focusedPane ?? internalFocused;
  const resolvedSelectedId = selectedId ?? internalSelectedId;
  const specimen =
    resolvedSpecimens.find((item) => item.id === resolvedSelectedId) ?? resolvedSpecimens[0];

  function changeMode(nextMode: RulerSplitMode) {
    if (mode === undefined) {
      setInternalMode(nextMode);
    }
    onModeChange?.(nextMode);
  }

  function focusPane(pane: RulerSplitPaneId) {
    if (focusedPane === undefined) {
      setInternalFocused(pane);
    }
    onFocusedPaneChange?.(pane);
  }

  function selectSpecimen(id: string) {
    if (selectedId === undefined) {
      setInternalSelectedId(id);
    }
    onSelectedChange?.(id);
  }

  function isCollapsed(pane: RulerSplitPaneId): boolean {
    if (resolvedMode === "3") {
      return false;
    }
    if (resolvedMode === "1") {
      return pane !== resolvedFocused;
    }
    return pane !== resolvedFocused && pane !== WORK_COMPANION[resolvedFocused];
  }

  function paneFlex(pane: RulerSplitPaneId): CSSProperties {
    if (resolvedMode === "3") {
      const grow = pane === "list" ? 0.85 : pane === "specimen" ? 1.5 : 1;
      return { flexBasis: "0%", flexGrow: grow };
    }
    if (resolvedMode === "1") {
      return pane === resolvedFocused
        ? { flexBasis: "0%", flexGrow: 1 }
        : { flexBasis: "44px", flexGrow: 0 };
    }
    if (pane === resolvedFocused) {
      return { flexBasis: "0%", flexGrow: 1.35 };
    }
    if (pane === WORK_COMPANION[resolvedFocused]) {
      return { flexBasis: "0%", flexGrow: 1 };
    }
    return { flexBasis: "44px", flexGrow: 0 };
  }

  const resolvedLabel = label ?? t("rulerLabel", "3 ペイン定規ワークベンチ");
  const resolvedHint = hint ?? t("rulerHint", "列数で幅を再配分");

  const paneInfo: Record<
    RulerSplitPaneId,
    { en: string; jp: string; meta: string; icon: ReactNode }
  > = {
    list: {
      en: "LIST",
      jp: t("rulerPaneList", "一覧"),
      meta: t("rulerCount", "{count} 件", { count: resolvedSpecimens.length }),
      icon: <List aria-hidden="true" size={13} weight="bold" />,
    },
    specimen: {
      en: "SPECIMEN",
      jp: t("rulerPaneSpecimen", "標本"),
      meta: specimen?.code ?? "—",
      icon: <FrameCorners aria-hidden="true" size={13} weight="bold" />,
    },
    spec: {
      en: "SPEC",
      jp: t("rulerPaneSpec", "仕様"),
      meta: t("rulerSpecCount", "{count} 項目", { count: specimen?.specs.length ?? 0 }),
      icon: <Ruler aria-hidden="true" size={13} weight="bold" />,
    },
  };

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.bar}>
        <div className={styles.barLeft}>
          <Ruler aria-hidden="true" className={styles.barIcon} size={14} weight="bold" />
          <span className={styles.barTitle}>{resolvedLabel}</span>
          <span className={styles.barHint}>{resolvedHint}</span>
        </div>
        <fieldset aria-label={t("rulerModeAria", "列数モード")} className={styles.seg}>
          {WORK_MODES.map((value) => (
            <button
              data-i484-press="row"
              data-i484-focus="inset"
              aria-pressed={resolvedMode === value}
              className={styles.segBtn}
              key={value}
              onClick={() => changeMode(value)}
              type="button"
            >
              {t("rulerModeOption", "{count} 列", { count: value })}
            </button>
          ))}
        </fieldset>
      </div>

      {specimen ? (
        <div className={styles.workbench}>
          {WORK_PANES.map((pane) => {
            const info = paneInfo[pane];
            const collapsed = isCollapsed(pane);
            return (
              <section
                aria-label={t("rulerPaneAria", "{name}ペイン", { name: info.jp })}
                className={styles.workPane}
                data-collapsed={collapsed}
                data-focused={resolvedFocused === pane}
                key={pane}
                style={paneFlex(pane)}
              >
                {collapsed ? (
                  <button
                    data-i484-press="row"
                    data-i484-focus="inset"
                    aria-label={t("rulerOpenAria", "{name}列を開く", { name: info.jp })}
                    className={styles.workRail}
                    onClick={() => focusPane(pane)}
                    type="button"
                  >
                    <span className={styles.workRailIcon}>{info.icon}</span>
                    <span className={styles.workRailLabel}>{info.jp}</span>
                    <span className={styles.workRailEn}>{info.en}</span>
                  </button>
                ) : (
                  <>
                    <header className={styles.workHead}>
                      <button
                        data-i484-press="row"
                        data-i484-focus="inset"
                        aria-label={t("rulerFocusAria", "{name}を選択", { name: info.jp })}
                        aria-pressed={resolvedFocused === pane}
                        className={styles.workHeadBtn}
                        onClick={() => focusPane(pane)}
                        type="button"
                      >
                        {info.icon}
                        <span className={styles.workHeadEn}>{info.en}</span>
                        <span className={styles.workHeadJp}>{info.jp}</span>
                      </button>
                      <span className={styles.workHeadMeta}>{info.meta}</span>
                    </header>

                    <div className={styles.workRuler} aria-hidden="true">
                      {WORK_TICKS.map((tick) => (
                        <span
                          className={tick % 4 === 0 ? styles.workTickMajor : styles.workTick}
                          key={tick}
                        />
                      ))}
                    </div>

                    <div className={styles.workBody}>
                      {pane === "list" ? (
                        <div className={styles.workList}>
                          {resolvedSpecimens.map((item) => (
                            <button
                              data-i484-press="row"
                              data-i484-focus="inset"
                              aria-pressed={specimen.id === item.id}
                              className={styles.workListItem}
                              key={item.id}
                              onClick={() => selectSpecimen(item.id)}
                              type="button"
                            >
                              <span className={styles.workListCode}>{item.code}</span>
                              <span className={styles.workListName}>{item.name}</span>
                              <span className={styles.workListCat}>{item.category}</span>
                            </button>
                          ))}
                        </div>
                      ) : null}

                      {pane === "specimen" ? (
                        <div className={styles.workSpecimen}>
                          <div className={styles.workSpecimenTop}>
                            <span className={styles.workSpecimenCode}>{specimen.code}</span>
                            <span className={styles.tag}>{specimen.category}</span>
                          </div>
                          <div className={styles.workSpecimenName}>{specimen.name}</div>
                          {specimen.kana ? (
                            <div className={styles.workSpecimenKana}>{specimen.kana}</div>
                          ) : null}
                          <p className={styles.workSpecimenSummary}>{specimen.summary}</p>
                          <div className={styles.workBars}>
                            {specimen.bars.map((bar) => (
                              <div className={styles.workBarRow} key={bar.label}>
                                <span className={styles.workBarLabel}>{bar.label}</span>
                                <span className={styles.workBarTrack}>
                                  <span
                                    className={styles.workBarFill}
                                    style={{ width: `${clampNumber(bar.value, 0, 100)}%` }}
                                  />
                                </span>
                                <span className={styles.workBarValue}>{bar.display}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {pane === "spec" ? (
                        <div className={styles.workSpec}>
                          <div className={styles.workSpecTitle}>
                            {t("rulerSpecTitle", "{code} 仕様", { code: specimen.code })}
                          </div>
                          <dl className={styles.workSpecList}>
                            {specimen.specs.map(([specLabel, specValue]) => (
                              <div className={styles.workSpecRow} key={specLabel}>
                                <dt>{specLabel}</dt>
                                <dd className={styles.mono}>{specValue}</dd>
                              </div>
                            ))}
                          </dl>
                          <div className={styles.workSpecFoot}>
                            <Check aria-hidden="true" size={13} weight="bold" />
                            {t("rulerAdopted", "採用候補")}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <p className={styles.empty}>{t("noData", "データがありません")}</p>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. ProportionalBarGrid — 比率連動バー区画 (#05)
 * ========================================================================== */

type RatioTuple = [number, number, number];
export type ProportionalRatioDensity = "compact" | "medium" | "full";

export interface ProportionalBarPane {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  summary: string;
  note: string;
  metrics: readonly (readonly [string, string])[];
  barLabel: string;
  barValue: number;
  barDisplay: string;
}

export interface ProportionalBarGridProps extends HTMLAttributes<HTMLDivElement> {
  defaultRatios?: readonly [number, number, number];
  equalLabel?: string;
  hint?: string;
  initialLabel?: string;
  label?: string;
  minRatio?: number;
  onRatiosChange?: (ratios: [number, number, number]) => void;
  panes?: readonly ProportionalBarPane[];
  ratios?: readonly [number, number, number];
}

const RATIO_INITIAL: RatioTuple = [18, 30, 52];
const RATIO_EVEN: RatioTuple = [34, 33, 33];
const RATIO_MIN = 12;

function normalizeRatios(input: readonly number[] | undefined, min: number): RatioTuple {
  const safeMin = Math.min(Math.max(min, 0), 32);
  if (!input || input.length < 3) {
    return [...RATIO_INITIAL];
  }
  const raw: RatioTuple = [0, 1, 2].map((index) => {
    const value = input[index];
    return typeof value === "number" && Number.isFinite(value)
      ? Math.max(value, safeMin)
      : (RATIO_INITIAL[index] ?? 33);
  }) as RatioTuple;
  const sum = raw[0] + raw[1] + raw[2];
  if (sum <= 0) {
    return [...RATIO_INITIAL];
  }
  if (sum > 99.5 && sum < 100.5) {
    return raw;
  }
  const scale = 100 / sum;
  return [raw[0] * scale, raw[1] * scale, raw[2] * scale];
}

function adjustRatioPair(base: RatioTuple, index: number, delta: number, min: number): RatioTuple {
  const safeMin = Math.min(Math.max(min, 0), 49);
  const upper = base[index] ?? 0;
  const lower = base[index + 1] ?? 0;
  const sum = upper + lower;
  const maxUpper = Math.max(safeMin, sum - safeMin);
  const nextUpper = clampNumber(upper + delta, Math.min(safeMin, maxUpper), maxUpper);
  const nextLower = sum - nextUpper;
  const next: RatioTuple = [base[0], base[1], base[2]];
  if (index === 0) {
    next[0] = nextUpper;
    next[1] = nextLower;
  } else {
    next[1] = nextUpper;
    next[2] = nextLower;
  }
  return next;
}

function matchesRatio(ratios: RatioTuple, target: readonly [number, number, number]): boolean {
  return target.every((value, index) => Math.abs((ratios[index] ?? 0) - value) < 0.5);
}

function densityForRatio(ratio: number): ProportionalRatioDensity {
  if (ratio < 20) {
    return "compact";
  }
  if (ratio < 40) {
    return "medium";
  }
  return "full";
}

function buildDefaultRatioPanes(t: Translate): readonly ProportionalBarPane[] {
  return [
    {
      id: "roof",
      code: "01",
      title: t("ratioRoofTitle", "屋根・小屋組"),
      subtitle: "ROOF / TRUSS",
      summary: t("ratioRoofSummary", "小屋梁 180×120、母屋 90×90。"),
      note: t("ratioRoofNote", "積雪 0.35 kN/m² を小屋組全体で負担し、妻壁の耐力壁へ伝達する。"),
      metrics: [
        [t("ratioMetricRoofBeam", "小屋梁"), "180×120"],
        [t("specSpan", "スパン"), "2.73 m"],
        [t("specDeflection", "たわみ"), "1/300"],
      ],
      barLabel: t("barBendingMargin", "曲げ余力"),
      barValue: 68,
      barDisplay: "68 %",
    },
    {
      id: "floor",
      code: "02",
      title: t("ratioFloorTitle", "2 階・床組"),
      subtitle: "FLOOR / JOIST",
      summary: t("ratioFloorSummary", "床梁 240×105、根太 45×60。"),
      note: t(
        "ratioFloorNote",
        "床梁スパン 3.64 m、曲げ 8.6 kN·m。剛床は構造用合板 12mm で確保する。",
      ),
      metrics: [
        [t("specSpan", "スパン"), "3.64 m"],
        [t("specDeflection", "たわみ"), "1/320"],
        [t("specBending", "曲げ"), "8.6 kN·m"],
      ],
      barLabel: t("barBendingMargin", "曲げ余力"),
      barValue: 74,
      barDisplay: "74 %",
    },
    {
      id: "base",
      code: "03",
      title: t("ratioBaseTitle", "1 階・基礎"),
      subtitle: "BASE / FOUNDATION",
      summary: t("ratioBaseSummary", "ベタ基礎、立上り 150mm。"),
      note: t(
        "ratioBaseNote",
        "土台 120mm 角をアンカーボルト M16 で固定し、地盤反力 38 kN/m² を確認する。",
      ),
      metrics: [
        [t("ratioMetricFoundation", "基礎"), t("masonryValMatFoundation", "ベタ基礎")],
        [t("ratioMetricUpstand", "立上り"), "150 mm"],
        [t("ratioMetricGroundReaction", "地盤反力"), "38 kN/m²"],
      ],
      barLabel: t("ratioBarSupport", "支持余力"),
      barValue: 82,
      barDisplay: "82 %",
    },
  ];
}

export function ProportionalBarGrid({
  className,
  defaultRatios,
  equalLabel,
  hint,
  initialLabel,
  label,
  minRatio = RATIO_MIN,
  onRatiosChange,
  panes,
  ratios: ratiosProp,
  ...rest
}: ProportionalBarGridProps) {
  const t = useI484T();
  const defaultPanes = useMemo(() => buildDefaultRatioPanes(t), [t]);
  const resolvedPanes = (panes ?? defaultPanes).slice(0, 3);
  const [internalRatios, setInternalRatios] = useState<RatioTuple>(() =>
    normalizeRatios(defaultRatios ?? RATIO_INITIAL, minRatio),
  );
  const ratios = normalizeRatios(ratiosProp ?? internalRatios, minRatio);
  const [dragging, setDragging] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    index: number;
    startY: number;
    startRatios: RatioTuple;
    height: number;
  } | null>(null);

  function commitRatios(next: RatioTuple) {
    if (ratiosProp === undefined) {
      setInternalRatios(next);
    }
    onRatiosChange?.(next);
  }

  function handleSplitterDown(index: number, event: ReactPointerEvent<HTMLButtonElement>) {
    const grid = gridRef.current;
    if (!grid) {
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      index,
      startY: event.clientY,
      startRatios: [ratios[0], ratios[1], ratios[2]],
      height: grid.getBoundingClientRect().height,
    };
    setDragging(index);
  }

  function handleSplitterMove(index: number, event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.index !== index || drag.height <= 0) {
      return;
    }
    const delta = ((event.clientY - drag.startY) / drag.height) * 100;
    commitRatios(adjustRatioPair(drag.startRatios, index, delta, minRatio));
  }

  function handleSplitterUp(index: number, event: ReactPointerEvent<HTMLButtonElement>) {
    if (dragRef.current?.index !== index) {
      return;
    }
    dragRef.current = null;
    setDragging(null);
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleSplitterKey(index: number, event: ReactKeyboardEvent<HTMLButtonElement>) {
    const step = event.shiftKey ? 5 : 2;
    if (event.key === "ArrowUp") {
      event.preventDefault();
      commitRatios(adjustRatioPair(ratios, index, -step, minRatio));
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      commitRatios(adjustRatioPair(ratios, index, step, minRatio));
    } else if (event.key === "Home") {
      event.preventDefault();
      commitRatios(adjustRatioPair(ratios, index, -100, minRatio));
    } else if (event.key === "End") {
      event.preventDefault();
      commitRatios(adjustRatioPair(ratios, index, 100, minRatio));
    }
  }

  const gridTemplateRows = resolvedPanes
    .map((_, index) => `${ratios[index] ?? 33}fr`)
    .join(" 1px ");

  const resolvedLabel = label ?? t("ratioLabel", "比率連動バー区画");
  const resolvedHint = hint ?? t("ratioHint", "1px 仕切りをドラッグ、密度が自動切替");

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.bar}>
        <div className={styles.barLeft}>
          <SlidersHorizontal
            aria-hidden="true"
            className={styles.barIcon}
            size={14}
            weight="bold"
          />
          <span className={styles.barTitle}>{resolvedLabel}</span>
          <span className={styles.barHint}>{resolvedHint}</span>
        </div>
        <div className={styles.barRight}>
          <output aria-live="polite" className={styles.barMeta}>
            {ratios.map((ratio) => `${Math.round(ratio)}%`).join(" / ")}
          </output>
          <fieldset aria-label={t("ratioPresetAria", "比率プリセット")} className={styles.seg}>
            <button
              data-i484-press="row"
              data-i484-focus="inset"
              aria-pressed={matchesRatio(ratios, RATIO_INITIAL)}
              className={styles.segBtn}
              onClick={() => commitRatios([...RATIO_INITIAL])}
              type="button"
            >
              {initialLabel ?? t("ratioPresetInitial", "初期比率")}
            </button>
            <button
              data-i484-press="row"
              data-i484-focus="inset"
              aria-pressed={matchesRatio(ratios, RATIO_EVEN)}
              className={styles.segBtn}
              onClick={() => commitRatios([...RATIO_EVEN])}
              type="button"
            >
              {equalLabel ?? t("ratioPresetEven", "均等")}
            </button>
          </fieldset>
        </div>
      </div>

      {resolvedPanes.length > 0 ? (
        <div
          className={styles.ratioGrid}
          data-dragging={dragging !== null}
          ref={gridRef}
          style={{ gridTemplateRows }}
        >
          {resolvedPanes.map((pane, index) => {
            const ratio = ratios[index] ?? 0;
            const density = densityForRatio(ratio);
            const densityLabel =
              density === "compact"
                ? t("ratioDensityCompact", "密集")
                : density === "medium"
                  ? t("ratioDensityMedium", "標準")
                  : t("ratioDensityFull", "詳細");
            const previousPane = index > 0 ? resolvedPanes[index - 1] : undefined;
            return (
              <Fragment key={pane.id}>
                {previousPane ? (
                  <button
                    aria-label={t(
                      "ratioSplitterAria",
                      "{above} と {below} の比率を調整（現在 上 {abovePct}%、下 {belowPct}%）",
                      {
                        above: previousPane.title,
                        below: pane.title,
                        abovePct: Math.round(ratios[index - 1] ?? 0),
                        belowPct: Math.round(ratio),
                      },
                    )}
                    className={styles.ratioSplitter}
                    data-active={dragging === index - 1}
                    onKeyDown={(event) => handleSplitterKey(index - 1, event)}
                    onLostPointerCapture={(event) => handleSplitterUp(index - 1, event)}
                    onPointerCancel={(event) => handleSplitterUp(index - 1, event)}
                    onPointerDown={(event) => handleSplitterDown(index - 1, event)}
                    onPointerMove={(event) => handleSplitterMove(index - 1, event)}
                    onPointerUp={(event) => handleSplitterUp(index - 1, event)}
                    type="button"
                  >
                    <span aria-hidden="true" className={styles.ratioGrip} />
                  </button>
                ) : null}

                <section
                  aria-label={pane.title}
                  className={styles.ratioPane}
                  data-density={density}
                >
                  <header className={styles.ratioHead}>
                    <span className={styles.ratioCode}>{pane.code}</span>
                    <span className={styles.ratioTitle}>{pane.title}</span>
                    <span className={styles.ratioSub}>{pane.subtitle}</span>
                    <span className={styles.ratioDensity}>{densityLabel}</span>
                    <span className={styles.ratioPct}>{Math.round(ratio)}%</span>
                  </header>

                  <div className={styles.ratioCompactLine}>{pane.summary}</div>

                  <div className={styles.ratioMetrics}>
                    {pane.metrics.slice(0, 2).map(([metricLabel, metricValue]) => (
                      <div className={styles.ratioMetric} key={metricLabel}>
                        <span>{metricLabel}</span>
                        <span className={styles.mono}>{metricValue}</span>
                      </div>
                    ))}
                  </div>

                  <div className={styles.ratioFull}>
                    <p className={styles.ratioNote}>{pane.note}</p>
                    <div className={styles.ratioMetricRow}>
                      {pane.metrics.map(([metricLabel, metricValue]) => (
                        <div className={styles.ratioMetric} key={metricLabel}>
                          <span>{metricLabel}</span>
                          <span className={styles.mono}>{metricValue}</span>
                        </div>
                      ))}
                    </div>
                    <div className={styles.ratioBarRow}>
                      <span className={styles.ratioBarLabel}>{pane.barLabel}</span>
                      <span className={styles.ratioBarTrack}>
                        <span
                          className={styles.ratioBarFill}
                          style={{ width: `${clampNumber(pane.barValue, 0, 100)}%` }}
                        />
                      </span>
                      <span className={styles.ratioBarValue}>{pane.barDisplay}</span>
                    </div>
                  </div>
                </section>
              </Fragment>
            );
          })}
        </div>
      ) : (
        <p className={styles.empty}>{t("noData", "データがありません")}</p>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. AccordionColumns — 横開きアコーディオン列 (#06)
 * ========================================================================== */

export interface AccordionColumnItem {
  id?: string;
  code: string;
  title: string;
  kana?: string;
  lead: string;
  status: string;
  tone?: "ok" | "neutral";
  rows: readonly (readonly [string, string])[];
}

export interface AccordionColumnsProps extends HTMLAttributes<HTMLDivElement> {
  activeIndex?: number;
  columns?: readonly AccordionColumnItem[];
  defaultActiveIndex?: number;
  footNote?: string;
  hint?: string;
  label?: string;
  onActiveChange?: (index: number, column: AccordionColumnItem) => void;
}

function buildDefaultAccordionColumns(t: Translate): readonly AccordionColumnItem[] {
  return [
    {
      id: "structure",
      code: "01",
      title: t("accCol1Title", "構法"),
      kana: t("accCol1Kana", "こうほう"),
      lead: t("accCol1Lead", "在来軸組構法を採用し、柱 105mm 角・梁 240mm を基本寸法とする。"),
      status: t("accCol1Status", "採用"),
      tone: "ok",
      rows: [
        [t("accRowFraming", "軸組"), t("accVal105sq", "105 mm 角")],
        [t("accRowJoint", "継手"), t("accValJoint", "金物併用")],
        [t("tagShearWall", "耐力壁"), t("accValShearLayout", "2P 配置")],
      ],
    },
    {
      id: "resistance",
      code: "02",
      title: t("accCol2Title", "耐力"),
      kana: t("accCol2Kana", "たいりょく"),
      lead: t("accCol2Lead", "壁量計算と偏心率を確認し、1 階の耐力壁を外周へバランス配置する。"),
      status: t("accCol2Status", "適合"),
      tone: "ok",
      rows: [
        [t("accRowRequiredWall", "必要壁量"), "28.4 m"],
        [t("accRowAdequacy", "充足率"), "118 %"],
        [t("accRowEccentricity", "偏心率"), "0.08"],
      ],
    },
    {
      id: "insulation",
      code: "03",
      title: t("accCol3Title", "断熱"),
      kana: t("accCol3Kana", "だんねつ"),
      lead: t("accCol3Lead", "外皮性能は UA 値 0.46 を目標に、充填断熱と付加断熱を併用する。"),
      status: t("accCol3Status", "適合"),
      tone: "ok",
      rows: [
        [t("accRowUA", "UA 値"), "0.46"],
        [t("accRowEtaAC", "ηAC 値"), "2.8"],
        [t("accRowInsulation", "断熱材"), t("accValInsulation", "GW 105 mm")],
      ],
    },
    {
      id: "services",
      code: "04",
      title: t("accCol4Title", "設備"),
      kana: t("accCol4Kana", "せつび"),
      lead: t("accCol4Lead", "給排水・換気の配管ルートを構造躯体と干渉しないよう整理する。"),
      status: t("accCol4Status", "調整中"),
      tone: "neutral",
      rows: [
        [t("accRowSupply", "給水"), "13 mm"],
        [t("accRowDrain", "排水"), "50 mm"],
        [t("accRowVentilation", "換気"), t("accValVentilation", "0.5 回/h")],
      ],
    },
  ];
}

export function AccordionColumns({
  activeIndex,
  className,
  columns,
  defaultActiveIndex = 0,
  footNote,
  hint,
  label,
  onActiveChange,
  ...rest
}: AccordionColumnsProps) {
  const t = useI484T();
  const defaultColumns = useMemo(() => buildDefaultAccordionColumns(t), [t]);
  const resolvedColumns = columns ?? defaultColumns;
  const [internalActive, setInternalActive] = useState(defaultActiveIndex);
  const rawActive = activeIndex ?? internalActive;
  const maxIndex = resolvedColumns.length - 1;
  const active = maxIndex < 0 ? -1 : clampNumber(rawActive, 0, maxIndex);
  const activeColumn = active >= 0 ? resolvedColumns[active] : undefined;

  function selectColumn(index: number) {
    const column = resolvedColumns[index];
    if (!column) {
      return;
    }
    if (activeIndex === undefined) {
      setInternalActive(index);
    }
    onActiveChange?.(index, column);
  }

  const resolvedLabel = label ?? t("accLabel", "横開きアコーディオン列");
  const resolvedHint = hint ?? t("accHint", "列を押すと横に開き、他は 40px 索引へ");

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.bar}>
        <div className={styles.barLeft}>
          <Columns aria-hidden="true" className={styles.barIcon} size={14} weight="bold" />
          <span className={styles.barTitle}>{resolvedLabel}</span>
          <span className={styles.barHint}>{resolvedHint}</span>
        </div>
        <output aria-live="polite" className={styles.barMeta}>
          {t("accReadout", "{code} / {total} · {title}", {
            code: activeColumn?.code ?? "—",
            total: String(resolvedColumns.length).padStart(2, "0"),
            title: activeColumn?.title ?? "",
          })}
        </output>
      </div>

      {resolvedColumns.length > 0 ? (
        <div className={styles.accordion}>
          {resolvedColumns.map((column, index) => {
            const isActive = active === index;
            return (
              <section
                aria-label={column.title}
                className={styles.accordionCol}
                data-active={isActive}
                key={column.id ?? column.code}
                style={{
                  flexBasis: isActive ? "0%" : "40px",
                  flexGrow: isActive ? 1 : 0,
                }}
              >
                {isActive ? (
                  <div className={styles.accordionOpen} key={`open-${column.id ?? column.code}`}>
                    <header className={styles.accordionHead}>
                      <span className={styles.accordionNo}>{column.code}</span>
                      <span className={styles.accordionTitle}>{column.title}</span>
                      {column.kana ? (
                        <span className={styles.accordionKana}>{column.kana}</span>
                      ) : null}
                      <span className={cn(styles.tag, column.tone === "ok" && styles.tagOk)}>
                        {column.status}
                      </span>
                    </header>
                    <p className={styles.accordionLead}>{column.lead}</p>
                    <dl className={styles.accordionRows}>
                      {column.rows.map(([rowLabel, rowValue]) => (
                        <div className={styles.accordionRow} key={rowLabel}>
                          <dt>{rowLabel}</dt>
                          <dd className={styles.mono}>{rowValue}</dd>
                        </div>
                      ))}
                    </dl>
                    <footer className={styles.accordionFoot}>
                      <Columns aria-hidden="true" size={13} weight="bold" />
                      <span>{footNote ?? t("accFoot", "他の列を押すと横へ開く")}</span>
                    </footer>
                  </div>
                ) : (
                  <button
                    data-i484-press="row"
                    data-i484-focus="inset"
                    aria-label={t("accOpenAria", "{title} を開く", { title: column.title })}
                    className={styles.accordionRail}
                    onClick={() => selectColumn(index)}
                    type="button"
                  >
                    <span className={styles.accordionRailNo}>{column.code}</span>
                    <span className={styles.accordionRailTitle}>{column.title}</span>
                    {column.kana ? (
                      <span className={styles.accordionRailKana}>{column.kana}</span>
                    ) : null}
                    <span className={styles.accordionRailIcon}>
                      <CaretRight aria-hidden="true" size={12} weight="bold" />
                    </span>
                  </button>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <p className={styles.empty}>{t("noData", "データがありません")}</p>
      )}
    </div>
  );
}

/* ============================================================================
 * 5. MasonrySnapBoard — 高さ連動スナップ盤 (#09)
 * ========================================================================== */

export interface MasonryCardItem {
  id: string;
  code: string;
  title: string;
  tag: string;
  summary: string;
  note: string;
  rows: readonly (readonly [string, string])[];
}

export interface MasonrySnapBoardProps extends HTMLAttributes<HTMLDivElement> {
  cards?: readonly MasonryCardItem[];
  defaultExpandedIds?: readonly string[];
  expandedIds?: readonly string[];
  hint?: string;
  label?: string;
  onExpandedChange?: (ids: string[]) => void;
}

function buildDefaultMasonryCards(t: Translate): readonly MasonryCardItem[] {
  return [
    {
      id: "s01",
      code: "S-01",
      title: t("rulerS01Name", "耐力壁 2P"),
      tag: t("tagShearWall", "耐力壁"),
      summary: t("masonryS01Summary", "壁倍率 2.5 · 合板 9mm"),
      note: t("masonryS01Note", "柱 105mm 角に合板 9mm を N50 で周辺固定する。"),
      rows: [
        [t("rulerSpecWallFactor", "壁倍率"), "2.5"],
        [t("rulerSpecPlywood", "面材"), t("masonryValPlywood", "合板 9 mm")],
        [t("masonryRowPost", "柱"), t("accVal105sq", "105 mm 角")],
      ],
    },
    {
      id: "s02",
      code: "S-02",
      title: t("rulerS02Name", "独立柱 105"),
      tag: t("tagTimberFrame", "在来軸組"),
      summary: t("masonryS02Summary", "105×105 · スギ E65"),
      note: t("masonryS02Note", "圧縮 12.4 kN。継手は金物併用で柱脚を固定する。"),
      rows: [
        [t("specSection", "断面"), "105×105"],
        [t("specSpecies", "樹種"), t("masonryValCedar", "スギ E65")],
        [t("specCompression", "圧縮"), "12.4 kN"],
      ],
    },
    {
      id: "s03",
      code: "S-03",
      title: t("rulerS03Name", "床梁 240"),
      tag: t("tagFloorFraming", "床組"),
      summary: t("masonryS03Summary", "240×105 · スパン 3.64m"),
      note: t("masonryS03Note", "曲げ 8.6 kN·m。たわみ制限 1/320 を満足する。"),
      rows: [
        [t("specSection", "断面"), "240×105"],
        [t("specSpan", "スパン"), "3.64 m"],
        [t("specBending", "曲げ"), "8.6 kN·m"],
      ],
    },
    {
      id: "s04",
      code: "S-04",
      title: t("rulerS04Name", "小屋梁 180"),
      tag: t("tagRoofFraming", "小屋組"),
      summary: t("masonryS04Summary", "180×120 · スパン 2.73m"),
      note: t("masonryS04Note", "曲げ 6.2 kN·m。母屋 90mm 角を受け止める。"),
      rows: [
        [t("specSection", "断面"), "180×120"],
        [t("specSpan", "スパン"), "2.73 m"],
        [t("specBending", "曲げ"), "6.2 kN·m"],
      ],
    },
    {
      id: "s05",
      code: "S-05",
      title: t("rulerS05Name", "筋交い 45"),
      tag: t("tagShearWall", "耐力壁"),
      summary: t("masonryS05Summary", "45×90 · 倍率 2.0"),
      note: t("masonryS05Note", "端部は山形金物で固定し、面材との併用を確認する。"),
      rows: [
        [t("specSection", "断面"), "45×90"],
        [t("specFactor", "倍率"), "2.0"],
        [t("specHardware", "金物"), t("masonryValBracket", "山形金物")],
      ],
    },
    {
      id: "s06",
      code: "S-06",
      title: t("masonryS06Name", "柱脚金物"),
      tag: t("tagHardware", "金物"),
      summary: t("masonryS06Summary", "M16 · 引抜 6.8kN"),
      note: t("masonryS06Note", "アンカーボルト M16 と柱脚金物を併用する。"),
      rows: [
        [t("masonryRowDiameter", "径"), "M16"],
        [t("masonryRowPullout", "引抜"), "6.8 kN"],
        [t("masonryRowFoundation", "基礎"), t("masonryValMatFoundation", "ベタ基礎")],
      ],
    },
  ];
}

export function MasonrySnapBoard({
  cards,
  className,
  defaultExpandedIds,
  expandedIds,
  hint,
  label,
  onExpandedChange,
  ...rest
}: MasonrySnapBoardProps) {
  const t = useI484T();
  const baseId = useId();
  const defaultCards = useMemo(() => buildDefaultMasonryCards(t), [t]);
  const resolvedCards = cards ?? defaultCards;
  const [internalExpanded, setInternalExpanded] = useState<readonly string[]>(
    () => defaultExpandedIds ?? (resolvedCards[0] ? [resolvedCards[0].id] : []),
  );
  const expanded = expandedIds ?? internalExpanded;
  const [heights, setHeights] = useState({ left: 0, right: 0 });
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (resolvedCards.length === 0) {
      return undefined;
    }
    const left = leftRef.current;
    const right = rightRef.current;
    if (!left || !right) {
      return undefined;
    }
    const update = (): void => {
      const nextLeft = Math.round(left.getBoundingClientRect().height);
      const nextRight = Math.round(right.getBoundingClientRect().height);
      setHeights((previous) =>
        previous.left === nextLeft && previous.right === nextRight
          ? previous
          : { left: nextLeft, right: nextRight },
      );
    };
    update();
    if (typeof ResizeObserver === "undefined") {
      return undefined;
    }
    const observer = new ResizeObserver(update);
    observer.observe(left);
    observer.observe(right);
    return () => observer.disconnect();
  }, [resolvedCards.length]);

  const leftCards = resolvedCards.filter((_, index) => index % 2 === 0);
  const rightCards = resolvedCards.filter((_, index) => index % 2 === 1);
  const allExpanded =
    resolvedCards.length > 0 && resolvedCards.every((card) => expanded.includes(card.id));

  function commitExpanded(next: string[]) {
    if (expandedIds === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  }

  function toggleCard(id: string) {
    commitExpanded(
      expanded.includes(id) ? expanded.filter((item) => item !== id) : [...expanded, id],
    );
  }

  function toggleAll() {
    commitExpanded(allExpanded ? [] : resolvedCards.map((card) => card.id));
  }

  function renderCard(card: MasonryCardItem) {
    const isExpanded = expanded.includes(card.id);
    const bodyId = `${baseId}-body-${card.id}`;
    return (
      <article className={styles.masonryCard} data-expanded={isExpanded} key={card.id}>
        <button
          data-i484-press="row"
          data-i484-focus="inset"
          aria-controls={bodyId}
          aria-expanded={isExpanded}
          className={styles.masonryCardHead}
          onClick={() => toggleCard(card.id)}
          type="button"
        >
          <span className={styles.masonryCardTop}>
            <span className={styles.masonryCode}>{card.code}</span>
            <span className={styles.tag}>{card.tag}</span>
            <span className={styles.masonryToggle}>
              {isExpanded ? (
                <Minus aria-hidden="true" size={12} weight="bold" />
              ) : (
                <Plus aria-hidden="true" size={12} weight="bold" />
              )}
            </span>
          </span>
          <span className={styles.masonryTitle}>{card.title}</span>
          <span className={styles.masonrySummary}>{card.summary}</span>
        </button>

        <div aria-hidden={!isExpanded} className={styles.masonryBodyWrap} id={bodyId}>
          <div className={styles.masonryBody}>
            <div className={styles.masonryBodyInner}>
              <p className={styles.masonryNote}>{card.note}</p>
              <dl className={styles.masonryRows}>
                {card.rows.map(([rowLabel, rowValue]) => (
                  <div className={styles.masonryRow} key={rowLabel}>
                    <dt>{rowLabel}</dt>
                    <dd className={styles.mono}>{rowValue}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </article>
    );
  }

  const resolvedLabel = label ?? t("masonryLabel", "高さ連動スナップ盤");
  const resolvedHint = hint ?? t("masonryHint", "カードを開閉すると下段が連動");

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.bar}>
        <div className={styles.barLeft}>
          <ArrowsDownUp aria-hidden="true" className={styles.barIcon} size={14} weight="bold" />
          <span className={styles.barTitle}>{resolvedLabel}</span>
          <span className={styles.barHint}>{resolvedHint}</span>
        </div>
        <div className={styles.barRight}>
          <output aria-live="polite" className={styles.barMeta}>
            {t("masonryHeights", "左列 {left}px / 右列 {right}px", {
              left: heights.left,
              right: heights.right,
            })}
          </output>
          {resolvedCards.length > 0 ? (
            <button
              data-i484-surface="grain"
              data-i484-press="grain"
              data-i484-focus="ring"
              className={styles.actionBtn}
              onClick={toggleAll}
              type="button"
            >
              {allExpanded ? (
                <Minus aria-hidden="true" size={12} weight="bold" />
              ) : (
                <Plus aria-hidden="true" size={12} weight="bold" />
              )}
              {allExpanded ? t("masonryCollapseAll", "全閉") : t("masonryExpandAll", "全開")}
            </button>
          ) : null}
        </div>
      </div>

      {resolvedCards.length > 0 ? (
        <div className={styles.masonry}>
          <div className={styles.masonryCol} ref={leftRef}>
            {leftCards.map(renderCard)}
          </div>
          <div className={styles.masonryCol} ref={rightRef}>
            {rightCards.map(renderCard)}
          </div>
        </div>
      ) : (
        <p className={styles.empty}>{t("noData", "データがありません")}</p>
      )}
    </div>
  );
}
