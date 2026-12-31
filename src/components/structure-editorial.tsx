import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CaretRight,
  CaretUp,
  Check,
  CornersOut,
  Lock,
  X,
} from "@phosphor-icons/react";
import type { CSSProperties, HTMLAttributes, ReactNode, UIEvent } from "react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { prefersReducedMotion } from "../utils/reduced-motion.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./structure-editorial.module.css";

type Translate = ReturnType<typeof useI484T>;

export interface StructureSpecRow {
  label: string;
  value: string;
}

/** Collapse when scrolled at or beyond this offset; expand only at or below the expand threshold. */
export const PINNED_SUMMARY_COLLAPSE_THRESHOLD = 96;
/** Expand only when scrolled at or below this offset (hysteresis band 33–95px). */
export const PINNED_SUMMARY_EXPAND_THRESHOLD = 32;
/** Constant in-flow header slot height (px) — never animated, so scrollHeight stays fixed. */
export const PINNED_SUMMARY_HEADER_SLOT_HEIGHT = 148;
/** Compact pinned strip height (px). */
export const PINNED_SUMMARY_COMPACT_HEIGHT = 44;

/* ============================================================================
 * 1. MarginaliaDoc — 欄外注釈ドキュメント (#21)
 * ========================================================================== */

export interface MarginaliaEntry {
  id: number;
  citation: string;
  noteTitle: string;
  noteBody: string;
  before: string;
  passage: string;
  after: string;
}

export interface MarginaliaDocProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  activeId?: number;
  defaultActiveId?: number;
  entries?: readonly MarginaliaEntry[];
  hint?: string;
  label?: string;
  meta?: string;
  onActiveChange?: (id: number) => void;
}

function buildDefaultMarginaliaEntries(t: Translate): readonly MarginaliaEntry[] {
  return [
    {
      id: 1,
      citation: "1",
      noteTitle: t("marginaliaE1Title", "行間の単位"),
      noteBody: t(
        "marginaliaE1Body",
        "本文の行送りは 1.75 倍を基準にし、見出しとの差で階層を示す。",
      ),
      before: t("marginaliaE1Before", "紙面の読みやすさは、文字の大きさより先に"),
      passage: t("marginaliaE1Passage", "行間が情報の呼吸を決める"),
      after: t("marginaliaE1After", "。行送りを詰めすぎると、視線は行の境界で迷子になる。"),
    },
    {
      id: 2,
      citation: "2",
      noteTitle: t("marginaliaE2Title", "余白の測り方"),
      noteBody: t(
        "marginaliaE2Body",
        "余白は 4px グリッドで数え、12px 未満では区画として認識されない。",
      ),
      before: t("marginaliaE2Before", "余白は欠落ではなく、"),
      passage: t("marginaliaE2Passage", "関係を測るための物差しになる"),
      after: t("marginaliaE2After", "。区画の強さは線の太さではなく、空ける量で決める。"),
    },
    {
      id: 3,
      citation: "3",
      noteTitle: t("marginaliaE3Title", "欄外の位置"),
      noteBody: t(
        "marginaliaE3Body",
        "注釈は該当段落の上端に揃え、1px のリーダー罫で本文へ接続する。",
      ),
      before: t("marginaliaE3Before", "注釈は本文の外側に置き、"),
      passage: t("marginaliaE3Passage", "本文と同時に読まれる位置へ返す"),
      after: t("marginaliaE3After", "。引用番号を押せば、該当箇所と注が同時に灯る。"),
    },
  ];
}

