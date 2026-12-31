import {
  ArrowClockwise,
  ArrowRight,
  ArrowsDownUp,
  ArrowsLeftRight,
  CaretDown,
  CaretRight,
  Columns,
  Funnel,
  Kanban,
  PushPin,
  SidebarSimple,
  Table,
  TreeStructure,
  X,
} from "@phosphor-icons/react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Fragment, useMemo, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./structure-data.module.css";

type Translate = ReturnType<typeof useI484T>;

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(Math.max(value, min), max);
}

/* ============================================================================
 * 1. BranchTreeCanvas — 直角分岐ツリー構造 (#12)
 * ========================================================================== */

export interface BranchTreeNode {
  id: string;
  label: string;
  code: string;
  children?: readonly BranchTreeNode[];
}

export interface BranchTreeCanvasProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  activeId?: string;
  collapsedIds?: readonly string[];
  defaultActiveId?: string;
  defaultCollapsedIds?: readonly string[];
  label?: string;
  onActiveChange?: (id: string) => void;
  onCollapsedChange?: (ids: string[]) => void;
  tree?: BranchTreeNode;
}

function buildDefaultBranchTree(t: Translate): BranchTreeNode {
  return {
    id: "root",
    label: t("branchRoot", "全体構造"),
    code: "L0",
    children: [
      {
        id: "frame",
        label: t("branchFrame", "骨組"),
        code: "L1-A",
        children: [
          {
            id: "beam",
            label: t("branchBeam", "梁・桁"),
            code: "L2-A1",
            children: [
              { id: "beam-wood", label: t("branchBeamWood", "木梁"), code: "L3-A1a" },
              { id: "beam-steel", label: t("branchBeamSteel", "鋼梁"), code: "L3-A1b" },
            ],
          },
          {
            id: "column",
            label: t("branchColumn", "柱"),
            code: "L2-A2",
            children: [
              { id: "col-timber", label: t("branchGlulam", "集成材柱"), code: "L3-A2a" },
              { id: "col-steel", label: t("branchSteelTube", "角型鋼管柱"), code: "L3-A2b" },
            ],
          },
        ],
      },
      {
        id: "finish",
        label: t("branchFinish", "仕上"),
        code: "L1-B",
        children: [
          {
            id: "floor",
            label: t("branchFloorFinish", "床仕上"),
            code: "L2-B1",
            children: [
              { id: "oak", label: t("branchOak", "オーク材"), code: "L3-B1a" },
              { id: "mosaic", label: t("branchMosaic", "モザイクタイル"), code: "L3-B1b" },
            ],
          },
          {
            id: "wall",
            label: t("branchWallFinish", "壁仕上"),
            code: "L2-B2",
            children: [
              { id: "plaster", label: t("branchPlaster", "漆喰"), code: "L3-B2a" },
              { id: "panel", label: t("branchWoodWool", "木毛セメント板"), code: "L3-B2b" },
            ],
          },
        ],
      },
      {
        id: "service",
        label: t("branchService", "設備"),
        code: "L1-C",
        children: [
          { id: "hvac", label: t("branchHvac", "空調"), code: "L2-C1" },
          {
            id: "lighting",
            label: t("branchLighting", "照明"),
            code: "L2-C2",
            children: [
              { id: "track", label: t("branchTrack", "トラックライト"), code: "L3-C2a" },
              { id: "pendant", label: t("branchPendant", "ペンダント"), code: "L3-C2b" },
            ],
          },
        ],
      },
    ],
  };
}

const DEFAULT_COLLAPSED_IDS: readonly string[] = ["column", "floor", "wall", "service"];

function findTreePath(node: BranchTreeNode, targetId: string): readonly BranchTreeNode[] | null {
  if (node.id === targetId) {
    return [node];
  }
  for (const child of node.children ?? []) {
    const path = findTreePath(child, targetId);
    if (path) {
      return [node, ...path];
    }
  }
  return null;
}

export function BranchTreeCanvas({
  activeId,
  className,
  collapsedIds,
  defaultActiveId = "beam-wood",
  defaultCollapsedIds = DEFAULT_COLLAPSED_IDS,
  label,
  onActiveChange,
  onCollapsedChange,
  tree,
  ...rest
}: BranchTreeCanvasProps) {
  const t = useI484T();
  const defaultTree = useMemo(() => buildDefaultBranchTree(t), [t]);
  const resolvedTree = tree ?? defaultTree;
  const [internalActiveId, setInternalActiveId] = useState(defaultActiveId);
  const [internalCollapsed, setInternalCollapsed] =
    useState<readonly string[]>(defaultCollapsedIds);
  const resolvedActiveId = activeId ?? internalActiveId;
  const collapsed = new Set(collapsedIds ?? internalCollapsed);
  const activePath = findTreePath(resolvedTree, resolvedActiveId) ?? [resolvedTree];
  const activePathIds = new Set(activePath.map((node) => node.id));
  const resolvedLabel = label ?? t("branchLabel", "直角分岐ツリー構造");

  function selectActive(id: string) {
    if (activeId === undefined) {
      setInternalActiveId(id);
    }
    onActiveChange?.(id);
  }

  function handleNodeClick(node: BranchTreeNode) {
    selectActive(node.id);
    if (!node.children?.length) {
      return;
    }
    const next = new Set(collapsed);
    if (next.has(node.id)) {
      next.delete(node.id);
    } else {
      next.add(node.id);
    }
    if (collapsedIds === undefined) {
      setInternalCollapsed(Array.from(next));
    }
    onCollapsedChange?.(Array.from(next));
  }

  function renderTree(node: BranchTreeNode): ReactNode {
    const children = node.children ?? [];
    const hasChildren = children.length > 0;
    const isCollapsed = collapsed.has(node.id);
    const isActive = node.id === resolvedActiveId;
    const onPath = activePathIds.has(node.id) && !isActive;

    return (
      <li className={styles.treeItem} key={node.id}>
        <button
          data-i484-press="row"
          data-i484-focus="inset"
          aria-current={isActive ? "true" : undefined}
          aria-expanded={hasChildren ? !isCollapsed : undefined}
          className={cn(
            styles.treeNode,
            onPath && styles.treeNodePath,
            isActive && styles.treeNodeActive,
          )}
          onClick={() => handleNodeClick(node)}
          type="button"
        >
          <span aria-hidden="true" className={styles.treeTwist}>
            {hasChildren ? (
              isCollapsed ? (
                <CaretRight size={12} weight="bold" />
              ) : (
                <CaretDown size={12} weight="bold" />
              )
            ) : (
              <span className={styles.treeLeafMark} />
            )}
          </span>
          <span className={styles.treeNodeCode}>{node.code}</span>
          <span className={styles.treeNodeLabel}>{node.label}</span>
          {hasChildren ? <span className={styles.treeChildCount}>{children.length}</span> : null}
        </button>
        {hasChildren ? (
          <div className={cn(styles.treeBranch, isCollapsed && styles.treeBranchClosed)}>
            <div className={styles.treeBranchInner}>
              <ul className={styles.treeList}>{children.map((child) => renderTree(child))}</ul>
            </div>
          </div>
        ) : null}
      </li>
    );
  }

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.topBar}>
        <div className={styles.topLead}>
          <TreeStructure aria-hidden="true" className={styles.topIcon} size={16} weight="bold" />
          <span className={styles.topTitle}>{resolvedLabel}</span>
        </div>
        <span className={styles.topMeta}>
          {t("branchMeta", "深さ L{depth} ・ 節点をクリック", {
            depth: activePath.length - 1,
          })}
        </span>
      </div>

      <nav aria-label={t("branchCrumbsAria", "現在の経路")} className={styles.treeCrumbs}>
        <span className={styles.crumbLabel}>{t("branchPath", "経路")}</span>
        {activePath.map((node, index) => (
          <Fragment key={node.id}>
            {index > 0 ? (
              <CaretRight aria-hidden="true" className={styles.crumbSep} size={10} weight="bold" />
            ) : null}
            <button
              data-i484-press="row"
              data-i484-focus="inset"
              className={cn(styles.crumb, node.id === resolvedActiveId && styles.crumbActive)}
              onClick={() => selectActive(node.id)}
              type="button"
            >
              {node.label}
            </button>
          </Fragment>
        ))}
      </nav>

      <div className={cn(styles.frame, styles.treeFrame)}>
        <ul className={styles.treeList}>{renderTree(resolvedTree)}</ul>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. TimelineLaneGrid — 多段レーン・タイムライン (#13)
 * ========================================================================== */

export interface TimelineLane {
  id: string;
  label: string;
  code: string;
}

export interface TimelineBlock {
  id: string;
  lane: number;
  start: number;
  span: number;
  label: string;
  code: string;
}

export interface TimelineLaneGridProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  blocks?: readonly TimelineBlock[];
  cursor?: number;
  defaultCursor?: number;
  defaultSelectedBlockId?: string | null;
  lanes?: readonly TimelineLane[];
  label?: string;
  meta?: string;
  onCursorChange?: (cursor: number) => void;
  onSelectedBlockChange?: (id: string | null) => void;
  selectedBlockId?: string | null;
  ticks?: readonly string[];
}

const DEFAULT_TIMELINE_TICKS: readonly string[] = ["T1", "T2", "T3", "T4", "T5", "T6"];

function buildDefaultTimelineLanes(t: Translate): readonly TimelineLane[] {
  return [
    { id: "structure", label: t("tagStructure", "構造"), code: "LN-1" },
    { id: "service", label: t("laneServices", "設備"), code: "LN-2" },
    { id: "finish", label: t("laneFinish", "仕上"), code: "LN-3" },
  ];
}

function buildDefaultTimelineBlocks(t: Translate): readonly TimelineBlock[] {
  return [
    {
      id: "b1",
      lane: 0,
      start: 1,
      span: 2,
      label: t("timelineBlockGround", "地盤調査"),
      code: "S-01",
    },
    {
      id: "b2",
      lane: 0,
      start: 3,
      span: 2,
      label: t("timelineBlockFoundation", "基礎躯体"),
      code: "S-02",
    },
    {
      id: "b3",
      lane: 0,
      start: 5,
      span: 1,
      label: t("timelineBlockSuper", "上部架構"),
      code: "S-03",
    },
    {
      id: "b4",
      lane: 1,
      start: 2,
      span: 2,
      label: t("timelineBlockPiping", "配管ルート"),
      code: "M-01",
    },
    {
      id: "b5",
      lane: 1,
      start: 4,
      span: 2,
      label: t("timelineBlockDuct", "空調ダクト"),
      code: "M-02",
    },
    {
      id: "b6",
      lane: 2,
      start: 1,
      span: 1,
      label: t("timelineBlockSubstrate", "下地調整"),
      code: "F-01",
    },
    {
      id: "b7",
      lane: 2,
      start: 3,
      span: 3,
      label: t("timelineBlockPlaster", "左官・塗装"),
      code: "F-02",
    },
  ];
}