export function MarginaliaDoc({
  activeId,
  className,
  defaultActiveId,
  entries,
  hint,
  label,
  meta,
  onActiveChange,
  ...rest
}: MarginaliaDocProps) {
  const t = useI484T();
  const defaultEntries = useMemo(() => buildDefaultMarginaliaEntries(t), [t]);
  const resolvedEntries = entries && entries.length > 0 ? entries : defaultEntries;
  const [internalActiveId, setInternalActiveId] = useState<number>(
    () => defaultActiveId ?? resolvedEntries[0]?.id ?? 0,
  );
  const resolvedActiveId = activeId ?? internalActiveId;
  const resolvedLabel = label ?? t("marginaliaLabel", "第 2 章 / 余白の設計");
  const resolvedMeta =
    meta ?? t("marginaliaMeta", "欄外注 {count} 件 / 本文 1 段", { count: resolvedEntries.length });
  const resolvedHint =
    hint ??
    t(
      "marginaliaHint",
      "引用番号 [1]–[3] を押すと、本文の該当箇所と欄外注カードが 1px のリーダー罫ごと同時に切り替わる。",
    );

  function selectActive(nextId: number) {
    if (activeId === undefined) {
      setInternalActiveId(nextId);
    }
    onActiveChange?.(nextId);
  }

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.bar}>
        <span className={styles.kicker}>{resolvedLabel}</span>
        <span className={styles.meta}>{resolvedMeta}</span>
      </div>
      <div className={styles.marginaliaRows}>
        {resolvedEntries.map((entry) => {
          const isActive = entry.id === resolvedActiveId;
          return (
            <div
              className={cn(styles.marginaliaRow, isActive && styles.marginaliaRowActive)}
              data-active={isActive}
              key={entry.id}
            >
              <p className={styles.marginaliaBody}>
                {entry.before}
                <mark
                  className={cn(
                    styles.marginaliaPassage,
                    isActive && styles.marginaliaPassageActive,
                  )}
                >
                  {entry.passage}
                  <button
                    data-i484-press="row"
                    data-i484-focus="ring"
                    aria-label={t("marginaliaCiteAria", "引用 {citation} の欄外注を強調", {
                      citation: entry.citation,
                    })}
                    aria-pressed={isActive}
                    className={cn(styles.marginaliaCite, isActive && styles.marginaliaCiteActive)}
                    onClick={() => selectActive(entry.id)}
                    type="button"
                  >
                    [{entry.citation}]
                  </button>
                </mark>
                {entry.after}
              </p>
              <span
                aria-hidden="true"
                className={cn(styles.marginaliaLeader, isActive && styles.marginaliaLeaderActive)}
              />
              <aside
                aria-label={t("marginaliaNoteAria", "欄外注 {citation}", {
                  citation: entry.citation,
                })}
                className={cn(styles.marginaliaNote, isActive && styles.marginaliaNoteActive)}
              >
                <span className={styles.marginaliaNoteIndex}>
                  {t("marginaliaNoteNo", "注 {no}", {
                    no: String(entry.id).padStart(2, "0"),
                  })}
                </span>
                <span className={styles.marginaliaNoteTitle}>{entry.noteTitle}</span>
                <p className={styles.marginaliaNoteBody}>{entry.noteBody}</p>
              </aside>
            </div>
          );
        })}
      </div>
      {resolvedHint ? (
        <p className={styles.hint} data-i484-hint="">
          {resolvedHint}
        </p>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 2. MultiTierIndex — 3 層インデックス標本 (#22)
 * ========================================================================== */

export interface MultiTierIndexSection {
  id: string;
  label: string;
  details: readonly string[];
}

export interface MultiTierIndexChapter {
  id: string;
  label: string;
  sections: readonly MultiTierIndexSection[];
}

export interface MultiTierIndexSelection {
  chapterId: string;
  sectionId: string;
  detail: string;
}

export interface MultiTierIndexProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  chapters?: readonly MultiTierIndexChapter[];
  defaultSelection?: MultiTierIndexSelection;
  hint?: string;
  label?: string;
  meta?: string;
  onSelectionChange?: (selection: MultiTierIndexSelection) => void;
  selection?: MultiTierIndexSelection;
}

function buildDefaultTierChapters(t: Translate): readonly MultiTierIndexChapter[] {
  return [
    {
      id: "ch1",
      label: t("tierCh1", "第1章 紙面の骨格"),
      sections: [
        {
          id: "s11",
          label: t("tierCh1S1", "1-1 グリッド"),
          details: [
            t("tierCh1S1D1", "12 カラム"),
            t("tierCh1S1D2", "8px ベース"),
            t("tierCh1S1D3", "余白 24px"),
          ],
        },
        {
          id: "s12",
          label: t("tierCh1S2", "1-2 段組み"),
          details: [
            t("tierCh1S2D1", "2 段組"),
            t("tierCh1S2D2", "3 段組"),
            t("tierCh1S2D3", "段間 16px"),
          ],
        },
        {
          id: "s13",
          label: t("tierCh1S3", "1-3 柱とノンブル"),
          details: [
            t("tierCh1S3D1", "天ノンブル"),
            t("tierCh1S3D2", "地ノンブル"),
            t("tierCh1S3D3", "柱見出し"),
          ],
        },
      ],
    },
    {
      id: "ch2",
      label: t("tierCh2", "第2章 空間の階層"),
      sections: [
        {
          id: "s21",
          label: t("tierCh2S1", "2-1 引き出し"),
          details: [
            t("tierCh2S1D1", "3 層タブ"),
            t("tierCh2S1D2", "32px 見出し"),
            t("tierCh2S1D3", "前面固定"),
          ],
        },
        {
          id: "s22",
          label: t("tierCh2S2", "2-2 折り畳み"),
          details: [
            t("tierCh2S2D1", "1面 表紙"),
            t("tierCh2S2D2", "2面 見開き"),
            t("tierCh2S2D3", "3面 奥付"),
          ],
        },
        {
          id: "s23",
          label: t("tierCh2S3", "2-3 カメラ"),
          details: [
            t("tierCh2S3D1", "全体俯瞰"),
            t("tierCh2S3D2", "四分象限"),
            t("tierCh2S3D3", "復帰ボタン"),
          ],
        },
      ],
    },
    {
      id: "ch3",
      label: t("tierCh3", "第3章 進行と注釈"),
      sections: [
        {
          id: "s31",
          label: t("tierCh3S1", "3-1 段階ゲート"),
          details: [
            t("tierCh3S1D1", "01 入力"),
            t("tierCh3S1D2", "02 検証"),
            t("tierCh3S1D3", "03 出力"),
          ],
        },
        {
          id: "s32",
          label: t("tierCh3S2", "3-2 欄外注"),
          details: [
            t("tierCh3S2D1", "リーダー罫"),
            t("tierCh3S2D2", "引用番号"),
            t("tierCh3S2D3", "同時強調"),
          ],
        },
        {
          id: "s33",
          label: t("tierCh3S3", "3-3 縮約ヘッダー"),
          details: [
            t("tierCh3S3D1", "高さ 148px"),
            t("tierCh3S3D2", "1 行ストリップ"),
            t("tierCh3S3D3", "閾値 44px"),
          ],
        },
      ],
    },
  ];
}

function resolveTierSelection(
  chapters: readonly MultiTierIndexChapter[],
  raw: MultiTierIndexSelection,
): MultiTierIndexSelection {
  const chapter = chapters.find((item) => item.id === raw.chapterId) ?? chapters[0];
  const section =
    chapter?.sections.find((item) => item.id === raw.sectionId) ?? chapter?.sections[0];
  const detail =
    section && section.details.includes(raw.detail) ? raw.detail : (section?.details[0] ?? "");
  return {
    chapterId: chapter?.id ?? "",
    sectionId: section?.id ?? "",
    detail,
  };
}

interface IndexColumnProps {
  activeIndex: number;
  items: readonly { id: string; label: string }[];
  no: string;
  onSelect: (id: string) => void;
  title: string;
}

function IndexColumn({ activeIndex, items, no, onSelect, title }: IndexColumnProps) {
  const t = useI484T();
  return (
    <fieldset
      aria-label={t("tierColumnAria", "{title}を選択", { title })}
      className={styles.indexColumn}
    >
      <div className={styles.indexColumnHead}>
        <span className={styles.indexColumnNo}>{no}</span>
        <span className={styles.indexColumnTitle}>{title}</span>
        <span className={styles.indexColumnCount}>
          {t("tierCount", "{count} 件", { count: items.length })}
        </span>
      </div>
      <div className={styles.indexList} style={{ "--bar-row": activeIndex } as CSSProperties}>
        <span aria-hidden="true" className={styles.indexBar} />
        {items.map((item, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              data-i484-press="row"
              data-i484-focus="inset"
              aria-pressed={isActive}
              className={cn(styles.indexItem, isActive && styles.indexItemActive)}
              key={item.id}
              onClick={() => onSelect(item.id)}
              type="button"
            >
              <span className={styles.indexItemLabel}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function MultiTierIndex({
  chapters,
  className,
  defaultSelection,
  hint,
  label,
  meta,
  onSelectionChange,
  selection,
  ...rest
}: MultiTierIndexProps) {
  const t = useI484T();
  const defaultChapters = useMemo(() => buildDefaultTierChapters(t), [t]);
  const resolvedChapters = chapters && chapters.length > 0 ? chapters : defaultChapters;
  const initialChapter = resolvedChapters[0];
  const initialSection = initialChapter?.sections[0];
  const [internalSelection, setInternalSelection] = useState<MultiTierIndexSelection>(() =>
    resolveTierSelection(
      resolvedChapters,
      defaultSelection ?? {
        chapterId: initialChapter?.id ?? "",
        sectionId: initialSection?.id ?? "",
        detail: initialSection?.details[0] ?? "",
      },
    ),
  );
  const active = resolveTierSelection(resolvedChapters, selection ?? internalSelection);
  const chapter = resolvedChapters.find((item) => item.id === active.chapterId);
  const section = chapter?.sections.find((item) => item.id === active.sectionId);

  function commit(next: MultiTierIndexSelection) {
    const normalized = resolveTierSelection(resolvedChapters, next);
    if (selection === undefined) {
      setInternalSelection(normalized);
    }
    onSelectionChange?.(normalized);
  }

  function selectChapter(chapterId: string) {
    const nextChapter =
      resolvedChapters.find((item) => item.id === chapterId) ?? resolvedChapters[0];
    const nextSection = nextChapter?.sections[0];
    if (!nextChapter || !nextSection) {
      return;
    }
    commit({
      chapterId: nextChapter.id,
      sectionId: nextSection.id,
      detail: nextSection.details[0] ?? "",
    });
  }

  function selectSection(sectionId: string) {
    if (!chapter) {
      return;
    }
    const nextSection =
      chapter.sections.find((item) => item.id === sectionId) ?? chapter.sections[0];
    if (!nextSection) {
      return;
    }
    commit({
      chapterId: chapter.id,
      sectionId: nextSection.id,
      detail: nextSection.details[0] ?? "",
    });
  }

  function selectDetail(detail: string) {
    if (!chapter || !section) {
      return;
    }
    commit({ chapterId: chapter.id, sectionId: section.id, detail });
  }

  const chapterIndex = Math.max(
    0,
    resolvedChapters.findIndex((item) => item.id === chapter?.id),
  );
  const sectionIndex = Math.max(
    0,
    (chapter?.sections ?? []).findIndex((item) => item.id === section?.id),
  );
  const detailIndex = Math.max(0, (section?.details ?? []).indexOf(active.detail));
  const resolvedLabel = label ?? t("tierLabel", "3 層インデックス / 章 → 節 → 項目");
  const resolvedMeta = meta ?? t("tierMeta", "上流を選ぶと下流が即座に再構成される");
  const resolvedHint = hint;

  return (
    <div className={cn(styles.root, styles.indexRoot, className)} {...rest}>
      <div className={styles.bar}>
        <span className={styles.kicker}>{resolvedLabel}</span>
        <span className={styles.meta}>{resolvedMeta}</span>
      </div>
      <div className={styles.indexBoard}>
        <IndexColumn
          activeIndex={chapterIndex}
          items={resolvedChapters.map((item) => ({ id: item.id, label: item.label }))}
          no="01"
          onSelect={selectChapter}
          title={t("tierColumnChapters", "章")}
        />
        <IndexColumn
          activeIndex={sectionIndex}
          items={(chapter?.sections ?? []).map((item) => ({ id: item.id, label: item.label }))}
          no="02"
          onSelect={selectSection}
          title={t("tierColumnSections", "節")}
        />
        <IndexColumn
          activeIndex={detailIndex}
          items={(section?.details ?? []).map((item) => ({ id: item, label: item }))}
          no="03"
          onSelect={selectDetail}
          title={t("tierColumnDetails", "項目")}
        />
      </div>
      <div aria-live="polite" className={styles.indexPath}>
        <span className={styles.indexPathLabel}>{t("tierPathLabel", "選択経路")}</span>
        <span className={styles.indexPathValue}>
          {chapter?.label ?? ""}
          <span aria-hidden="true" className={styles.indexPathArrow}>
            →
          </span>
          {section?.label ?? ""}
          <span aria-hidden="true" className={styles.indexPathArrow}>
            →
          </span>
          {active.detail}
        </span>
      </div>
      {resolvedHint ? (
        <p className={styles.hint} data-i484-hint="">
          {resolvedHint}
        </p>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 3. FoldoutBrochure — 3 つ折り紙面構造 (#23)
 * ========================================================================== */

export type FoldoutPaneCount = 1 | 2 | 3;

export interface FoldoutBrochureProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  colophonRows?: readonly StructureSpecRow[];
  colophonTitle?: string;
  coverLead?: string;
  coverNo?: string;
  coverTitle?: string;
  defaultPanes?: FoldoutPaneCount;
  hint?: string;
  label?: string;
  modeAriaLabel?: string;
  onPanesChange?: (panes: FoldoutPaneCount) => void;
  openLabel?: string;
  paneTags?: readonly [string, string, string];
  panes?: FoldoutPaneCount;
  closeLabel?: string;
  spreadFigureLabel?: string;
  spreadTitle?: string;
}

function normalizePaneCount(value: number): FoldoutPaneCount {
  if (value <= 1) {
    return 1;
  }
  if (value >= 3) {
    return 3;
  }
  return 2;
}

export function FoldoutBrochure({
  className,
  closeLabel,
  colophonRows,
  colophonTitle,
  coverLead,
  coverNo,
  coverTitle,
  defaultPanes = 1,
  hint,
  label,
  modeAriaLabel,
  onPanesChange,
  openLabel,
  paneTags,
  panes,
  spreadFigureLabel,
  spreadTitle,
  ...rest
}: FoldoutBrochureProps) {
  const t = useI484T();
  const [internalPanes, setInternalPanes] = useState<FoldoutPaneCount>(defaultPanes);
  const resolvedPanes = normalizePaneCount(panes ?? internalPanes);
  const resolvedPanels = paneTags ?? [
    t("foldoutTag1", "1面 表紙"),
    t("foldoutTag2", "2面 見開き"),
    t("foldoutTag3", "3面 奥付"),
  ];
  const resolvedColophonRows = colophonRows ?? [
    { label: t("foldoutSpecFormatLabel", "判型"), value: t("foldoutSpecFormatValue", "A4 変形") },
    { label: t("foldoutSpecFoldLabel", "折り"), value: t("foldoutSpecFoldValue", "3 つ折り") },
    { label: t("foldoutSpecRuleLabel", "罫線"), value: t("foldoutSpecRuleValue", "1px 共有") },
  ];
  const resolvedOpenLabel = openLabel ?? t("foldoutOpen", "ひらく");
  const resolvedCloseLabel = closeLabel ?? t("foldoutClose", "たたむ");
  const resolvedHint =
    hint ??
    t(
      "foldoutHint",
      "1面 → 2面 → 3面 と右へ展開。折り目は 1px の共有罫で、幅の変化は すーっ → ぴたっ と止まる。",
    );

  function changePanes(next: number) {
    const normalized = normalizePaneCount(next);
    if (panes === undefined) {
      setInternalPanes(normalized);
    }
    onPanesChange?.(normalized);
  }

  return (
    <div
      className={cn(styles.root, styles.foldRoot, className)}
      data-panes={resolvedPanes}
      {...rest}
    >
      <div className={styles.bar}>
        {label ? <span className={styles.kicker}>{label}</span> : null}
        <fieldset
          aria-label={modeAriaLabel ?? t("foldoutModeAria", "折り面を選択")}
          className={styles.seg}
        >
          {([1, 2, 3] as const).map((count) => (
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-pressed={resolvedPanes === count}
              className={styles.segBtn}
              key={count}
              onClick={() => changePanes(count)}
              type="button"
            >
              {t("foldoutPaneOption", "{count}面", { count })}
            </button>
          ))}
        </fieldset>
        <span className={styles.meta}>
          {t("foldoutMeta", "折り状態 {panes} / 3", { panes: resolvedPanes })}
        </span>
        <div className={styles.foldActions}>
          <button
            data-i484-press="grain"
            data-i484-focus="ring"
            className={styles.actionBtn}
            disabled={resolvedPanes === 3}
            onClick={() => changePanes(resolvedPanes + 1)}
            type="button"
          >
            <CaretRight aria-hidden="true" size={12} weight="bold" />
            {resolvedOpenLabel}
          </button>
          <button
            data-i484-press="grain"
            data-i484-focus="ring"
            className={styles.ghostBtn}
            disabled={resolvedPanes === 1}
            onClick={() => changePanes(resolvedPanes - 1)}
            type="button"
          >
            {resolvedCloseLabel}
          </button>
        </div>
      </div>
      <div className={styles.foldViewport}>
        <div
          className={styles.foldBrochure}
          data-panes={resolvedPanes}
          style={{ "--fold-panes": resolvedPanes } as CSSProperties}
        >
          <div className={styles.foldTrack}>
            <article className={styles.foldPane}>
              <span className={styles.foldPaneTag}>{resolvedPanels[0]}</span>
              <span className={styles.foldCoverNo}>{coverNo ?? t("foldoutCoverNo", "01")}</span>
              <h3 className={styles.foldCoverTitle}>
                {coverTitle ?? t("foldoutCoverTitle", "紙面の骨格")}
              </h3>
              <p className={styles.foldCoverLead}>
                {coverLead ??
                  t(
                    "foldoutCoverLead",
                    "三つ折りの表紙。右へひらくと見開き、さらに奥付まで連続して開く。",
                  )}
              </p>
            </article>
            <article className={styles.foldPane}>
              <span className={styles.foldPaneTag}>{resolvedPanels[1]}</span>
              <h3 className={styles.foldPaneTitle}>
                {spreadTitle ?? t("foldoutSpreadTitle", "本文 2 段")}
              </h3>
              <div aria-hidden="true" className={styles.foldLines}>
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className={styles.foldFigure}>
                <span className={styles.foldFigureLabel}>
                  {spreadFigureLabel ?? t("foldoutFigureLabel", "図版 01")}
                </span>
              </div>
            </article>
            <article className={styles.foldPane}>
              <span className={styles.foldPaneTag}>{resolvedPanels[2]}</span>
              <h3 className={styles.foldPaneTitle}>
                {colophonTitle ?? t("foldoutColophonTitle", "仕様")}
              </h3>
              <dl className={styles.foldSpec}>
                {resolvedColophonRows.map((row) => (
                  <div className={styles.foldSpecRow} key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          </div>
        </div>
      </div>
      {resolvedHint ? (
        <p className={styles.hint} data-i484-hint="">
          {resolvedHint}
        </p>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 4. DrawerStackLayers — 多層引き出しレイヤー (#24)
 * ========================================================================== */

export interface DrawerStackSheet {
  id: string;
  no: string;
  title: string;
  kind?: "cover" | "plan" | "spec";
  body?: string;
  cells?: readonly string[];
  specs?: readonly StructureSpecRow[];
  content?: ReactNode;
}

export interface DrawerStackLayersProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  activeId?: string;
  defaultActiveId?: string;
  foregroundLabel?: string;
  hint?: string;
  label?: string;
  meta?: string;
  onActiveChange?: (id: string) => void;
  pullLabel?: string;
  sheets?: readonly DrawerStackSheet[];
}

function buildDefaultDrawerSheets(t: Translate): readonly DrawerStackSheet[] {
  return [
    {
      id: "cover",
      no: "01",
      title: t("drawerSheetCoverTitle", "表紙"),
      kind: "cover",
      body: t(
        "drawerSheetCoverBody",
        "非アクティブのシートは下端に 32px のタブだけを残して待機し、タブを押すと前面へ引き上がる。",
      ),
    },
    {
      id: "plan",
      no: "02",
      title: t("drawerSheetPlanTitle", "図面"),
      kind: "plan",
      cells: [
        t("drawerPlanCell1", "通り芯 A"),
        t("drawerPlanCell2", "通り芯 B"),
        t("drawerPlanCell3", "スパン 3600"),
        t("drawerPlanCell4", "スパン 2400"),
      ],
    },
    {
      id: "spec",
      no: "03",
      title: t("drawerSheetSpecTitle", "仕様"),
      kind: "spec",
      specs: [
        {
          label: t("drawerSpecCountLabel", "シート数"),
          value: t("drawerSpecCountValue", "3 枚"),
        },
        {
          label: t("drawerSpecTabLabel", "背面タブ"),
          value: t("drawerSpecTabValue", "32px"),
        },
        {
          label: t("drawerSpecRuleLabel", "共有罫"),
          value: t("drawerSpecRuleValue", "1px"),
        },
        {
          label: t("drawerSpecRadiusLabel", "角丸"),
          value: t("drawerSpecRadiusValue", "8px"),
        },
      ],
    },
  ];
}

export function DrawerStackLayers({
  activeId,
  className,
  defaultActiveId,
  foregroundLabel,
  hint,
  label,
  meta,
  onActiveChange,
  pullLabel,
  sheets,
  ...rest
}: DrawerStackLayersProps) {
  const t = useI484T();
  const defaultSheets = useMemo(() => buildDefaultDrawerSheets(t), [t]);
  const resolvedSheets = sheets && sheets.length > 0 ? sheets : defaultSheets;
  const [internalActiveId, setInternalActiveId] = useState<string>(
    () => defaultActiveId ?? resolvedSheets[0]?.id ?? "",
  );
  const resolvedActiveId = activeId ?? internalActiveId;
  const activeSheet =
    resolvedSheets.find((sheet) => sheet.id === resolvedActiveId) ?? resolvedSheets[0];
  const inactiveIds = resolvedSheets
    .filter((sheet) => sheet.id !== activeSheet?.id)
    .map((sheet) => sheet.id);
  const resolvedLabel = label ?? t("drawerStackLabel", "多層引き出し / 3 シート");
  const resolvedMeta =
    meta ??
    t("drawerStackMeta", "前面 {no} / 背面タブ 32px", {
      no: activeSheet?.no ?? "--",
    });
  const resolvedHint =
    hint ??
    t(
      "drawerStackHint",
      "下端のタブを押すと、そのシートが すーっ と前面へ引き上がり、元の前面シートはタブへ戻る。",
    );

  function selectSheet(id: string) {
    if (activeId === undefined) {
      setInternalActiveId(id);
    }
    onActiveChange?.(id);
  }

  return (
    <div className={cn(styles.root, styles.drawerRoot, className)} {...rest}>
      <div className={styles.bar}>
        <span className={styles.kicker}>{resolvedLabel}</span>
        <span className={styles.meta}>{resolvedMeta}</span>
      </div>
      <div className={styles.drawerStack}>
        {resolvedSheets.map((sheet) => {
          const isActive = sheet.id === activeSheet?.id;
          const slot = inactiveIds.indexOf(sheet.id);
          const sheetStyle: CSSProperties = isActive
            ? ({
                "--sheet-top": "0px",
                "--sheet-h": "calc(100% - 64px)",
                zIndex: 3,
              } as CSSProperties)
            : ({
                "--sheet-top": `calc(100% - ${(inactiveIds.length - slot) * 32}px)`,
                "--sheet-h": "32px",
                zIndex: 1,
              } as CSSProperties);

          return (
            <section
              aria-label={t("drawerSheetAria", "{no} {title}", {
                no: sheet.no,
                title: sheet.title,
              })}
              className={cn(styles.drawerSheet, isActive && styles.drawerSheetActive)}
              data-active={isActive}
              key={sheet.id}
              style={sheetStyle}
            >
              {isActive ? (
                <>
                  <div className={styles.drawerHead}>
                    <span className={styles.drawerHeadNo}>{sheet.no}</span>
                    <h3 className={styles.drawerHeadTitle}>{sheet.title}</h3>
                    <span className={styles.drawerHeadState}>
                      {foregroundLabel ?? t("drawerForegroundLabel", "最前面")}
                    </span>
                  </div>
                  <div className={styles.drawerBody}>
                    {sheet.content ??
                      (sheet.kind === "cover" ? (
                        <div className={styles.drawerCover}>
                          <span className={styles.drawerCoverNo}>{sheet.no}</span>
                          <p className={styles.drawerCoverText}>
                            {sheet.body ??
                              t(
                                "drawerSheetCoverBody",
                                "非アクティブのシートは下端に 32px のタブだけを残して待機し、タブを押すと前面へ引き上がる。",
                              )}
                          </p>
                        </div>
                      ) : null)}
                    {sheet.content === undefined && sheet.kind === "plan" ? (
                      <div className={styles.drawerPlan}>
                        {(sheet.cells ?? []).map((cell) => (
                          <span className={styles.drawerPlanCell} key={cell}>
                            {cell}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {sheet.content === undefined && sheet.kind === "spec" ? (
                      <dl className={styles.drawerSpecs}>
                        {(sheet.specs ?? []).map((spec) => (
                          <div className={styles.drawerSpecRow} key={spec.label}>
                            <dt>{spec.label}</dt>
                            <dd>{spec.value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                  </div>
                </>
              ) : (
                <button
                  data-i484-press="grain"
                  data-i484-focus="inset"
                  aria-label={t("drawerPullAria", "{no} {title} を引き出す", {
                    no: sheet.no,
                    title: sheet.title,
                  })}
                  className={styles.drawerTab}
                  onClick={() => selectSheet(sheet.id)}
                  type="button"
                >
                  <span className={styles.drawerTabNo}>{sheet.no}</span>
                  <span className={styles.drawerTabTitle}>{sheet.title}</span>
                  <span className={styles.drawerTabHint}>
                    {pullLabel ?? t("drawerPullLabel", "ひらく")}
                    <CaretUp aria-hidden="true" size={11} weight="bold" />
                  </span>
                </button>
              )}
            </section>
          );
        })}
      </div>
      {resolvedHint ? (
        <p className={styles.hint} data-i484-hint="">
          {resolvedHint}
        </p>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 5. SpotlightCanvas — 俯瞰 ↔ 詳細カメラ構造 (#25)
 * ========================================================================== */

export interface SpotlightQuadrant {
  id: string;
  no: string;
  tag: string;
  title: string;
  lines: readonly string[];
}

export interface SpotlightCanvasProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  activeId?: string | null;
  defaultActiveId?: string | null;
  hint?: string;
  jumpsAriaLabel?: string;
  label?: string;
  meta?: string;
  onActiveChange?: (id: string | null) => void;
  quadrants?: readonly SpotlightQuadrant[];
  resetLabel?: string;
}

function buildDefaultSpotlightQuadrants(t: Translate): readonly SpotlightQuadrant[] {
  return [
    {
      id: "nw",
      no: "01",
      tag: t("spotlightNwTag", "北西"),
      title: t("spotlightNwTitle", "エントランス"),
      lines: [
        "12.4m × 8.0m",
        t("spotlightNwLine2", "柱 4 本"),
        t("spotlightNwLine3", "床 モルタル"),
      ],
    },
    {
      id: "ne",
      no: "02",
      tag: t("spotlightNeTag", "北東"),
      title: t("spotlightNeTitle", "吹き抜け"),
      lines: [
        "9.6m × 8.0m",
        t("spotlightNeLine2", "天井高 6.2m"),
        t("spotlightNeLine3", "トップライト"),
      ],
    },
    {
      id: "sw",
      no: "03",
      tag: t("spotlightSwTag", "南西"),
      title: t("spotlightSwTitle", "書庫"),
      lines: [
        "8.4m × 6.8m",
        t("spotlightSwLine2", "可動棚 12 連"),
        t("spotlightSwLine3", "荷重 650kg/㎡"),
      ],
    },
    {
      id: "se",
      no: "04",
      tag: t("spotlightSeTag", "南東"),
      title: t("spotlightSeTitle", "テラス"),
      lines: [
        "8.4m × 5.2m",
        t("spotlightSeLine2", "軒下 2.4m"),
        t("spotlightSeLine3", "排水勾配 1/100"),
      ],
    },
  ];
}

export function SpotlightCanvas({
  activeId,
  className,
  defaultActiveId,
  hint,
  jumpsAriaLabel,
  label,
  meta,
  onActiveChange,
  quadrants,
  resetLabel,
  ...rest
}: SpotlightCanvasProps) {
  const t = useI484T();
  const defaultQuadrants = useMemo(() => buildDefaultSpotlightQuadrants(t), [t]);
  const resolvedQuadrants = quadrants && quadrants.length > 0 ? quadrants : defaultQuadrants;
  const [internalActiveId, setInternalActiveId] = useState<string | null>(defaultActiveId ?? null);
  const resolvedActiveId = activeId !== undefined ? activeId : internalActiveId;
  const focusIndex = resolvedQuadrants.findIndex((quadrant) => quadrant.id === resolvedActiveId);
  const focusQuadrant = (focusIndex >= 0 ? resolvedQuadrants[focusIndex] : null) ?? null;
  const col = focusIndex < 0 ? 0 : focusIndex % 2;
  const row = focusIndex < 0 ? 0 : Math.floor(focusIndex / 2);
  const canvasTransform = !focusQuadrant
    ? "translate(0%, 0%) scale(0.5)"
    : `translate(${col === 1 ? "-50%" : "0%"}, ${row === 1 ? "-50%" : "0%"}) scale(1)`;
  const resolvedLabel = label ?? t("spotlightLabel", "俯瞰 ↔ 詳細カメラ");
  const resolvedMeta = meta ?? t("spotlightMeta", "パン ＋ ズーム 2.0× / すーっ → ぴたっ");
  const resolvedResetLabel = resetLabel ?? t("spotlightReset", "全体俯瞰へ戻る");

  function selectQuadrant(id: string | null) {
    if (activeId === undefined) {
      setInternalActiveId(id);
    }
    onActiveChange?.(id);
  }

  return (
    <div className={cn(styles.root, styles.spotlightRoot, className)} {...rest}>
      <div className={styles.bar}>
        <span className={styles.kicker}>{resolvedLabel}</span>
        <fieldset
          aria-label={jumpsAriaLabel ?? t("spotlightJumpsAria", "象限へ移動")}
          className={styles.spotlightJumps}
        >
          {resolvedQuadrants.map((quadrant) => (
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-label={t("spotlightJumpAria", "{no} {title} を表示", {
                no: quadrant.no,
                title: quadrant.title,
              })}
              aria-pressed={focusQuadrant?.id === quadrant.id}
              className={styles.miniBtn}
              key={quadrant.id}
              onClick={() => selectQuadrant(quadrant.id)}
              type="button"
            >
              {quadrant.no}
            </button>
          ))}
        </fieldset>
        <button
          data-i484-press="grain"
          data-i484-focus="ring"
          className={styles.actionBtn}
          disabled={focusQuadrant === null}
          onClick={() => selectQuadrant(null)}
          type="button"
        >
          <CornersOut aria-hidden="true" size={12} weight="bold" />
          {resolvedResetLabel}
        </button>
        <span className={styles.meta}>{resolvedMeta}</span>
      </div>
      <div
        className={styles.spotlightViewport}
        data-view={focusQuadrant === null ? "overview" : "focus"}
      >
        <div className={styles.spotlightCanvas} style={{ transform: canvasTransform }}>
          {resolvedQuadrants.map((quadrant, index) => (
            <button
              data-i484-press="row"
              data-i484-focus="inset"
              aria-label={t("spotlightQuadAria", "{no} {title}（{tag}）を拡大", {
                no: quadrant.no,
                title: quadrant.title,
                tag: quadrant.tag,
              })}
              aria-pressed={focusIndex === index}
              className={styles.canvasQuadrant}
              data-q={quadrant.id}
              key={quadrant.id}
              onClick={() => selectQuadrant(quadrant.id)}
              type="button"
            >
              <span className={styles.quadTop}>
                <span className={styles.quadNo}>{quadrant.no}</span>
                <span className={styles.quadTag}>{quadrant.tag}</span>
              </span>
              <span className={styles.quadTitle}>{quadrant.title}</span>
              <span className={styles.quadMeta}>
                {quadrant.lines.map((line) => (
                  <span className={styles.quadMetaLine} key={line}>
                    {line}
                  </span>
                ))}
              </span>
              <span aria-hidden="true" className={styles.quadPlan}>
                <span className={styles.quadPlanMark} />
              </span>
            </button>
          ))}
        </div>
        <span
          aria-hidden="true"
          className={styles.viewfinder}
          data-label={focusQuadrant === null ? "" : `${focusQuadrant.no} / ${focusQuadrant.title}`}
        />
      </div>
      <div className={styles.spotlightFoot}>
        <span aria-live="polite" className={styles.spotlightStatus}>
          {focusQuadrant === null
            ? t("spotlightOverview", "表示: 全体俯瞰（2 × 2 象限）")
            : t("spotlightFocus", "表示: {no} {title}（{tag}）", {
                no: focusQuadrant.no,
                title: focusQuadrant.title,
                tag: focusQuadrant.tag,
              })}
        </span>
        {hint ? <span className={styles.meta}>{hint}</span> : null}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. SplitTocReader — 章連動リーダー構造 (#26)
 * ========================================================================== */

export type SplitTocMode = "rail" | "top";

export interface ReaderChapter {
  id: string;
  no: string;
  title: string;
  sub: string;
  paragraphs: readonly string[];
  specs: readonly StructureSpecRow[];
}

export interface SplitTocReaderProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  activeIndex?: number;
  chapters?: readonly ReaderChapter[];
  defaultActiveIndex?: number;
  defaultMode?: SplitTocMode;
  hint?: string;
  label?: string;
  meta?: string;
  mode?: SplitTocMode;
  onActiveIndexChange?: (index: number) => void;
  onModeChange?: (mode: SplitTocMode) => void;
  onProgressChange?: (progress: number) => void;
}

function buildDefaultReaderChapters(t: Translate): readonly ReaderChapter[] {
  return [
    {
      id: "ch1",
      no: "01",
      title: t("readerCh1Title", "紙面の骨格"),
      sub: t("readerCh1Sub", "グリッドと余白"),
      paragraphs: [
        t(
          "readerCh1P1",
          "紙面は罫線の集合ではなく、余白の約束でできている。12 カラムのグリッドを敷き、見出しと本文の開始位置を揃えると、視線は迷わずに次の段落へ進む。",
        ),
        t(
          "readerCh1P2",
          "行送りは本文サイズの 1.75 倍を基準にし、見出しの直前だけ余白を一段広く取る。区画の差は線を増やさず、余白の量で示すのが硬質な紙面の作法だ。",
        ),
      ],
      specs: [
        {
          label: t("readerCh1Spec1Label", "グリッド"),
          value: t("readerCh1Spec1Value", "12 カラム / 8px"),
        },
        {
          label: t("readerCh1Spec2Label", "余白"),
          value: t("readerCh1Spec2Value", "外側 24px / 段間 16px"),
        },
        {
          label: t("readerCh1Spec3Label", "行送り"),
          value: t("readerCh1Spec3Value", "1.75 倍"),
        },
      ],
    },
    {
      id: "ch2",
      no: "02",
      title: t("readerCh2Title", "空間の階層"),
      sub: t("readerCh2Sub", "レイヤーと奥行き"),
      paragraphs: [
        t(
          "readerCh2P1",
          "画面の奥行きは影のぼかしではなく、1px の共有罫と面の重なりでつくる。前面のシートは背面のタブを隠さず、下端に 32px の見出しだけを残して待機させる。",
        ),
        t(
          "readerCh2P2",
          "カメラを引けば全体の関係が一目で分かり、寄れば寸法と注記が読める。移動は一続きの滑りで行い、止まる位置でぴたりと決める。",
        ),
        t(
          "readerCh2P3",
          "折り畳み、引き出し、分割。どの構造も「いまどこを見ているか」を常に画面上に残すことを優先する。",
        ),
      ],
      specs: [
        {
          label: t("readerCh2Spec1Label", "レイヤー"),
          value: t("readerCh2Spec1Value", "3 層 / タブ 32px"),
        },
        {
          label: t("readerCh2Spec2Label", "カメラ"),
          value: t("readerCh2Spec2Value", "2.0× / 400ms"),
        },
        {
          label: t("readerCh2Spec3Label", "罫線"),
          value: t("readerCh2Spec3Value", "1px 共有"),
        },
      ],
    },
    {
      id: "ch3",
      no: "03",
      title: t("readerCh3Title", "進行と注釈"),
      sub: t("readerCh3Sub", "ゲートと欄外"),
      paragraphs: [
        t(
          "readerCh3P1",
          "段階を追う処理は、上流の結果が下流の可否を決める。前の工程が止まれば、後ろの工程は錠を下ろして待機し、通過した瞬間に順番に解ける。",
        ),
        t(
          "readerCh3P2",
          "注釈は本文の外側に置き、引用番号と 1px のリーダー罫で結ぶ。読者は行を往復せずに、本文と注の対応を同時に確かめられる。",
        ),
      ],
      specs: [
        {
          label: t("readerCh3Spec1Label", "ゲート"),
          value: t("readerCh3Spec1Value", "3 段階 / 1px 連結"),
        },
        {
          label: t("readerCh3Spec2Label", "欄外注"),
          value: t("readerCh3Spec2Value", "引用番号 3 件"),
        },
        {
          label: t("readerCh3Spec3Label", "進捗罫"),
          value: t("readerCh3Spec3Value", "1px プログレス"),
        },
      ],
    },
  ];
}

export function SplitTocReader({
  activeIndex: activeIndexProp,
  chapters,
  className,
  defaultActiveIndex = 0,
  defaultMode = "rail",
  hint,
  label,
  meta,
  mode,
  onActiveIndexChange,
  onModeChange,
  onProgressChange,
  ...rest
}: SplitTocReaderProps) {
  const t = useI484T();
  const defaultChapters = useMemo(() => buildDefaultReaderChapters(t), [t]);
  const resolvedChapters = chapters && chapters.length > 0 ? chapters : defaultChapters;
  const [internalMode, setInternalMode] = useState<SplitTocMode>(defaultMode);
  const [internalActiveIndex, setInternalActiveIndex] = useState(defaultActiveIndex);
  const [progress, setProgress] = useState(0);
  const readerRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Array<HTMLElement | null>>([]);
  const resolvedMode = mode ?? internalMode;
  const maxIndex = Math.max(0, resolvedChapters.length - 1);
  const resolvedActiveIndex = Math.min(
    Math.max(0, activeIndexProp ?? internalActiveIndex),
    maxIndex,
  );
  const resolvedLabel =
    label ?? t("readerLabel", "読本見本 / 全 {count} 章", { count: resolvedChapters.length });
  const resolvedMeta =
    meta ??
    t("readerMeta", "読了 {progress}% / 第 {chapter} 章", {
      progress,
      chapter: resolvedActiveIndex + 1,
    });
  const resolvedHint =
    hint ??
    t(
      "readerHint",
      "目次を押すと該当章へ移動。スクロールに合わせて現在の章と下端 1px の進捗罫が追従し、左レール / 上部バーで目次の構造が入れ替わる。",
    );

  function changeMode(nextMode: SplitTocMode) {
    if (mode === undefined) {
      setInternalMode(nextMode);
    }
    onModeChange?.(nextMode);
  }

  function changeActiveIndex(nextIndex: number) {
    const clamped = Math.min(Math.max(0, nextIndex), maxIndex);
    if (activeIndexProp === undefined) {
      setInternalActiveIndex(clamped);
    }
    onActiveIndexChange?.(clamped);
  }

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    const reader = event.currentTarget;
    const maxScroll = reader.scrollHeight - reader.clientHeight;
    const nextProgress =
      maxScroll > 0
        ? Math.min(100, Math.max(0, Math.round((reader.scrollTop / maxScroll) * 100)))
        : 100;
    setProgress(nextProgress);
    onProgressChange?.(nextProgress);

    let current = 0;
    if (maxScroll > 0 && reader.scrollTop >= maxScroll - 2) {
      current = maxIndex;
    } else {
      sectionRefs.current.forEach((section, index) => {
        if (section && section.offsetTop - 16 <= reader.scrollTop) {
          current = index;
        }
      });
    }
    changeActiveIndex(current);
  }

  function jumpToChapter(index: number) {
    const reader = readerRef.current;
    const section = sectionRefs.current[index];
    if (!reader || !section) {
      return;
    }
    changeActiveIndex(index);
    const top = Math.max(0, section.offsetTop - 10);
    if (typeof reader.scrollTo === "function") {
      reader.scrollTo({
        top,
        behavior: prefersReducedMotion(reader) ? "auto" : "smooth",
      });
    } else {
      reader.scrollTop = top;
    }
  }

  return (
    <div className={cn(styles.root, styles.splitRoot, className)} {...rest}>
      <div className={styles.bar}>
        <div className={styles.splitHeading}>
          <span className={styles.kicker}>{resolvedLabel}</span>
          <span className={styles.meta}>{resolvedMeta}</span>
        </div>
        <fieldset aria-label={t("readerModeAria", "目次の配置")} className={styles.seg}>
          <button
            data-i484-press="grain"
            data-i484-focus="ring"
            aria-pressed={resolvedMode === "rail"}
            className={styles.segBtn}
            onClick={() => changeMode("rail")}
            type="button"
          >
            {t("readerModeRail", "左レール")}
          </button>
          <button
            data-i484-press="grain"
            data-i484-focus="ring"
            aria-pressed={resolvedMode === "top"}
            className={styles.segBtn}
            onClick={() => changeMode("top")}
            type="button"
          >
            {t("readerModeTop", "上部バー")}
          </button>
        </fieldset>
      </div>
      <div className={styles.splitBody} data-mode={resolvedMode}>
        <nav
          aria-label={t("readerTocAria", "目次")}
          className={styles.splitToc}
          data-mode={resolvedMode}
        >
          {resolvedChapters.map((chapter, index) => {
            const isActive = index === resolvedActiveIndex;
            return (
              <button
                data-i484-press="row"
                data-i484-focus="inset"
                aria-current={isActive ? "true" : undefined}
                className={cn(styles.tocItem, isActive && styles.tocItemActive)}
                key={chapter.id}
                onClick={() => jumpToChapter(index)}
                type="button"
              >
                <span className={styles.tocNo}>{chapter.no}</span>
                <span className={styles.tocText}>
                  <span className={styles.tocTitle}>{chapter.title}</span>
                  <span className={styles.tocSub}>{chapter.sub}</span>
                </span>
              </button>
            );
          })}
        </nav>
        <div className={styles.readerFrame} data-i484-surface="grain">
          <section
            aria-label={t("readerBodyAria", "読本の本文")}
            className={styles.readerScroll}
            onScroll={handleScroll}
            ref={readerRef}
          >
            {resolvedChapters.map((chapter, index) => (
              <section
                className={styles.readerChapter}
                data-active={index === resolvedActiveIndex}
                key={chapter.id}
                ref={(node) => {
                  sectionRefs.current[index] = node;
                }}
              >
                <span className={styles.readerChapterNo}>
                  {t("readerChapterNo", "第 {index} 章 / {no}", {
                    index: index + 1,
                    no: chapter.no,
                  })}
                </span>
                <h3 className={styles.readerChapterTitle}>{chapter.title}</h3>
                {chapter.paragraphs.map((paragraph) => (
                  <p className={styles.readerParagraph} key={paragraph}>
                    {paragraph}
                  </p>
                ))}
                <dl className={styles.readerSpecs}>
                  {chapter.specs.map((spec) => (
                    <div className={styles.readerSpecRow} key={spec.label}>
                      <dt>{spec.label}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
            <div className={styles.readerEnd}>{t("readerEnd", "— 見本ここまで —")}</div>
          </section>
          <div className={styles.progressTrack}>
            <span className={styles.progressFill} style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>
      {resolvedHint ? (
        <p className={styles.hint} data-i484-hint="">
          {resolvedHint}
        </p>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 7. SpecimenCatalogSheet — 行間割り込み詳細バンド (#27)
 * ========================================================================== */

export type SpecimenGlyphKind = "heading" | "body" | "note" | "rule" | "space" | "column";

export interface SpecimenCatalogItem {
  id: string;
  no: string;
  name: string;
  role: string;
  summary: string;
  detail: string;
  glyph: SpecimenGlyphKind;
  specs: readonly StructureSpecRow[];
}

export interface SpecimenCatalogSheetProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  closeLabel?: string;
  defaultSelectedId?: string | null;
  hint?: string;
  items?: readonly SpecimenCatalogItem[];
  label?: string;
  meta?: string;
  onSelectedChange?: (id: string | null) => void;
  selectedId?: string | null;
}

function buildDefaultCatalogItems(t: Translate): readonly SpecimenCatalogItem[] {
  return [
    {
      id: "heading",
      no: "01",
      name: t("catalogItem1Name", "見出し"),
      role: t("catalogItem1Role", "章見出し"),
      summary: t("catalogItem1Summary", "32px・行送り 48px"),
      detail: t(
        "catalogItem1Detail",
        "章の冒頭に置く見出し。字間を -1.5% に詰め、直下に 12px の余白を確保して本文と分ける。",
      ),
      glyph: "heading",
      specs: [
        { label: t("catalogSpecSize", "サイズ"), value: "32px" },
        { label: t("catalogSpecLeading", "行送り"), value: "48px" },
        { label: t("catalogSpecTracking", "字間"), value: "-1.5%" },
        { label: t("catalogSpecUsage", "用途"), value: t("catalogItem1Role", "章見出し") },
      ],
    },
    {
      id: "body",
      no: "02",
      name: t("catalogItem2Name", "本文"),
      role: t("catalogItem2Role", "標準組版"),
      summary: t("catalogItem2Summary", "14px・行送り 24px"),
      detail: t(
        "catalogItem2Detail",
        "本文の基準サイズ。1 段 42 字を目安にし、行送りは 1.75 倍。段間は 16px で区切る。",
      ),
      glyph: "body",
      specs: [
        { label: t("catalogSpecSize", "サイズ"), value: "14px" },
        { label: t("catalogSpecLeading", "行送り"), value: "24px" },
        { label: t("catalogSpecColumns", "1 段"), value: "42 字" },
        { label: t("catalogSpecUsage", "用途"), value: t("catalogItem2Name", "本文") },
      ],
    },
    {
      id: "note",
      no: "03",
      name: t("catalogItem3Name", "注釈"),
      role: t("catalogItem3Role", "欄外注"),
      summary: t("catalogItem3Summary", "11px・行送り 16px"),
      detail: t(
        "catalogItem3Detail",
        "欄外注とキャプションに使う小さな文字。本文より一段落とし、1px の罫線で対応箇所を示す。",
      ),
      glyph: "note",
      specs: [
        { label: t("catalogSpecSize", "サイズ"), value: "11px" },
        { label: t("catalogSpecLeading", "行送り"), value: "16px" },
        { label: t("catalogSpecMargin", "欄外"), value: "28px" },
        { label: t("catalogSpecUsage", "用途"), value: t("catalogItem3Name", "注釈") },
      ],
    },
    {
      id: "rule",
      no: "04",
      name: t("catalogItem4Name", "罫線"),
      role: t("catalogItem4Role", "区画の境界"),
      summary: t("catalogItem4Summary", "1px 共有罫・角丸 8px"),
      detail: t(
        "catalogItem4Detail",
        "区画の境界は 1px の共有罫で描く。影や太線を重ねず、面の差だけで階層をつくる。",
      ),
      glyph: "rule",
      specs: [
        { label: t("catalogSpecWidth", "太さ"), value: "1px" },
        { label: t("catalogSpecRadius", "角丸"), value: "8px" },
        { label: t("catalogSpecShadow", "影"), value: "grain-shadow" },
        { label: t("catalogSpecUsage", "用途"), value: t("catalogItem4Role", "区画の境界") },
      ],
    },
    {
      id: "space",
      no: "05",
      name: t("catalogItem5Name", "余白"),
      role: t("catalogItem5Role", "区画間の距離"),
      summary: t("catalogItem5Summary", "4px グリッド・外側 24px"),
      detail: t(
        "catalogItem5Detail",
        "余白は 4px の倍数で管理し、12px 未満は区画として認識させない。外側は 24px を基準にする。",
      ),
      glyph: "space",
      specs: [
        { label: t("catalogSpecBase", "基準"), value: "4px" },
        { label: t("catalogSpecMin", "最小区画"), value: "12px" },
        { label: t("catalogSpecOuter", "外側"), value: "24px" },
        { label: t("catalogSpecUsage", "用途"), value: t("catalogItem5Role", "区画間の距離") },
      ],
    },
    {
      id: "column",
      no: "06",
      name: t("catalogItem6Name", "柱"),
      role: t("catalogItem6Role", "天と地の見出し"),
      summary: t("catalogItem6Summary", "天ノンブル・柱見出し"),
      detail: t(
        "catalogItem6Detail",
        "ページの上端と下端に柱を置き、現在の章と見本番号を示す。1 行に収め、1px の罫線で本文と結ぶ。",
      ),
      glyph: "column",
      specs: [
        { label: t("catalogSpecPosition", "位置"), value: "天 / 地" },
        { label: t("catalogSpecFont", "書体"), value: "mono" },
        { label: t("catalogSpecLines", "行数"), value: "1 行" },
        { label: t("catalogSpecUsage", "用途"), value: t("catalogItem6Role", "天と地の見出し") },
      ],
    },
  ];
}

function SpecimenGlyph({ kind }: { kind: SpecimenGlyphKind }) {
  switch (kind) {
    case "heading":
      return (
        <span aria-hidden="true" className={styles.glyphHeading}>
          あ
        </span>
      );
    case "body":
      return (
        <span aria-hidden="true" className={styles.glyphLines}>
          <span />
          <span />
          <span />
        </span>
      );
    case "note":
      return (
        <span aria-hidden="true" className={styles.glyphNote}>
          注
        </span>
      );
    case "rule":
      return <span aria-hidden="true" className={styles.glyphRule} />;
    case "space":
      return <span aria-hidden="true" className={styles.glyphSpace} />;
    case "column":
      return (
        <span aria-hidden="true" className={styles.glyphColumn}>
          01
        </span>
      );
  }
}

export function SpecimenCatalogSheet({
  className,
  closeLabel,
  defaultSelectedId = null,
  hint,
  items,
  label,
  meta,
  onSelectedChange,
  selectedId,
  ...rest
}: SpecimenCatalogSheetProps) {
  const t = useI484T();
  const defaultItems = useMemo(() => buildDefaultCatalogItems(t), [t]);
  const resolvedItems = items && items.length > 0 ? items : defaultItems;
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(defaultSelectedId);
  const resolvedSelectedId = selectedId !== undefined ? selectedId : internalSelectedId;
  const activeItem =
    resolvedSelectedId === null
      ? null
      : (resolvedItems.find((item) => item.id === resolvedSelectedId) ?? null);
  const resolvedLabel = label ?? t("catalogLabel", "標本カタログ / 3 列 × 2 行");
  const resolvedMeta = meta ?? t("catalogMeta", "詳細は 2 行のあいだへ割り込む");
  const resolvedHint =
    hint ??
    t(
      "catalogHint",
      "カードを押すと 2 行のあいだに 1px 罫の詳細バンドが割り込み、行 2 が下へ押し出される。モーダルは使わない。",
    );

  function selectItem(nextId: string | null) {
    if (selectedId === undefined) {
      setInternalSelectedId(nextId);
    }
    onSelectedChange?.(nextId);
  }

  function renderCard(item: SpecimenCatalogItem) {
    const isSelected = item.id === activeItem?.id;
    return (
      <button
        data-i484-press="grain"
        data-i484-focus="ring"
        aria-expanded={isSelected}
        className={cn(styles.catalogCard, isSelected && styles.catalogCardSelected)}
        key={item.id}
        onClick={() => selectItem(isSelected ? null : item.id)}
        type="button"
      >
        <span className={styles.catalogCardTop}>
          <span className={styles.catalogCardNo}>
            {t("catalogCardNo", "標本 {no}", { no: item.no })}
          </span>
          <span className={styles.catalogCardRole}>{item.role}</span>
        </span>
        <span className={styles.catalogCardName}>{item.name}</span>
        <span className={styles.catalogCardSummary}>{item.summary}</span>
        <span className={styles.catalogGlyphSlot}>
          <SpecimenGlyph kind={item.glyph} />
        </span>
      </button>
    );
  }

  return (
    <div className={cn(styles.root, styles.catalogRoot, className)} {...rest}>
      <div className={styles.bar}>
        <span className={styles.kicker}>{resolvedLabel}</span>
        <span className={styles.meta}>{resolvedMeta}</span>
      </div>
      <div className={styles.catalogGrid}>
        {resolvedItems.slice(0, 3).map(renderCard)}
        <div
          aria-hidden={activeItem === null}
          className={styles.catalogDetailSlot}
          data-open={activeItem !== null}
        >
          <div className={styles.catalogDetailClip}>
            {activeItem !== null && (
              <section
                aria-label={t("catalogDetailAria", "標本 {no} {name} の詳細", {
                  no: activeItem.no,
                  name: activeItem.name,
                })}
                className={styles.catalogDetailBand}
              >
                <div className={styles.catalogDetailMain}>
                  <span className={styles.catalogDetailKicker}>
                    {t("catalogDetailKicker", "標本 {no} / {role}", {
                      no: activeItem.no,
                      role: activeItem.role,
                    })}
                  </span>
                  <h3 className={styles.catalogDetailTitle}>{activeItem.name}</h3>
                  <p className={styles.catalogDetailText}>{activeItem.detail}</p>
                </div>
                <dl className={styles.catalogSpecs}>
                  {activeItem.specs.map((spec) => (
                    <div className={styles.catalogSpecRow} key={spec.label}>
                      <dt>{spec.label}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  data-i484-press="grain"
                  data-i484-focus="ring"
                  aria-label={closeLabel ?? t("catalogCloseAria", "詳細バンドを閉じる")}
                  className={styles.catalogClose}
                  onClick={() => selectItem(null)}
                  type="button"
                >
                  <X aria-hidden="true" size={13} weight="bold" />
                </button>
              </section>
            )}
          </div>
        </div>
        {resolvedItems.slice(3).map(renderCard)}
      </div>
      {resolvedHint ? (
        <p className={styles.hint} data-i484-hint="">
          {resolvedHint}
        </p>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 8. StepFlowPipeline — 段階ゲート・パイプライン (#29)
 * ========================================================================== */

export type StepFlowStatus = "pass" | "fail";

export interface StepFlowStage {
  id: string;
  no: string;
  title: string;
  sub: string;
  checks: readonly string[];
}

export interface StepFlowPipelineProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  defaultStatuses?: readonly StepFlowStatus[];
  hint?: string;
  label?: string;
  onStageStatusChange?: (index: number, status: StepFlowStatus) => void;
  onStatusesChange?: (statuses: StepFlowStatus[]) => void;
  stages?: readonly StepFlowStage[];
  statuses?: readonly StepFlowStatus[];
}

function buildDefaultPipelineStages(t: Translate): readonly StepFlowStage[] {
  return [
    {
      id: "input",
      no: "01",
      title: t("pipelineS1Title", "入力"),
      sub: t("pipelineS1Sub", "原稿と素材を受け取る"),
      checks: [
        t("pipelineS1Check1", "ソース 24 件"),
        t("pipelineS1Check2", "スキーマ v3"),
        t("pipelineS1Check3", "文字コード UTF-8"),
      ],
    },
    {
      id: "verify",
      no: "02",
      title: t("pipelineS2Title", "検証"),
      sub: t("pipelineS2Sub", "寸法とトークンを照合"),
      checks: [
        t("pipelineS2Check1", "型チェック"),
        t("pipelineS2Check2", "トークン監査"),
        t("pipelineS2Check3", "参照整合"),
      ],
    },
    {
      id: "output",
      no: "03",
      title: t("pipelineS3Title", "出力"),
      sub: t("pipelineS3Sub", "紙面とプレビューを書き出す"),
      checks: [
        t("pipelineS3Check1", "バンドル"),
        t("pipelineS3Check2", "プレビュー"),
        t("pipelineS3Check3", "書き出し"),
      ],
    },
  ];
}

function normalizeStatuses(
  stages: readonly StepFlowStage[],
  input: readonly StepFlowStatus[] | undefined,
): StepFlowStatus[] {
  return Array.from({ length: Math.min(stages.length, 3) }, (_, index) => {
    const value = input?.[index];
    return value === "fail" ? "fail" : "pass";
  });
}

export function StepFlowPipeline({
  className,
  defaultStatuses,
  hint,
  label,
  onStageStatusChange,
  onStatusesChange,
  stages,
  statuses,
  ...rest
}: StepFlowPipelineProps) {
  const t = useI484T();
  const defaultStages = useMemo(() => buildDefaultPipelineStages(t), [t]);
  const resolvedStages = (stages && stages.length > 0 ? stages : defaultStages).slice(0, 3);
  const [internalStatuses, setInternalStatuses] = useState<StepFlowStatus[]>(() =>
    normalizeStatuses(resolvedStages, defaultStatuses),
  );
  const resolvedStatuses = normalizeStatuses(resolvedStages, statuses ?? internalStatuses);
  const locked = resolvedStages.map((_, index) =>
    resolvedStatuses.slice(0, index).some((status) => status !== "pass"),
  );
  const firstFailIndex = resolvedStages.findIndex(
    (_, index) => !locked[index] && resolvedStatuses[index] === "fail",
  );
  const stopStage = firstFailIndex >= 0 ? (resolvedStages[firstFailIndex] ?? null) : null;
  const lockedCount = locked.filter(Boolean).length;
  const resolvedLabel = label ?? t("pipelineLabel", "段階ゲート / 3 工程");
  const resolvedHint =
    hint ??
    t(
      "pipelineHint",
      "上流を「不合格」にすると下流のペインが順にロックされ、合格へ戻すと上から順に ころっ と解ける。",
    );

  function setStageStatus(index: number, nextStatus: StepFlowStatus) {
    if (locked[index] || resolvedStatuses[index] === nextStatus) {
      return;
    }
    const next = resolvedStatuses.map((status, position) =>
      position === index ? nextStatus : status,
    );
    if (statuses === undefined) {
      setInternalStatuses(next);
    }
    onStageStatusChange?.(index, nextStatus);
    onStatusesChange?.(next);
  }

  return (
    <div className={cn(styles.root, styles.pipeRoot, className)} {...rest}>
      <div className={styles.bar}>
        <span className={styles.kicker}>{resolvedLabel}</span>
        <span
          aria-live="polite"
          className={styles.pipeSummary}
          data-state={stopStage === null ? "ok" : "stop"}
        >
          {stopStage === null ? (
            <Check aria-hidden="true" size={12} weight="bold" />
          ) : (
            <Lock aria-hidden="true" size={12} weight="bold" />
          )}
          {stopStage === null
            ? t("pipelineSummaryOk", "全 {count} 工程が合格", {
                count: resolvedStages.length,
              })
            : t("pipelineSummaryStop", "{no} {title} で停止中", {
                no: stopStage.no,
                title: stopStage.title,
              })}
          <span className={styles.pipeSummaryMeta}>
            {lockedCount > 0
              ? t("pipelineSummaryLocked", "下流 {count} 工程ロック", {
                  count: lockedCount,
                })
              : t("pipelineSummaryPass", "下流へ通過")}
          </span>
        </span>
      </div>
      <div className={styles.pipeTrack}>
        {resolvedStages.map((stage, index) => {
          const isLocked = locked[index] ?? false;
          const state = isLocked ? "locked" : resolvedStatuses[index];
          return (
            <Fragment key={stage.id}>
              {index > 0 && (
                <div
                  aria-hidden="true"
                  className={styles.pipeGate}
                  data-open={!isLocked}
                  style={{ "--cascade-step": index } as CSSProperties}
                >
                  <span aria-hidden="true" className={styles.pipeGateLine} />
                  <span aria-hidden="true" className={styles.pipeGateNode} data-open={!isLocked}>
                    {isLocked ? (
                      <Lock size={11} weight="bold" />
                    ) : (
                      <ArrowRight size={11} weight="bold" />
                    )}
                  </span>
                  <span aria-hidden="true" className={styles.pipeGateLine} />
                </div>
              )}
              <section
                aria-label={
                  isLocked
                    ? t("pipelineStageLockedAria", "工程 {no} {title}（ロック中）", {
                        no: stage.no,
                        title: stage.title,
                      })
                    : t("pipelineStageAria", "工程 {no} {title}", {
                        no: stage.no,
                        title: stage.title,
                      })
                }
                className={styles.pipePane}
                data-state={state}
                style={{ "--cascade-step": index } as CSSProperties}
              >
                <div className={styles.pipePaneHead}>
                  <span className={styles.pipePaneNo}>{stage.no}</span>
                  <h3 className={styles.pipePaneTitle}>{stage.title}</h3>
                  <span className={styles.pipeBadge} data-state={state}>
                    {state === "pass"
                      ? t("pipelineStatePass", "合格")
                      : state === "fail"
                        ? t("pipelineStateFail", "不合格")
                        : t("pipelineStateLocked", "停止")}
                  </span>
                </div>
                <p className={styles.pipePaneSub}>{stage.sub}</p>
                <ul className={styles.pipeChecks}>
                  {stage.checks.map((check) => (
                    <li className={styles.pipeCheck} key={check}>
                      <span aria-hidden="true" className={styles.pipeCheckMark} />
                      {check}
                    </li>
                  ))}
                </ul>
                {isLocked ? (
                  <div className={styles.pipeLocked}>
                    <Lock aria-hidden="true" size={11} weight="bold" />
                    <span>{t("pipelineLocked", "上流の合格待ち")}</span>
                  </div>
                ) : (
                  <fieldset
                    aria-label={t("pipelineToggleAria", "{title} の合否", {
                      title: stage.title,
                    })}
                    className={styles.pipeToggles}
                  >
                    <button
                      data-i484-press="grain"
                      data-i484-focus="ring"
                      aria-pressed={resolvedStatuses[index] === "pass"}
                      className={cn(styles.pipeToggle, styles.pipeTogglePass)}
                      onClick={() => setStageStatus(index, "pass")}
                      type="button"
                    >
                      <Check aria-hidden="true" size={11} weight="bold" />
                      {t("pipelinePass", "合格")}
                    </button>
                    <button
                      data-i484-press="grain"
                      data-i484-focus="ring"
                      aria-pressed={resolvedStatuses[index] === "fail"}
                      className={cn(styles.pipeToggle, styles.pipeToggleFail)}
                      onClick={() => setStageStatus(index, "fail")}
                      type="button"
                    >
                      <X aria-hidden="true" size={11} weight="bold" />
                      {t("pipelineFail", "不合格")}
                    </button>
                  </fieldset>
                )}
              </section>
            </Fragment>
          );
        })}
      </div>
      {resolvedHint ? (
        <p className={styles.hint} data-i484-hint="">
          {resolvedHint}
        </p>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 9. PinnedSummaryHeader — スクロール縮約ヘッダー構造 (#30)
 * ========================================================================== */

export interface PinnedSummarySection {
  id: string;
  no: string;
  title: string;
  paragraphs: readonly string[];
  table?: readonly StructureSpecRow[];
}

export interface PinnedSummaryHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  backToTopLabel?: string;
  collapseThreshold?: number;
  collapsed?: boolean;
  compactNo?: string;
  compactSpec?: string;
  compactTitle?: string;
  defaultCollapsed?: boolean;
  expandThreshold?: number;
  heading?: string;
  hint?: string;
  kicker?: string;
  label?: string;
  lead?: string;
  onCollapsedChange?: (collapsed: boolean) => void;
  scrollDownLabel?: string;
  sections?: readonly PinnedSummarySection[];
  specs?: readonly StructureSpecRow[];
  viewportHeight?: number | string;
}

function buildDefaultPinnedSpecs(t: Translate): readonly StructureSpecRow[] {
  return [
    {
      label: t("pinnedSpec1Label", "判型"),
      value: t("pinnedSpec1Value", "A4 変形 / 210 × 280mm"),
    },
    {
      label: t("pinnedSpec2Label", "段組"),
      value: t("pinnedSpec2Value", "3 段 / 段間 16px"),
    },
    {
      label: t("pinnedSpec3Label", "行送り"),
      value: t("pinnedSpec3Value", "1.75 倍 / 24px"),
    },
  ];
}

function buildDefaultPinnedSections(t: Translate): readonly PinnedSummarySection[] {
  return [
    {
      id: "s1",
      no: t("pinnedS1No", "01 / 本文の組み方"),
      title: t("pinnedS1Title", "見出しから本文へ、余白で階層を渡す"),
      paragraphs: [
        t(
          "pinnedS1P1",
          "紙面の骨格は、見出しと本文の開始位置を揃えることから始まる。12 カラムのグリッドを敷き、章見出しの直下に 12px、段落間には 8px の余白を置くと、視線は行の境界で迷わずに次の段落へ進む。",
        ),
        t(
          "pinnedS1P2",
          "行送りは本文サイズの 1.75 倍を基準にする。行間を詰めすぎると文字の塊が濃くなり、広げすぎると段落のまとまりが切れる。1 段あたり 42 字を目安にすると、行末の折り返しも安定する。",
        ),
      ],
    },
    {
      id: "s2",
      no: t("pinnedS2No", "02 / 余白の配分"),
      title: t("pinnedS2Title", "4px グリッドで数える"),
      paragraphs: [
        t(
          "pinnedS2P1",
          "余白は 4px の倍数で管理する。12px 未満の差は区画として認識されにくいため、見出しと本文のあいだには必ず一段広い余白を確保し、罫線を増やさずに階層を示す。",
        ),
      ],
      table: [
        { label: t("pinnedTableOuter", "外側余白"), value: "24px" },
        { label: t("pinnedTableGutter", "段間"), value: "16px" },
        { label: t("pinnedTableHeading", "見出し直下"), value: "12px" },
        { label: t("pinnedTableParagraph", "段落間"), value: "8px" },
      ],
    },
    {
      id: "s3",
      no: t("pinnedS3No", "03 / 罫線と影"),
      title: t("pinnedS3Title", "1px の共有罫で区切る"),
      paragraphs: [
        t(
          "pinnedS3P1",
          "区画の境界は 1px の共有罫で描き、面の差だけで階層をつくる。影はぼかさず、下方向へ 1px だけ落ちる硬い影に統一する。角丸は 8px、操作部は 6px、小さな区画は 4px の三段階に絞る。",
        ),
      ],
    },
    {
      id: "s4",
      no: t("pinnedS4No", "04 / 奥付"),
      title: t("pinnedS4Title", "仕様見本 04"),
      paragraphs: [
        t(
          "pinnedS4P1",
          "紙面の骨格 / 判型 A4 変形 / 3 段組 / 行送り 1.75 倍 / 罫線 1px 共有 / 見本番号 04。ここまでスクロールすると、上部のヘッダーは 44px の 1 行ストリップに縮約されて固定される。",
        ),
      ],
    },
  ];
}

export function PinnedSummaryHeader({
  backToTopLabel,
  className,
  collapseThreshold = PINNED_SUMMARY_COLLAPSE_THRESHOLD,
  collapsed,
  compactNo,
  compactSpec,
  compactTitle,
  defaultCollapsed = false,
  expandThreshold = PINNED_SUMMARY_EXPAND_THRESHOLD,
  heading,
  hint,
  kicker,
  label,
  lead,
  onCollapsedChange,
  scrollDownLabel,
  sections,
  specs,
  viewportHeight,
  ...rest
}: PinnedSummaryHeaderProps) {
  const t = useI484T();
  const defaultSpecs = useMemo(() => buildDefaultPinnedSpecs(t), [t]);
  const defaultSections = useMemo(() => buildDefaultPinnedSections(t), [t]);
  const resolvedSpecs = specs && specs.length > 0 ? specs : defaultSpecs;
  const resolvedSections = sections && sections.length > 0 ? sections : defaultSections;
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const resolvedCollapsed = collapsed ?? internalCollapsed;
  const collapsedRef = useRef(resolvedCollapsed);
  useEffect(() => {
    collapsedRef.current = resolvedCollapsed;
  }, [resolvedCollapsed]);
  const viewportRef = useRef<HTMLElement | null>(null);
  const collapseAt = Math.max(0, collapseThreshold);
  const expandAt = Math.min(Math.max(0, expandThreshold), collapseAt - 1);
  const resolvedLabel = label ?? t("pinnedLabel", "縮約ヘッダー / 仕様見本 04");
  const resolvedHeading = heading ?? t("pinnedHeading", "紙面の骨格");
  const resolvedKicker = kicker ?? t("pinnedKicker", "仕様見本 / SPECIMEN 04");
  const resolvedLead =
    lead ?? t("pinnedLead", "寸法を 2 列にまとめ、スクロールで 1 行の仕様ストリップへ縮約する。");
  const resolvedCompactNo = compactNo ?? t("pinnedCompactNo", "04");
  const resolvedCompactTitle = compactTitle ?? t("pinnedCompactTitle", "紙面の骨格");
  const resolvedCompactSpec =
    compactSpec ?? t("pinnedCompactSpec", "A4 変形 / 3 段組 / 行送り 1.75");
  const resolvedHint =
    hint ??
    t(
      "pinnedHint",
      "下へスクロールすると 148px の 2 列ヘッダーが 44px の 1 行仕様ストリップへ すーっ → ぴたっと縮約される。「下へ」「先頭へ」で状態を確認できる。",
    );
  const resolvedScrollDownLabel = scrollDownLabel ?? t("pinnedScrollDown", "下へ");
  const resolvedBackToTopLabel = backToTopLabel ?? t("pinnedBackToTop", "先頭へ");

  function setCollapsed(next: boolean) {
    if (next === collapsedRef.current) {
      return;
    }
    collapsedRef.current = next;
    if (collapsed === undefined) {
      setInternalCollapsed(next);
    }
    onCollapsedChange?.(next);
  }

  function handleScroll(event: UIEvent<HTMLElement>) {
    const top = event.currentTarget.scrollTop;
    const current = collapsedRef.current;
    // Hysteresis keeps the header from oscillating in the 33–95px band.
    if (current) {
      if (top <= expandAt) {
        setCollapsed(false);
      }
      return;
    }
    if (top >= collapseAt) {
      setCollapsed(true);
    }
  }

  function scrollDown() {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const behavior = prefersReducedMotion(viewport) ? "auto" : "smooth";
    if (typeof viewport.scrollBy === "function") {
      viewport.scrollBy({ top: 150, behavior });
    } else {
      viewport.scrollTop += 150;
    }
  }

  function backToTop() {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const behavior = prefersReducedMotion(viewport) ? "auto" : "smooth";
    if (typeof viewport.scrollTo === "function") {
      viewport.scrollTo({ top: 0, behavior });
    } else {
      viewport.scrollTop = 0;
    }
  }

  return (
    <div
      className={cn(styles.root, styles.pinnedRoot, className)}
      data-collapsed={resolvedCollapsed}
      {...rest}
    >
      <div className={styles.bar}>
        <span className={styles.kicker}>{resolvedLabel}</span>
        <span className={styles.meta} data-collapsed={resolvedCollapsed}>
          {resolvedCollapsed
            ? t("pinnedMetaCollapsed", "縮約 44px / 1 行")
            : t("pinnedMetaExpanded", "展開 148px / 2 列")}
        </span>
        <button
          data-i484-press="grain"
          data-i484-focus="ring"
          className={styles.ghostBtn}
          onClick={scrollDown}
          type="button"
        >
          <ArrowDown aria-hidden="true" size={12} weight="bold" />
          {resolvedScrollDownLabel}
        </button>
        <button
          data-i484-press="grain"
          data-i484-focus="ring"
          className={styles.ghostBtn}
          onClick={backToTop}
          type="button"
        >
          <ArrowUp aria-hidden="true" size={12} weight="bold" />
          {resolvedBackToTopLabel}
        </button>
      </div>

      <section
        aria-label={t("pinnedViewportAria", "スクロール見本ビューア")}
        className={styles.pinnedViewport}
        data-pinned-viewport=""
        onScroll={handleScroll}
        ref={viewportRef}
        style={viewportHeight === undefined ? undefined : { height: viewportHeight }}
      >
        {/*
         * Zero-jank structure: the in-flow slot is always 148px and never
         * animates height. The compact 44px strip is pinned over the top with
         * transform/opacity only, so scrollHeight and scrollTop never shift.
         */}
        <div className={styles.pinnedCompactPin}>
          <div
            aria-hidden={!resolvedCollapsed}
            className={styles.pinnedCompact}
            data-collapsed={resolvedCollapsed}
            data-pinned-compact=""
          >
            <span className={styles.pinnedCompactNo}>{resolvedCompactNo}</span>
            <span className={styles.pinnedCompactTitle}>{resolvedCompactTitle}</span>
            <span className={styles.pinnedCompactSpec}>{resolvedCompactSpec}</span>
            <span className={styles.pinnedCompactState}>
              {resolvedCollapsed
                ? t("pinnedCompactStateCollapsed", "固定中")
                : t("pinnedCompactStateExpanded", "展開中")}
            </span>
          </div>
        </div>
        <div className={styles.pinnedHeaderSlot} data-pinned-slot="">
          <div
            aria-hidden={resolvedCollapsed}
            className={styles.pinnedTall}
            data-collapsed={resolvedCollapsed}
          >
            <div className={styles.pinnedTallMain}>
              <span className={styles.pinnedKicker}>{resolvedKicker}</span>
              <h3 className={styles.pinnedTitle}>{resolvedHeading}</h3>
              <p className={styles.pinnedLead}>{resolvedLead}</p>
            </div>
            <dl className={styles.pinnedSpecs}>
              {resolvedSpecs.map((spec) => (
                <div className={styles.pinnedSpecRow} key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className={styles.pinnedContent}>
          {resolvedSections.map((section) => (
            <section className={styles.pinnedSection} key={section.id}>
              <span className={styles.pinnedSectionNo}>{section.no}</span>
              <h4 className={styles.pinnedSectionTitle}>{section.title}</h4>
              {section.paragraphs.map((paragraph) => (
                <p className={styles.pinnedParagraph} key={paragraph}>
                  {paragraph}
                </p>
              ))}
              {section.table && section.table.length > 0 ? (
                <dl className={styles.pinnedTable}>
                  {section.table.map((row) => (
                    <div className={styles.pinnedTableRow} key={row.label}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </section>
          ))}
        </div>
      </section>
      {resolvedHint ? (
        <p className={styles.hint} data-i484-hint="">
          {resolvedHint}
        </p>
      ) : null}
    </div>
  );
}