export function TimelineLaneGrid({
  blocks,
  className,
  cursor: cursorProp,
  defaultCursor,
  defaultSelectedBlockId = null,
  label,
  lanes,
  meta,
  onCursorChange,
  onSelectedBlockChange,
  selectedBlockId,
  ticks,
  ...rest
}: TimelineLaneGridProps) {
  const t = useI484T();
  const defaultLanes = useMemo(() => buildDefaultTimelineLanes(t), [t]);
  const defaultBlocks = useMemo(() => buildDefaultTimelineBlocks(t), [t]);
  const resolvedLanes = lanes ?? defaultLanes;
  const resolvedBlocks = blocks ?? defaultBlocks;
  const resolvedTicks = ticks && ticks.length > 0 ? ticks : DEFAULT_TIMELINE_TICKS;
  const [internalCursor, setInternalCursor] = useState(defaultCursor ?? 3);
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    defaultSelectedBlockId,
  );
  const cursor = Math.round(
    clampNumber(cursorProp ?? internalCursor, 1, Math.max(resolvedTicks.length, 1)),
  );
  const resolvedSelectedId = selectedBlockId !== undefined ? selectedBlockId : internalSelectedId;
  const activeBlocks = resolvedBlocks.filter(
    (block) => cursor >= block.start && cursor < block.start + block.span,
  );
  const selectedBlock = resolvedBlocks.find((block) => block.id === resolvedSelectedId) ?? null;

  function changeCursor(nextCursor: number) {
    const clamped = Math.round(clampNumber(nextCursor, 1, Math.max(resolvedTicks.length, 1)));
    if (cursorProp === undefined) {
      setInternalCursor(clamped);
    }
    onCursorChange?.(clamped);
  }

  function changeSelected(id: string | null) {
    if (selectedBlockId === undefined) {
      setInternalSelectedId(id);
    }
    onSelectedBlockChange?.(id);
  }

  const resolvedLabel = label ?? t("timelineLabel", "多段レーン・タイムライン");
  const resolvedMeta =
    meta ??
    t("timelineMeta", "T1–T6 共有目盛 ・ 3 レーン", {
      ticks: resolvedTicks.length,
      lanes: resolvedLanes.length,
    });
  const boardStyle: CSSProperties = {
    gridTemplateColumns: `54px repeat(${Math.max(resolvedTicks.length, 1)}, minmax(0, 1fr))`,
  };

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.topBar}>
        <div className={styles.topLead}>
          <Columns aria-hidden="true" className={styles.topIcon} size={16} weight="bold" />
          <span className={styles.topTitle}>{resolvedLabel}</span>
        </div>
        <span className={styles.topMeta}>{resolvedMeta}</span>
      </div>

      <div className={styles.tlBoard} style={boardStyle}>
        <span className={styles.tlCorner} style={{ gridColumn: 1, gridRow: 1 }}>
          {t("timelineCorner", "工程")}
        </span>
        {resolvedTicks.map((tick, index) => {
          const tickNumber = index + 1;
          return (
            <button
              data-i484-press="row"
              data-i484-focus="inset"
              aria-label={t("timelineTickAria", "{tick} にカーソルを合わせる", { tick })}
              aria-pressed={cursor === tickNumber}
              className={cn(styles.tlTick, cursor === tickNumber && styles.tlTickActive)}
              key={tick}
              onClick={() => {
                changeCursor(tickNumber);
                changeSelected(null);
              }}
              style={{ gridColumn: tickNumber + 1, gridRow: 1 }}
              type="button"
            >
              {tick}
            </button>
          );
        })}

        {resolvedLanes.map((lane, laneIndex) => (
          <Fragment key={lane.id}>
            <div className={styles.tlLaneHead} style={{ gridColumn: 1, gridRow: laneIndex + 2 }}>
              <span className={styles.tlLaneLabel}>{lane.label}</span>
              <span className={styles.tlLaneCode}>{lane.code}</span>
            </div>
            <div
              aria-hidden="true"
              className={styles.tlLaneBg}
              style={{ gridColumn: "1 / -1", gridRow: laneIndex + 2 }}
            />
          </Fragment>
        ))}

        {resolvedTicks.map((tick, index) => (
          <div
            aria-hidden="true"
            className={styles.tlGridLine}
            key={`line-${tick}`}
            style={{ gridColumn: index + 2, gridRow: "1 / -1" }}
          />
        ))}

        {resolvedBlocks.map((block) => {
          const lane = resolvedLanes[block.lane];
          const atCursor = cursor >= block.start && cursor < block.start + block.span;
          const isSelected = resolvedSelectedId === block.id;
          return (
            <button
              data-i484-press="row"
              data-i484-focus="inset"
              aria-label={t("timelineBlockAria", "{lane} {label}（T{start} から {span} 区間）", {
                lane: lane?.label ?? "",
                label: block.label,
                start: block.start,
                span: block.span,
              })}
              aria-pressed={isSelected}
              className={cn(
                styles.tlBlock,
                atCursor && styles.tlBlockAtCursor,
                isSelected && styles.tlBlockSelected,
              )}
              key={block.id}
              onClick={() => {
                changeCursor(block.start);
                changeSelected(block.id);
              }}
              style={{
                gridColumn: `${block.start + 1} / span ${Math.max(block.span, 1)}`,
                gridRow: block.lane + 2,
              }}
              type="button"
            >
              <span className={styles.tlBlockCode}>{block.code}</span>
              <span className={styles.tlBlockLabel}>{block.label}</span>
            </button>
          );
        })}

        <div
          aria-hidden="true"
          className={styles.tlCursor}
          key={cursor}
          style={{ gridColumn: cursor + 1, gridRow: "2 / -1" }}
        />
      </div>

      <div aria-live="polite" className={styles.tlReadout}>
        <div className={styles.tlNow}>
          <span className={styles.tlNowLabel}>{t("timelineCursorLabel", "カーソル")}</span>
          <strong className={styles.tlNowTick}>T{cursor}</strong>
          <span className={styles.tlNowMeta}>
            {t("timelineActiveCount", "{active} / {total} レーン稼働", {
              active: activeBlocks.length,
              total: resolvedLanes.length,
            })}
            {selectedBlock
              ? t("timelineSelectedSuffix", " ・ 選択 {code}", { code: selectedBlock.code })
              : ""}
          </span>
        </div>
        <div className={styles.tlLaneReadouts}>
          {resolvedLanes.map((lane, laneIndex) => {
            const block = activeBlocks.find((item) => item.lane === laneIndex);
            return (
              <div
                className={cn(styles.tlLaneReadout, block && styles.tlLaneReadoutActive)}
                key={lane.id}
              >
                <span className={styles.tlLaneReadoutName}>{lane.label}</span>
                <span className={styles.tlLaneReadoutValue}>
                  {block ? `${block.code} ${block.label}` : "—"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. DiffMirrorPane — 対称ミラー差分構造 (#14)
 * ========================================================================== */

export type DiffStatus = "add" | "del" | "mod";

export interface DiffEntry {
  id: string;
  code: string;
  status: DiffStatus;
  before: string | null;
  after: string | null;
}

export interface DiffMirrorPaneProps extends HTMLAttributes<HTMLDivElement> {
  defaultSelectedId?: string;
  entries?: readonly DiffEntry[];
  label?: string;
  onSelectedChange?: (id: string) => void;
  selectedId?: string;
}

function buildDefaultDiffEntries(t: Translate): readonly DiffEntry[] {
  return [
    {
      id: "d1",
      code: "01",
      status: "mod",
      before: t("diffD1Before", "余白 12px"),
      after: t("diffD1After", "余白 16px"),
    },
    {
      id: "d2",
      code: "02",
      status: "mod",
      before: t("diffD2Before", "角丸 8px"),
      after: t("diffD2After", "角丸 6px"),
    },
    {
      id: "d3",
      code: "03",
      status: "add",
      before: null,
      after: t("diffD3After", "固定列の罫線"),
    },
    {
      id: "d4",
      code: "04",
      status: "del",
      before: t("diffD4Before", "ぼかし影 6px"),
      after: null,
    },
    {
      id: "d5",
      code: "05",
      status: "mod",
      before: t("diffD5Before", "選択 1 行"),
      after: t("diffD5After", "選択 2 行"),
    },
    {
      id: "d6",
      code: "06",
      status: "add",
      before: null,
      after: t("diffD6After", "差分インジケータ"),
    },
  ];
}

const DIFF_LABELS: Record<DiffStatus, string> = { add: "ADD", del: "DEL", mod: "MOD" };
const DIFF_STATUS_ORDER: readonly DiffStatus[] = ["add", "del", "mod"];

export function DiffMirrorPane({
  className,
  defaultSelectedId,
  entries,
  label,
  onSelectedChange,
  selectedId,
  ...rest
}: DiffMirrorPaneProps) {
  const t = useI484T();
  const defaultEntries = useMemo(() => buildDefaultDiffEntries(t), [t]);
  const resolvedEntries = entries ?? defaultEntries;
  const [internalSelectedId, setInternalSelectedId] = useState<string>(
    () => defaultSelectedId ?? resolvedEntries[0]?.id ?? "",
  );
  const resolvedSelectedId = selectedId ?? internalSelectedId;
  const selectedEntry = resolvedEntries.find((entry) => entry.id === resolvedSelectedId) ?? null;
  const counts: Record<DiffStatus, number> = { add: 0, del: 0, mod: 0 };
  for (const entry of resolvedEntries) {
    counts[entry.status] += 1;
  }
  const badgeClass: Record<DiffStatus, string | undefined> = {
    add: styles.diffBadgeAdd,
    del: styles.diffBadgeDel,
    mod: styles.diffBadgeMod,
  };

  function selectEntry(id: string) {
    if (selectedId === undefined) {
      setInternalSelectedId(id);
    }
    onSelectedChange?.(id);
  }

  const resolvedLabel = label ?? t("diffLabel", "対称ミラー差分構造");

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.topBar}>
        <div className={styles.topLead}>
          <ArrowsLeftRight aria-hidden="true" className={styles.topIcon} size={16} weight="bold" />
          <span className={styles.topTitle}>{resolvedLabel}</span>
        </div>
        <fieldset aria-label={t("diffCountsAria", "差分内訳")} className={styles.diffCounts}>
          {DIFF_STATUS_ORDER.map((status) => (
            <span className={cn(styles.diffBadge, badgeClass[status])} key={status}>
              {DIFF_LABELS[status]} {counts[status]}
            </span>
          ))}
        </fieldset>
      </div>

      <div className={styles.diffBoard}>
        <div className={cn(styles.diffPaneHead, styles.diffPaneHeadBefore)}>
          <span>{t("diffBefore", "Before")}</span>
          <span className={styles.diffPaneHeadJa}>{t("diffBeforeJa", "改修前")}</span>
        </div>
        <div className={styles.diffGutterHead}>{t("diffGutter", "差分")}</div>
        <div className={cn(styles.diffPaneHead, styles.diffPaneHeadAfter)}>
          <span>{t("diffAfter", "After")}</span>
          <span className={styles.diffPaneHeadJa}>{t("diffAfterJa", "改修後")}</span>
        </div>

        {resolvedEntries.map((entry) => {
          const selected = entry.id === resolvedSelectedId;
          return (
            <Fragment key={entry.id}>
              <button
                data-i484-press="row"
                data-i484-focus="inset"
                aria-label={t("diffRowBeforeAria", "行 {code} の改修前を選択", {
                  code: entry.code,
                })}
                aria-pressed={selected}
                className={cn(
                  styles.diffCell,
                  styles.diffCellBefore,
                  entry.before === null && styles.diffCellEmpty,
                  selected && styles.diffCellSelected,
                )}
                onClick={() => selectEntry(entry.id)}
                type="button"
              >
                <span className={styles.diffCode}>{entry.code}</span>
                <span className={styles.diffText}>{entry.before ?? "—"}</span>
              </button>
              <button
                data-i484-press="row"
                data-i484-focus="inset"
                aria-label={t("diffRowGutterAria", "行 {code} {status} を選択", {
                  code: entry.code,
                  status: DIFF_LABELS[entry.status],
                })}
                aria-pressed={selected}
                className={cn(styles.diffGutterCell, selected && styles.diffGutterSelected)}
                onClick={() => selectEntry(entry.id)}
                type="button"
              >
                <span className={cn(styles.diffBadge, badgeClass[entry.status])}>
                  {DIFF_LABELS[entry.status]}
                </span>
              </button>
              <button
                data-i484-press="row"
                data-i484-focus="inset"
                aria-label={t("diffRowAfterAria", "行 {code} の改修後を選択", {
                  code: entry.code,
                })}
                aria-pressed={selected}
                className={cn(
                  styles.diffCell,
                  styles.diffCellAfter,
                  entry.after === null && styles.diffCellEmpty,
                  selected && styles.diffCellSelected,
                )}
                onClick={() => selectEntry(entry.id)}
                type="button"
              >
                <span className={styles.diffText}>{entry.after ?? "—"}</span>
              </button>
            </Fragment>
          );
        })}
      </div>

      <div aria-live="polite" className={styles.diffDetail}>
        <div className={styles.diffDetailHead}>
          <span className={styles.diffDetailCode}>
            {t("diffRowLabel", "行 {code}", { code: selectedEntry?.code ?? "—" })}
          </span>
          {selectedEntry ? (
            <span className={cn(styles.diffBadge, badgeClass[selectedEntry.status])}>
              {DIFF_LABELS[selectedEntry.status]}
            </span>
          ) : null}
        </div>
        <div className={styles.diffDetailFlow}>
          <span
            className={cn(
              styles.diffDetailVal,
              selectedEntry?.before == null && styles.diffDetailNone,
            )}
          >
            {selectedEntry?.before ?? t("diffNone", "なし")}
          </span>
          <ArrowRight aria-hidden="true" className={styles.diffArrow} size={12} weight="bold" />
          <span
            className={cn(
              styles.diffDetailVal,
              selectedEntry?.after == null && styles.diffDetailNone,
            )}
          >
            {selectedEntry?.after ?? t("diffNone", "なし")}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. FilterPivotTable — 軸入替ピボット表 (#15)
 * ========================================================================== */

export interface FilterPivotSpecimen {
  id: string;
  name: string;
  code: string;
  scores: readonly number[];
}

export interface FilterPivotSelection {
  specimenId: string;
  metricIndex: number;
}

export interface FilterPivotTableProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  columns?: readonly string[];
  defaultSelection?: FilterPivotSelection;
  defaultTransposed?: boolean;
  hint?: string;
  label?: string;
  onSelectionChange?: (selection: FilterPivotSelection) => void;
  onTransposedChange?: (transposed: boolean) => void;
  selection?: FilterPivotSelection;
  specimens?: readonly FilterPivotSpecimen[];
  transposed?: boolean;
}

function buildDefaultPivotColumns(t: Translate): readonly string[] {
  return [
    t("pivotMetricHardness", "硬度"),
    t("pivotMetricGloss", "光沢"),
    t("pivotMetricLightness", "軽量"),
    t("pivotMetricPrecision", "精度"),
    t("pivotMetricWeather", "耐候"),
  ];
}

function buildDefaultPivotSpecimens(t: Translate): readonly FilterPivotSpecimen[] {
  return [
    {
      id: "porcelain",
      name: t("pivotSpecPorcelain", "磁器"),
      code: "SP-01",
      scores: [8, 6, 4, 9, 7],
    },
    {
      id: "brass",
      name: t("pivotSpecBrass", "真鍮"),
      code: "SP-02",
      scores: [7, 9, 5, 8, 6],
    },
    {
      id: "cedar",
      name: t("pivotSpecCedar", "杉"),
      code: "SP-03",
      scores: [4, 3, 9, 5, 8],
    },
    {
      id: "washi",
      name: t("pivotSpecWashi", "和紙"),
      code: "SP-04",
      scores: [3, 2, 10, 6, 5],
    },
  ];
}

interface PivotHeader {
  id: string;
  label: string;
  sub: string;
  kind: "specimen" | "metric";
  index: number;
}

export function FilterPivotTable({
  className,
  columns,
  defaultSelection,
  defaultTransposed = false,
  hint,
  label,
  onSelectionChange,
  onTransposedChange,
  selection,
  specimens,
  transposed,
  ...rest
}: FilterPivotTableProps) {
  const t = useI484T();
  const defaultColumns = useMemo(() => buildDefaultPivotColumns(t), [t]);
  const defaultSpecimens = useMemo(() => buildDefaultPivotSpecimens(t), [t]);
  const resolvedColumns = columns ?? defaultColumns;
  const resolvedSpecimens = specimens ?? defaultSpecimens;
  const [internalTransposed, setInternalTransposed] = useState(defaultTransposed);
  const resolvedTransposed = transposed ?? internalTransposed;
  const [internalSelection, setInternalSelection] = useState<FilterPivotSelection>(
    () =>
      defaultSelection ?? {
        specimenId: resolvedSpecimens[0]?.id ?? "",
        metricIndex: 0,
      },
  );
  const resolvedSelection = selection ?? internalSelection;

  function changeTransposed() {
    const next = !resolvedTransposed;
    if (transposed === undefined) {
      setInternalTransposed(next);
    }
    onTransposedChange?.(next);
  }

  function commitSelection(next: FilterPivotSelection) {
    if (selection === undefined) {
      setInternalSelection(next);
    }
    onSelectionChange?.(next);
  }

  const grandTotal = resolvedSpecimens.reduce(
    (sum, specimen) => sum + specimen.scores.reduce((lineSum, score) => lineSum + score, 0),
    0,
  );

  const rowHeaders: PivotHeader[] = resolvedTransposed
    ? resolvedColumns.map((metricLabel, index) => ({
        id: `m-${index}`,
        label: metricLabel,
        sub: `M-0${index + 1}`,
        kind: "metric",
        index,
      }))
    : resolvedSpecimens.map((specimen, index) => ({
        id: specimen.id,
        label: specimen.name,
        sub: specimen.code,
        kind: "specimen",
        index,
      }));

  const colHeaders: PivotHeader[] = resolvedTransposed
    ? resolvedSpecimens.map((specimen, index) => ({
        id: specimen.id,
        label: specimen.name,
        sub: specimen.code,
        kind: "specimen",
        index,
      }))
    : resolvedColumns.map((metricLabel, index) => ({
        id: `m-${index}`,
        label: metricLabel,
        sub: `M-0${index + 1}`,
        kind: "metric",
        index,
      }));

  function lineTotal(header: PivotHeader): number {
    if (header.kind === "specimen") {
      return resolvedSpecimens[header.index]?.scores.reduce((sum, score) => sum + score, 0) ?? 0;
    }
    return resolvedSpecimens.reduce(
      (sum, specimen) => sum + (specimen.scores[header.index] ?? 0),
      0,
    );
  }

  function selectionFor(row: PivotHeader, col: PivotHeader): FilterPivotSelection {
    return {
      specimenId:
        row.kind === "specimen"
          ? (resolvedSpecimens[row.index]?.id ?? "")
          : (resolvedSpecimens[col.index]?.id ?? ""),
      metricIndex: row.kind === "metric" ? row.index : col.index,
    };
  }

  const activeRowId = resolvedTransposed
    ? `m-${resolvedSelection.metricIndex}`
    : resolvedSelection.specimenId;
  const activeColId = resolvedTransposed
    ? resolvedSelection.specimenId
    : `m-${resolvedSelection.metricIndex}`;
  const firstCol = colHeaders[0];
  const firstRow = rowHeaders[0];
  const selectedSpecimen =
    resolvedSpecimens.find((specimen) => specimen.id === resolvedSelection.specimenId) ??
    resolvedSpecimens[0] ??
    null;
  const selectedMetricLabel = resolvedColumns[resolvedSelection.metricIndex] ?? "—";
  const selectedScore = selectedSpecimen?.scores[resolvedSelection.metricIndex] ?? 0;

  const gridStyle: CSSProperties = {
    gridTemplateColumns: `minmax(64px, 1.2fr) repeat(${colHeaders.length}, minmax(0, 1fr)) minmax(46px, 0.8fr)`,
  };
  const resolvedLabel = label ?? t("pivotLabel", "軸入替ピボット表");

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.topBar}>
        <div className={styles.topLead}>
          <ArrowsDownUp aria-hidden="true" className={styles.topIcon} size={16} weight="bold" />
          <span className={styles.topTitle}>{resolvedLabel}</span>
        </div>
        <div className={styles.pvControls}>
          <span className={styles.pvAxisReadout}>
            {resolvedTransposed
              ? t("pivotAxisRowsMetrics", "行: 評価軸 / 列: 素材")
              : t("pivotAxisRowsSpecimens", "行: 素材 / 列: 評価軸")}
          </span>
          <button
            data-i484-surface="grain"
            data-i484-press="grain"
            data-i484-focus="inset"
            aria-pressed={resolvedTransposed}
            className={cn(styles.toolBtn, resolvedTransposed && styles.toolBtnOn)}
            onClick={changeTransposed}
            type="button"
          >
            <ArrowsDownUp aria-hidden="true" size={13} weight="bold" />
            {t("pivotTranspose", "行↔列 転置")}
          </button>
        </div>
      </div>

      <div className={cn(styles.frame, styles.pvFrame)}>
        <div
          className={styles.pvGrid}
          key={resolvedTransposed ? "transposed" : "original"}
          style={gridStyle}
        >
          <span className={cn(styles.pvCell, styles.pvCorner)}>{t("pivotCorner", "行 / 列")}</span>
          {colHeaders.map((header) => (
            <button
              data-i484-press="row"
              data-i484-focus="inset"
              aria-label={t("pivotColSelectAria", "列 {label} の先頭セルを選択", {
                label: header.label,
              })}
              className={cn(
                styles.pvCell,
                styles.pvColHead,
                header.id === activeColId && styles.pvHeadActive,
              )}
              key={header.id}
              onClick={() => {
                if (firstRow) {
                  commitSelection(selectionFor(firstRow, header));
                }
              }}
              type="button"
            >
              <span>{header.label}</span>
              <span className={styles.pvHeadSub}>{header.sub}</span>
            </button>
          ))}
          <span className={cn(styles.pvCell, styles.pvColHead, styles.pvTotalHead)}>
            {t("pivotTotal", "合計")}
          </span>

          {rowHeaders.map((rowHeader) => (
            <Fragment key={rowHeader.id}>
              <button
                data-i484-press="row"
                data-i484-focus="inset"
                aria-label={t("pivotRowSelectAria", "行 {label} の先頭セルを選択", {
                  label: rowHeader.label,
                })}
                className={cn(
                  styles.pvCell,
                  styles.pvRowHead,
                  rowHeader.id === activeRowId && styles.pvHeadActive,
                )}
                onClick={() => {
                  if (firstCol) {
                    commitSelection(selectionFor(rowHeader, firstCol));
                  }
                }}
                type="button"
              >
                <span>{rowHeader.label}</span>
                <span className={styles.pvHeadSub}>{rowHeader.sub}</span>
              </button>
              {colHeaders.map((colHeader) => {
                const specimenIndex =
                  rowHeader.kind === "specimen" ? rowHeader.index : colHeader.index;
                const metricIndex = rowHeader.kind === "metric" ? rowHeader.index : colHeader.index;
                const specimen = resolvedSpecimens[specimenIndex];
                const score = specimen?.scores[metricIndex] ?? 0;
                const isSelected =
                  specimen?.id === resolvedSelection.specimenId &&
                  metricIndex === resolvedSelection.metricIndex;
                const metricLabel = resolvedColumns[metricIndex] ?? "";
                return (
                  <button
                    data-i484-press="row"
                    data-i484-focus="inset"
                    aria-label={t("pivotScoreAria", "{specimen} {metric}: {score}", {
                      specimen: specimen?.name ?? "",
                      metric: metricLabel,
                      score,
                    })}
                    aria-pressed={isSelected}
                    className={cn(
                      styles.pvCell,
                      styles.pvScore,
                      isSelected && styles.pvScoreSelected,
                      (rowHeader.id === activeRowId || colHeader.id === activeColId) &&
                        styles.pvScoreAxis,
                    )}
                    key={colHeader.id}
                    onClick={() => {
                      if (specimen) {
                        commitSelection({ specimenId: specimen.id, metricIndex });
                      }
                    }}
                    type="button"
                  >
                    {score}
                  </button>
                );
              })}
              <span
                className={cn(
                  styles.pvCell,
                  styles.pvTotal,
                  rowHeader.id === activeRowId && styles.pvTotalActive,
                )}
              >
                {lineTotal(rowHeader)}
              </span>
            </Fragment>
          ))}

          <span className={cn(styles.pvCell, styles.pvRowHead, styles.pvTotalHead)}>
            {t("pivotColTotal", "列合計")}
          </span>
          {colHeaders.map((colHeader) => (
            <span
              className={cn(
                styles.pvCell,
                styles.pvTotal,
                colHeader.id === activeColId && styles.pvTotalActive,
              )}
              key={colHeader.id}
            >
              {lineTotal(colHeader)}
            </span>
          ))}
          <span className={cn(styles.pvCell, styles.pvTotal, styles.pvGrandTotal)}>
            {grandTotal}
          </span>
        </div>
      </div>

      <div aria-live="polite" className={styles.pvReadout}>
        <span className={styles.pvReadoutItem}>
          {t("pivotSelectedLabel", "選択")} <strong>{selectedSpecimen?.name ?? "—"}</strong> ×{" "}
          <strong>{selectedMetricLabel}</strong> ={" "}
          <strong className={styles.pvReadoutScore}>{selectedScore}</strong>
        </span>
        <span className={styles.pvReadoutItem}>
          {t("pivotGrandTotalLabel", "総計")} <strong>{grandTotal}</strong>
        </span>
        <span className={styles.pvReadoutHint}>
          {hint ?? t("pivotHint", "転置後も選択と合計を保持")}
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. KanbanSwimlane — 硬質スイムレーン盤 (#17)
 * ========================================================================== */

export interface KanbanColumn {
  id: string;
  label: string;
  code: string;
}

export interface KanbanLane {
  id: string;
  label: string;
  code: string;
}

export interface KanbanCard {
  id: string;
  code: string;
  title: string;
  note: string;
  lane: number;
  status: number;
}

export interface KanbanSwimlaneProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  cards?: readonly KanbanCard[];
  columns?: readonly KanbanColumn[];
  defaultCards?: readonly KanbanCard[];
  label?: string;
  lanes?: readonly KanbanLane[];
  onAdvance?: (card: KanbanCard, nextStatus: number) => void;
  onCardsChange?: (cards: KanbanCard[]) => void;
}

function buildDefaultKanbanColumns(t: Translate): readonly KanbanColumn[] {
  return [
    { id: "todo", label: t("kanbanColTodo", "未着手"), code: "01" },
    { id: "doing", label: t("kanbanColDoing", "進行中"), code: "02" },
    { id: "done", label: t("kanbanColDone", "完了"), code: "03" },
  ];
}

function buildDefaultKanbanLanes(t: Translate): readonly KanbanLane[] {
  return [
    { id: "structure", label: t("tagStructure", "構造"), code: "LANE-A" },
    { id: "finish", label: t("laneFinish", "仕上"), code: "LANE-B" },
  ];
}

function buildDefaultKanbanCards(t: Translate): readonly KanbanCard[] {
  return [
    {
      id: "c1",
      code: "T-01",
      title: t("kanbanCard1Title", "柱グリッド整理"),
      note: t("kanbanCard1Note", "1px 罫"),
      lane: 0,
      status: 0,
    },
    {
      id: "c2",
      code: "T-02",
      title: t("kanbanCard2Title", "継手ディテール"),
      note: t("kanbanCard2Note", "直角"),
      lane: 0,
      status: 1,
    },
    {
      id: "c3",
      code: "T-03",
      title: t("kanbanCard3Title", "耐力壁の配置"),
      note: t("kanbanCard3Note", "面"),
      lane: 0,
      status: 2,
    },
    {
      id: "c4",
      code: "F-01",
      title: t("kanbanCard4Title", "目地幅の調整"),
      note: t("kanbanCard4Note", "4px"),
      lane: 1,
      status: 0,
    },
    {
      id: "c5",
      code: "F-02",
      title: t("kanbanCard5Title", "塗装サンプル"),
      note: t("kanbanCard5Note", "艶"),
      lane: 1,
      status: 1,
    },
    {
      id: "c6",
      code: "F-03",
      title: t("kanbanCard6Title", "金物の収まり"),
      note: t("kanbanCard6Note", "墨"),
      lane: 1,
      status: 0,
    },
  ];
}

export function KanbanSwimlane({
  cards,
  className,
  columns,
  defaultCards,
  label,
  lanes,
  onAdvance,
  onCardsChange,
  ...rest
}: KanbanSwimlaneProps) {
  const t = useI484T();
  const defaultColumns = useMemo(() => buildDefaultKanbanColumns(t), [t]);
  const defaultLanes = useMemo(() => buildDefaultKanbanLanes(t), [t]);
  const defaultCardData = useMemo(() => buildDefaultKanbanCards(t), [t]);
  const resolvedColumns = columns ?? defaultColumns;
  const resolvedLanes = lanes ?? defaultLanes;
  const initialCards = defaultCards ?? defaultCardData;
  const [internalCards, setInternalCards] = useState<readonly KanbanCard[]>(initialCards);
  const resolvedCards = cards ?? internalCards;
  const [lastMove, setLastMove] = useState<string | null>(null);

  const columnCounts = resolvedColumns.map(
    (_, columnIndex) => resolvedCards.filter((card) => card.status === columnIndex).length,
  );
  const laneCounts = resolvedLanes.map(
    (_, laneIndex) => resolvedCards.filter((card) => card.lane === laneIndex).length,
  );

  function advanceCard(id: string) {
    const target = resolvedCards.find((card) => card.id === id);
    if (!target || resolvedColumns.length === 0) {
      return;
    }
    const nextStatus = (target.status + 1) % resolvedColumns.length;
    const nextCards = resolvedCards.map((card) =>
      card.id === id ? { ...card, status: nextStatus } : card,
    );
    if (cards === undefined) {
      setInternalCards(nextCards);
    }
    onAdvance?.(target, nextStatus);
    onCardsChange?.(nextCards);
    const nextColumn = resolvedColumns[nextStatus];
    const lane = resolvedLanes[target.lane];
    if (nextColumn) {
      setLastMove(
        lane
          ? t("kanbanMovedLane", "{title} → {column} ・ {lane}", {
              title: target.title,
              column: nextColumn.label,
              lane: lane.label,
            })
          : t("kanbanMoved", "{title} → {column}", {
              title: target.title,
              column: nextColumn.label,
            }),
      );
    }
  }

  function renderCard(card: KanbanCard) {
    const lane = resolvedLanes[card.lane];
    const column = resolvedColumns[card.status];
    const isDone = card.status === resolvedColumns.length - 1;
    const nextColumn = resolvedColumns[card.status + 1];
    const advanceLabel = isDone
      ? t("kanbanRestoreAria", "{title} を未着手へ戻す", { title: card.title })
      : t("kanbanAdvanceAria", "{title} を {next} へ進める", {
          title: card.title,
          next: nextColumn?.label ?? "—",
        });
    return (
      <article
        aria-label={t("kanbanCardAria", "{title}（{lane} ・ {column}）", {
          title: card.title,
          lane: lane?.label ?? "",
          column: column?.label ?? "",
        })}
        className={styles.kbCard}
        data-status={card.status}
        key={`${card.id}-${card.status}`}
      >
        <div className={styles.kbCardTop}>
          <span className={styles.kbCardCode}>{card.code}</span>
          <button
            data-i484-press="grain"
            data-i484-focus="inset"
            aria-label={advanceLabel}
            className={styles.kbAdvance}
            onClick={() => advanceCard(card.id)}
            type="button"
          >
            {isDone ? (
              <ArrowClockwise aria-hidden="true" size={13} weight="bold" />
            ) : (
              <CaretRight aria-hidden="true" size={13} weight="bold" />
            )}
          </button>
        </div>
        <span className={styles.kbCardTitle}>{card.title}</span>
        <span className={styles.kbCardNote}>{card.note}</span>
      </article>
    );
  }

  const resolvedLabel = label ?? t("kanbanLabel", "硬質スイムレーン盤");

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.topBar}>
        <div className={styles.topLead}>
          <Kanban aria-hidden="true" className={styles.topIcon} size={16} weight="bold" />
          <span className={styles.topTitle}>{resolvedLabel}</span>
        </div>
        <span className={styles.topMeta}>
          {t("kanbanMeta", "全 {count} 枚 ・ {columns} 列 × {lanes} レーン", {
            count: resolvedCards.length,
            columns: resolvedColumns.length,
            lanes: resolvedLanes.length,
          })}
        </span>
      </div>

      <div className={styles.kbBoard}>
        <div className={cn(styles.kbCell, styles.kbCorner)}>
          <span>{t("kanbanCorner", "工程")}</span>
          <span className={styles.kbCornerSub}>{t("kanbanCornerSub", "分類")}</span>
        </div>
        {resolvedColumns.map((column, columnIndex) => (
          <div className={cn(styles.kbCell, styles.kbColHead)} key={column.id}>
            <span className={styles.kbColLabel}>{column.label}</span>
            <span className={styles.kbColMeta}>
              <span>{column.code}</span>
              <strong className={styles.kbCount}>{columnCounts[columnIndex] ?? 0}</strong>
            </span>
          </div>
        ))}

        {resolvedLanes.map((lane, laneIndex) => (
          <Fragment key={lane.id}>
            <div className={cn(styles.kbCell, styles.kbLaneHead)}>
              <span className={styles.kbLaneLabel}>{lane.label}</span>
              <span className={styles.kbLaneCode}>{lane.code}</span>
              <span className={styles.kbLaneCount}>
                {t("kanbanLaneCount", "{count} 枚", {
                  count: laneCounts[laneIndex] ?? 0,
                })}
              </span>
            </div>
            {resolvedColumns.map((column, columnIndex) => {
              const cellCards = resolvedCards.filter(
                (card) => card.lane === laneIndex && card.status === columnIndex,
              );
              return (
                <div
                  className={cn(styles.kbCell, styles.kbLaneCell)}
                  key={`${lane.id}-${column.id}`}
                >
                  {cellCards.length === 0 ? (
                    <span aria-hidden="true" className={styles.kbEmpty}>
                      —
                    </span>
                  ) : (
                    cellCards.map((card) => renderCard(card))
                  )}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>

      <div aria-live="polite" className={styles.kbStatus}>
        <span className={styles.kbStatusLabel}>{t("kanbanLastMove", "最終移動")}</span>
        <span className={styles.kbStatusText}>
          {lastMove ?? t("kanbanDefaultMove", "カードの進捗ボタンで列を移動")}
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. MasterDetailRail — マスター・詳細ドッキング (#18)
 * ========================================================================== */

export interface MasterDetailSpec {
  label: string;
  value: string;
}

export interface MasterDetailItem {
  id: string;
  code: string;
  name: string;
  category: string;
  summary: string;
  score: number;
  specs: readonly MasterDetailSpec[];
}

export interface MasterDetailRailProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  defaultSelectedId?: string | null;
  items?: readonly MasterDetailItem[];
  label?: string;
  onSelectedChange?: (id: string | null) => void;
  selectedId?: string | null;
}

function buildDefaultMasterItems(t: Translate): readonly MasterDetailItem[] {
  return [
    {
      id: "m1",
      code: "SP-01",
      name: t("masterM1Name", "白磁タイル"),
      category: t("masterM1Category", "陶器 / 施釉"),
      summary: t("masterM1Summary", "均一な反射と目地の精度"),
      score: 86,
      specs: [
        { label: t("specSize", "寸法"), value: "100 × 100 mm" },
        { label: t("specThickness", "厚み"), value: "9 mm" },
        { label: t("masterSpecWaterAbsorption", "吸水率"), value: "0.4%" },
        { label: t("masterSpecJoint", "目地"), value: "2 mm" },
      ],
    },
    {
      id: "m2",
      code: "SP-02",
      name: t("masterM2Name", "真鍮プレート"),
      category: t("masterM2Category", "金属 / ヘアライン"),
      summary: t("masterM2Summary", "経年で飴色に変化する面"),
      score: 78,
      specs: [
        { label: t("specSize", "寸法"), value: "120 × 240 mm" },
        { label: t("specThickness", "厚み"), value: "1.2 mm" },
        { label: t("specFinish", "仕上"), value: t("masterValHairline", "ヘアライン") },
        { label: t("specCare", "手入れ"), value: t("masterValDryWipe", "乾拭き") },
      ],
    },
    {
      id: "m3",
      code: "SP-03",
      name: t("masterM3Name", "杉板"),
      category: t("masterM3Category", "木材 / 鉋仕上"),
      summary: t("masterM3Summary", "軽く、反りやすいが温かみ"),
      score: 64,
      specs: [
        { label: t("specSize", "寸法"), value: "150 × 900 mm" },
        { label: t("specThickness", "厚み"), value: "12 mm" },
        { label: t("masterSpecMoisture", "含水率"), value: "12%" },
        { label: t("masterSpecCoating", "塗装"), value: t("masterValWoodWax", "木蝋") },
      ],
    },
    {
      id: "m4",
      code: "SP-04",
      name: t("masterM4Name", "和紙パネル"),
      category: t("masterM4Category", "紙 / 漉き"),
      summary: t("masterM4Summary", "透過光と柔らかな陰影"),
      score: 71,
      specs: [
        { label: t("specSize", "寸法"), value: "600 × 900 mm" },
        { label: t("specThickness", "厚み"), value: "0.3 mm" },
        { label: t("masterSpecLight", "透光率"), value: "38%" },
        { label: t("masterSpecBase", "下地"), value: t("masterValAcrylic", "アクリル") },
      ],
    },
    {
      id: "m5",
      code: "SP-05",
      name: t("masterM5Name", "漆仕上"),
      category: t("masterM5Category", "塗料 / 蝋色"),
      summary: t("masterM5Summary", "深い艶と高い耐久性"),
      score: 92,
      specs: [
        { label: t("specSize", "寸法"), value: t("masterValFree", "自由") },
        { label: t("specThickness", "厚み"), value: "0.2 mm" },
        { label: t("masterSpecCoats", "塗回数"), value: t("masterValCoats", "4 回") },
        { label: t("masterSpecWater", "耐水"), value: t("masterValHigh", "高") },
      ],
    },
    {
      id: "m6",
      code: "SP-06",
      name: t("masterM6Name", "モルタル"),
      category: t("masterM6Category", "左官 / 鏝押え"),
      summary: t("masterM6Summary", "重厚な面と細かな表情"),
      score: 58,
      specs: [
        { label: t("specSize", "寸法"), value: "300 × 300 mm" },
        { label: t("specThickness", "厚み"), value: "15 mm" },
        { label: t("masterSpecStrength", "圧縮強度"), value: "24 N/mm²" },
        { label: t("masterSpecBase", "下地"), value: t("masterValLath", "ラス網") },
      ],
    },
  ];
}

export function MasterDetailRail({
  className,
  defaultSelectedId = null,
  items,
  label,
  onSelectedChange,
  selectedId,
  ...rest
}: MasterDetailRailProps) {
  const t = useI484T();
  const defaultItems = useMemo(() => buildDefaultMasterItems(t), [t]);
  const resolvedItems = items ?? defaultItems;
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(defaultSelectedId);
  const resolvedSelectedId = selectedId !== undefined ? selectedId : internalSelectedId;
  const selected = resolvedItems.find((item) => item.id === resolvedSelectedId) ?? null;

  function selectItem(id: string | null) {
    if (selectedId === undefined) {
      setInternalSelectedId(id);
    }
    onSelectedChange?.(id);
  }

  const resolvedLabel = label ?? t("masterLabel", "マスター・詳細ドッキング");

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.topBar}>
        <div className={styles.topLead}>
          <SidebarSimple aria-hidden="true" className={styles.topIcon} size={16} weight="bold" />
          <span className={styles.topTitle}>{resolvedLabel}</span>
        </div>
        <span className={styles.topMeta}>
          {selected
            ? t("masterMetaOpen", "詳細表示 ・ 索引を 1 行へ圧縮")
            : t("masterMetaIdle", "行を選択して詳細をドッキング")}
        </span>
      </div>

      <div className={styles.mdShell}>
        <div className={cn(styles.mdList, selected !== null && styles.mdListCondensed)}>
          <div className={styles.mdListHead}>
            <span>{t("masterColCode", "コード")}</span>
            <span>{t("masterColMaterial", "素材")}</span>
            <span className={styles.mdScoreHead}>{t("masterColScore", "点")}</span>
          </div>
          {resolvedItems.map((item) => {
            const active = item.id === resolvedSelectedId;
            return (
              <button
                data-i484-press="row"
                data-i484-focus="inset"
                aria-pressed={active}
                className={cn(styles.mdRow, active && styles.mdRowSelected)}
                key={item.id}
                onClick={() => selectItem(item.id)}
                type="button"
              >
                <span className={styles.mdCode}>{item.code}</span>
                <span className={styles.mdRowMain}>
                  <span className={styles.mdRowTitle}>{item.name}</span>
                  <span className={styles.mdRowSub}>
                    {item.category} ・ {item.summary}
                  </span>
                </span>
                <span className={styles.mdScore}>{item.score}</span>
              </button>
            );
          })}
        </div>

        <aside
          aria-hidden={selected === null}
          aria-label={t("masterDetailAria", "素材の詳細")}
          className={cn(styles.mdRail, selected !== null && styles.mdRailOpen)}
        >
          {selected ? (
            <div className={styles.mdRailInner}>
              <div className={styles.mdRailHead}>
                <div className={styles.mdRailTitles}>
                  <span className={styles.mdRailCode}>{selected.code}</span>
                  <span className={styles.mdRailName}>{selected.name}</span>
                </div>
                <button
                  data-i484-press="row"
                  data-i484-focus="inset"
                  aria-label={t("masterCloseAria", "詳細を閉じる")}
                  className={styles.mdClose}
                  onClick={() => selectItem(null)}
                  type="button"
                >
                  <X aria-hidden="true" size={12} weight="bold" />
                </button>
              </div>
              <div className={styles.mdRailScoreRow}>
                <span className={styles.mdRailScore}>{selected.score}</span>
                <span className={styles.mdRailScoreMeta}>
                  {t("masterScoreLabel", "総合評価")}
                  <br />
                  {selected.category}
                </span>
              </div>
              <p className={styles.mdRailSummary}>{selected.summary}</p>
              <dl className={styles.mdSpecs}>
                {selected.specs.map((spec) => (
                  <div className={styles.mdSpecRow} key={spec.label}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. ComparisonLedger — 固定列・比較台帳 (#19)
 * ========================================================================== */

export interface ComparisonLedgerSpecimen {
  id: string;
  name: string;
  code: string;
}

export interface ComparisonLedgerAttribute {
  id: string;
  label: string;
  values: Record<string, string>;
}

export interface ComparisonLedgerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  attributes?: readonly ComparisonLedgerAttribute[];
  defaultDiffOnly?: boolean;
  defaultFilterIds?: readonly string[];
  defaultOrder?: readonly string[];
  defaultPinnedIds?: readonly string[];
  diffOnly?: boolean;
  filterIds?: readonly string[];
  label?: string;
  onDiffOnlyChange?: (diffOnly: boolean) => void;
  onFilterIdsChange?: (ids: string[]) => void;
  onOrderChange?: (order: string[]) => void;
  onPinnedIdsChange?: (ids: string[]) => void;
  order?: readonly string[];
  pinnedIds?: readonly string[];
  specimens?: readonly ComparisonLedgerSpecimen[];
}

function buildDefaultLedgerSpecimens(t: Translate): readonly ComparisonLedgerSpecimen[] {
  return [
    { id: "porcelain", name: t("ledgerSpecPorcelain", "白磁"), code: "A" },
    { id: "brass", name: t("ledgerSpecBrass", "真鍮"), code: "B" },
    { id: "cedar", name: t("ledgerSpecCedar", "杉"), code: "C" },
  ];
}

function buildDefaultLedgerAttributes(t: Translate): readonly ComparisonLedgerAttribute[] {
  return [
    {
      id: "finish",
      label: t("ledgerAttrSurface", "表面仕上"),
      values: {
        porcelain: t("ledgerValGlazed", "施釉・鏡面"),
        brass: t("masterValHairline", "ヘアライン"),
        cedar: t("ledgerValPlaned", "鉋仕上"),
      },
    },
    {
      id: "hardness",
      label: t("ledgerAttrHardness", "硬度"),
      values: {
        porcelain: t("masterValHigh", "高"),
        brass: t("ledgerValMedium", "中"),
        cedar: t("ledgerValLow", "低"),
      },
    },
    {
      id: "weather",
      label: t("ledgerAttrWeather", "耐候性"),
      values: { porcelain: "A", brass: "B", cedar: "C" },
    },
    {
      id: "weight",
      label: t("ledgerAttrWeight", "重量"),
      values: {
        porcelain: t("ledgerValHeavy", "重"),
        brass: t("ledgerValHeavy", "重"),
        cedar: t("ledgerValLight", "軽"),
      },
    },
    {
      id: "cost",
      label: t("ledgerAttrCost", "単価（円/㎡）"),
      values: { porcelain: "12,400", brass: "28,000", cedar: "8,600" },
    },
    {
      id: "care",
      label: t("ledgerAttrCare", "手入れ"),
      values: {
        porcelain: t("ledgerValDailyWipe", "日常拭き"),
        brass: t("ledgerValAntiOxidize", "酸化防止"),
        cedar: t("ledgerValRepaint", "再塗装"),
      },
    },
    {
      id: "aging",
      label: t("ledgerAttrAging", "経年変化"),
      values: {
        porcelain: t("ledgerValSmallChange", "変化小"),
        brass: t("ledgerValAmber", "飴色化"),
        cedar: t("ledgerValFade", "色褪せ"),
      },
    },
  ];
}

export function ComparisonLedger({
  attributes,
  className,
  defaultDiffOnly = false,
  defaultFilterIds,
  defaultOrder,
  defaultPinnedIds,
  diffOnly: diffOnlyProp,
  filterIds: filterIdsProp,
  label,
  onDiffOnlyChange,
  onFilterIdsChange,
  onOrderChange,
  onPinnedIdsChange,
  order: orderProp,
  pinnedIds: pinnedIdsProp,
  specimens,
  ...rest
}: ComparisonLedgerProps) {
  const t = useI484T();
  const defaultSpecimens = useMemo(() => buildDefaultLedgerSpecimens(t), [t]);
  const defaultAttributes = useMemo(() => buildDefaultLedgerAttributes(t), [t]);
  const resolvedSpecimens = specimens ?? defaultSpecimens;
  const resolvedAttributes = attributes ?? defaultAttributes;
  const [internalOrder, setInternalOrder] = useState<readonly string[]>(
    () => defaultOrder ?? resolvedSpecimens.map((specimen) => specimen.id),
  );
  const [internalFilterIds, setInternalFilterIds] = useState<readonly string[]>(
    () => defaultFilterIds ?? resolvedSpecimens.map((specimen) => specimen.id),
  );
  const [internalPinnedIds, setInternalPinnedIds] = useState<readonly string[]>(
    () => defaultPinnedIds ?? [],
  );
  const [internalDiffOnly, setInternalDiffOnly] = useState(defaultDiffOnly);

  const order = orderProp ?? internalOrder;
  const filterIds = filterIdsProp ?? internalFilterIds;
  const pinnedIds = pinnedIdsProp ?? internalPinnedIds;
  const diffOnly = diffOnlyProp ?? internalDiffOnly;
  const filterSet = new Set(filterIds);
  const pinnedSet = new Set(pinnedIds);
  const specimensById = new Map(resolvedSpecimens.map((specimen) => [specimen.id, specimen]));
  const visibleIds = order.filter(
    (id) => (filterSet.has(id) || pinnedSet.has(id)) && specimensById.has(id),
  );

  const diffRowIds = new Set<string>();
  for (const attribute of resolvedAttributes) {
    const values = visibleIds.map((id) => attribute.values[id]);
    if (new Set(values).size > 1) {
      diffRowIds.add(attribute.id);
    }
  }
  const renderedAttrs = diffOnly
    ? resolvedAttributes.filter((attribute) => diffRowIds.has(attribute.id))
    : resolvedAttributes;

  function commitFilterIds(next: string[]) {
    if (filterIdsProp === undefined) {
      setInternalFilterIds(next);
    }
    onFilterIdsChange?.(next);
  }

  function commitPinnedIds(next: string[]) {
    if (pinnedIdsProp === undefined) {
      setInternalPinnedIds(next);
    }
    onPinnedIdsChange?.(next);
  }

  function commitOrder(next: string[]) {
    if (orderProp === undefined) {
      setInternalOrder(next);
    }
    onOrderChange?.(next);
  }

  function toggleFilter(id: string) {
    const next = new Set(filterSet);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    commitFilterIds(Array.from(next));
  }

  function togglePin(id: string) {
    const next = new Set(pinnedSet);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    commitPinnedIds(Array.from(next));
  }

  function swapNext(id: string) {
    if (visibleIds.length < 2) {
      return;
    }
    const currentIndex = visibleIds.indexOf(id);
    if (currentIndex < 0) {
      return;
    }
    const nextId = visibleIds[(currentIndex + 1) % visibleIds.length];
    if (nextId === undefined) {
      return;
    }
    const first = order.indexOf(id);
    const second = order.indexOf(nextId);
    if (first < 0 || second < 0) {
      return;
    }
    const next = [...order];
    next[first] = nextId;
    next[second] = id;
    commitOrder(next);
  }

  function toggleDiffOnly() {
    const next = !diffOnly;
    if (diffOnlyProp === undefined) {
      setInternalDiffOnly(next);
    }
    onDiffOnlyChange?.(next);
  }

  const gridStyle: CSSProperties = {
    gridTemplateColumns: `minmax(96px, 1.05fr) repeat(${visibleIds.length}, minmax(118px, 1fr))`,
  };

  const isEmpty = visibleIds.length === 0 || (diffOnly && renderedAttrs.length === 0);
  const emptyMessage =
    visibleIds.length === 0
      ? t("ledgerEmptyNoCols", "表示する列がありません。フィルターまたは固定を解除してください。")
      : t("ledgerEmptyNoDiff", "差分のみ表示：現在の列に差分はありません。");
  const resolvedLabel = label ?? t("ledgerLabel", "固定列・比較台帳");

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <div className={styles.topBar}>
        <div className={styles.topLead}>
          <Table aria-hidden="true" className={styles.topIcon} size={16} weight="bold" />
          <span className={styles.topTitle}>{resolvedLabel}</span>
        </div>
        <span className={styles.topMeta}>{t("ledgerMeta", "左端の属性列は常に固定")}</span>
      </div>

      <div className={styles.ledControls}>
        <fieldset
          aria-label={t("ledgerFilterAria", "表示列フィルター")}
          className={styles.ledFilterGroup}
        >
          <span className={styles.ledControlLabel}>{t("ledgerVisibleCols", "表示列")}</span>
          {resolvedSpecimens.map((specimen) => {
            const inFilter = filterSet.has(specimen.id);
            const isPinned = pinnedSet.has(specimen.id);
            return (
              <button
                data-i484-press="row"
                data-i484-focus="inset"
                aria-label={t("ledgerFilterChipAria", "{name} をフィルター表示", {
                  name: specimen.name,
                })}
                aria-pressed={inFilter}
                className={cn(
                  styles.ledChip,
                  inFilter && styles.ledChipOn,
                  isPinned && styles.ledChipPinned,
                )}
                key={specimen.id}
                onClick={() => toggleFilter(specimen.id)}
                type="button"
              >
                <span className={styles.ledChipCode}>{specimen.code}</span>
                {specimen.name}
                {isPinned ? (
                  <PushPin
                    aria-hidden="true"
                    className={styles.ledChipPin}
                    size={10}
                    weight="bold"
                  />
                ) : null}
              </button>
            );
          })}
        </fieldset>
        <button
          data-i484-surface="grain"
          data-i484-press="grain"
          data-i484-focus="inset"
          aria-pressed={diffOnly}
          className={cn(styles.toolBtn, diffOnly && styles.toolBtnOn)}
          onClick={toggleDiffOnly}
          type="button"
        >
          <Funnel aria-hidden="true" size={13} weight="bold" />
          {t("ledgerDiffOnly", "差分のみ表示")}
        </button>
      </div>

      <div className={styles.ledScroll}>
        {isEmpty ? (
          <div className={styles.ledEmpty}>{emptyMessage}</div>
        ) : (
          <div className={styles.ledGrid} style={gridStyle}>
            <div className={cn(styles.ledCell, styles.ledAttrHead)}>
              {t("ledgerAttrHead", "属性")}
            </div>
            {visibleIds.map((id) => {
              const specimen = specimensById.get(id);
              if (!specimen) {
                return null;
              }
              const isPinned = pinnedSet.has(id);
              return (
                <div
                  className={cn(
                    styles.ledCell,
                    styles.ledSpecHead,
                    isPinned && styles.ledSpecHeadPinned,
                  )}
                  key={id}
                >
                  <div className={styles.ledSpecTitle}>
                    <span className={styles.ledSpecCode}>{specimen.code}</span>
                    <span className={styles.ledSpecName}>{specimen.name}</span>
                  </div>
                  <div className={styles.ledSpecTools}>
                    <button
                      data-i484-press="grain"
                      data-i484-focus="inset"
                      aria-label={t("ledgerPinnedAria", "{name} の列を固定", {
                        name: specimen.name,
                      })}
                      aria-pressed={isPinned}
                      className={cn(styles.ledIconBtn, isPinned && styles.ledIconBtnOn)}
                      onClick={() => togglePin(id)}
                      type="button"
                    >
                      <PushPin aria-hidden="true" size={12} weight="bold" />
                    </button>
                    <button
                      data-i484-press="grain"
                      data-i484-focus="inset"
                      aria-label={t("ledgerSwapAria", "{name} の列を次の列と入れ替え", {
                        name: specimen.name,
                      })}
                      className={styles.ledIconBtn}
                      disabled={visibleIds.length < 2}
                      onClick={() => swapNext(id)}
                      type="button"
                    >
                      <ArrowsLeftRight aria-hidden="true" size={12} weight="bold" />
                    </button>
                  </div>
                </div>
              );
            })}

            {renderedAttrs.map((attribute) => {
              const differs = diffRowIds.has(attribute.id);
              return (
                <Fragment key={attribute.id}>
                  <div className={cn(styles.ledCell, styles.ledAttrCell)}>{attribute.label}</div>
                  {visibleIds.map((id) => (
                    <div
                      className={cn(
                        styles.ledCell,
                        styles.ledValueCell,
                        differs && styles.ledDiffCell,
                        pinnedSet.has(id) && styles.ledPinnedCell,
                      )}
                      key={id}
                    >
                      {differs ? <span aria-hidden="true" className={styles.ledDiffMark} /> : null}
                      <span className={styles.ledValueText}>{attribute.values[id] ?? "—"}</span>
                    </div>
                  ))}
                </Fragment>
              );
            })}
          </div>
        )}
      </div>

      <div aria-live="polite" className={styles.ledReadout}>
        <span className={styles.ledReadoutItem}>
          {t("ledgerVisibleCount", "表示 {count} 列", { count: visibleIds.length })}
        </span>
        <span className={styles.ledReadoutItem}>
          {t("ledgerPinnedCount", "固定 {count} 列", { count: pinnedIds.length })}
        </span>
        <span className={styles.ledReadoutItem}>
          {t("ledgerDiffCount", "差分 {count} / {total} 行", {
            count: diffRowIds.size,
            total: resolvedAttributes.length,
          })}
        </span>
        <span className={styles.ledReadoutHint}>
          {t("ledgerReadoutHint", "固定列はフィルター除外でも残留")}
        </span>
      </div>
    </div>
  );
}
