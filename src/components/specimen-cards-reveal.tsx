import { ArrowsDownUp, CaretDown, CaretUp, Eye, EyeSlash, Lock } from "@phosphor-icons/react";
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { Fragment, useId, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./specimen-cards-reveal.module.css";

/* -------------------------------------------------------------------------- */
/* Shared helpers                                                             */
/* -------------------------------------------------------------------------- */

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function clampValue(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

/* ============================================================================
 * 1. ShutterRevealCard (#31)
 * ============================================================================ */
export interface ShutterRevealCardProps {
  ariaLabel?: string;
  children?: ReactNode;
  className?: string;
  closeAriaLabel?: string;
  code?: ReactNode;
  defaultOpen?: boolean;
  doorLabels?: readonly [ReactNode, ReactNode];
  foot?: ReactNode;
  meta?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  openAriaLabel?: string;
}

export function ShutterRevealCard({
  className,
  meta,
  code,
  foot,
  children,
  doorLabels,
  open,
  defaultOpen = false,
  onOpenChange,
  ariaLabel,
  openAriaLabel,
  closeAriaLabel,
}: ShutterRevealCardProps) {
  const t = useI484T();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;
  const leftLabel = doorLabels?.[0] ?? t("shutterDoorLeft", "左");
  const rightLabel = doorLabels?.[1] ?? t("shutterDoorRight", "右");
  const resolvedAriaLabel =
    ariaLabel ??
    (isOpen
      ? (closeAriaLabel ?? t("shutterCloseAria", "シャッターを閉じる"))
      : (openAriaLabel ?? t("shutterOpenAria", "シャッターを開いて内容を表示")));

  function toggle() {
    const next = !isOpen;
    if (open === undefined) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  }

  return (
    <div className={cn(styles.root, className)}>
      <button
        aria-expanded={isOpen ? "true" : "false"}
        aria-label={resolvedAriaLabel}
        className={styles.shutter}
        data-i484-focus="ring"
        data-i484-press="grain"
        data-open={isOpen ? "true" : "false"}
        onClick={toggle}
        type="button"
      >
        <span aria-hidden={isOpen ? undefined : "true"} className={styles.shutterSecret}>
          {meta ? <span className={styles.secretMeta}>{meta}</span> : null}
          {children !== undefined ? (
            <span className={styles.secretBody}>{children}</span>
          ) : code !== undefined ? (
            <span className={styles.secretCode}>{code}</span>
          ) : null}
          {foot ? (
            <span className={styles.secretFoot}>
              <span aria-hidden="true" className={styles.secretDot} />
              {foot}
            </span>
          ) : null}
        </span>

        <span aria-hidden="true" className={cn(styles.shutterDoor, styles.shutterDoorLeft)}>
          <span className={styles.doorRivets}>
            <span className={styles.doorRivet} />
            <span className={styles.doorRivet} />
          </span>
          <span className={styles.doorGrooves}>
            <span className={styles.doorGroove} />
            <span className={styles.doorGroove} />
            <span className={styles.doorGroove} />
          </span>
          <span className={styles.doorTag}>{leftLabel}</span>
        </span>

        <span aria-hidden="true" className={cn(styles.shutterDoor, styles.shutterDoorRight)}>
          <span className={styles.doorRivets}>
            <span className={styles.doorRivet} />
            <span className={styles.doorRivet} />
          </span>
          <span className={styles.doorGrooves}>
            <span className={styles.doorGroove} />
            <span className={styles.doorGroove} />
            <span className={styles.doorGroove} />
          </span>
          <span className={styles.doorTag}>{rightLabel}</span>
          <span className={styles.doorHandle}>
            <Lock aria-hidden="true" size={13} weight="bold" />
          </span>
        </span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 2. IndexPullCard (#34)
 * ============================================================================ */
export interface IndexPullCardSpec {
  label: string;
  value: string;
}

export interface IndexPullCardProps {
  className?: string;
  code?: string;
  defaultOpen?: boolean;
  gripLabel?: string;
  gripOpenLabel?: string;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  pullAriaLabel?: string;
  pushAriaLabel?: string;
  sleeveLabel?: string;
  specs?: readonly IndexPullCardSpec[];
  threshold?: number;
  title: string;
  travel?: number;
}

export function IndexPullCard({
  className,
  title,
  code,
  specs = [],
  open,
  defaultOpen = false,
  onOpenChange,
  gripLabel,
  gripOpenLabel,
  pullAriaLabel,
  pushAriaLabel,
  sleeveLabel,
  travel = 72,
  threshold,
}: IndexPullCardProps) {
  const t = useI484T();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [dragOffset, setDragOffset] = useState<number | null>(null);
  const suppressClickUntilRef = useRef(0);
  const pointerRef = useRef({
    id: -1,
    lastOffset: 0,
    moved: false,
    startOffset: 0,
    startY: 0,
  });
  const specsId = useId();
  const isOpen = open ?? internalOpen;
  const safeTravel = Math.max(1, travel);
  const pullThreshold = threshold ?? safeTravel / 2;

  function setOpen(next: boolean) {
    if (open === undefined) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    const startOffset = isOpen ? 0 : safeTravel;
    pointerRef.current = {
      id: event.pointerId,
      lastOffset: startOffset,
      moved: false,
      startOffset,
      startY: event.clientY,
    };
    setDragOffset(startOffset);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const pointer = pointerRef.current;
    if (pointer.id !== event.pointerId) {
      return;
    }
    const delta = event.clientY - pointer.startY;
    if (Math.abs(delta) > 4) {
      pointer.moved = true;
    }
    if (!pointer.moved) {
      return;
    }
    const next = clampValue(pointer.startOffset + delta, 0, safeTravel);
    pointer.lastOffset = next;
    setDragOffset(next);
  }

  function finishPointer(event: ReactPointerEvent<HTMLButtonElement>) {
    const pointer = pointerRef.current;
    if (pointer.id !== event.pointerId) {
      return;
    }
    pointer.id = -1;
    if (pointer.moved) {
      suppressClickUntilRef.current = performance.now() + 350;
      setOpen(pointer.lastOffset < pullThreshold);
    }
    setDragOffset(null);
  }

  function handlePointerCancel(event: ReactPointerEvent<HTMLButtonElement>) {
    const pointer = pointerRef.current;
    if (pointer.id !== event.pointerId) {
      return;
    }
    pointer.id = -1;
    setDragOffset(null);
  }

  function handleClick() {
    if (performance.now() < suppressClickUntilRef.current) {
      return;
    }
    if (pointerRef.current.id !== -1) {
      return;
    }
    setOpen(!isOpen);
  }

  const stageStyle = {
    "--index-pull-travel": `${safeTravel}px`,
    height: `${148 + safeTravel}px`,
  } as CSSProperties;
  const cardStyle: CSSProperties | undefined =
    dragOffset !== null ? { transform: `translateY(${dragOffset}px)` } : undefined;

  const resolvedGrip = isOpen
    ? (gripOpenLabel ?? t("indexPushIn", "戻す"))
    : (gripLabel ?? t("indexPullOut", "引き抜く"));
  const resolvedAriaLabel = isOpen
    ? (pushAriaLabel ?? t("indexPushAria", "索引カードをスリーブに戻す"))
    : (pullAriaLabel ?? t("indexPullAria", "索引カードを引き抜く"));

  return (
    <div className={cn(styles.root, styles.pullWrap, className)}>
      <div className={styles.pullStage} style={stageStyle}>
        <div
          className={styles.indexCard}
          data-dragging={dragOffset !== null ? "true" : "false"}
          data-open={isOpen ? "true" : "false"}
          style={cardStyle}
        >
          <button
            aria-controls={specsId}
            aria-expanded={isOpen ? "true" : "false"}
            aria-label={resolvedAriaLabel}
            className={styles.indexGrip}
            data-i484-focus="inset"
            onClick={handleClick}
            onPointerCancel={handlePointerCancel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishPointer}
            type="button"
          >
            <span aria-hidden="true" className={styles.indexGripLines}>
              <span />
              <span />
              <span />
            </span>
            <span className={styles.indexGripLabel}>{resolvedGrip}</span>
            <CaretUp aria-hidden="true" className={styles.indexGripIcon} size={12} weight="bold" />
          </button>

          <div className={styles.indexHead}>
            {code ? <span className={styles.indexCode}>{code}</span> : null}
            <strong className={styles.indexTitle}>{title}</strong>
          </div>

          <dl aria-hidden={isOpen ? undefined : "true"} className={styles.indexSpecs} id={specsId}>
            {specs.map((spec) => (
              <div key={spec.label}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div aria-hidden="true" className={styles.indexSleeve}>
          <span className={styles.sleeveSlot} />
          <span className={styles.sleeveCode}>
            {sleeveLabel ?? t("indexSleeveLabel", "スリーブ")}
          </span>
          <span className={styles.sleeveBars}>
            {Array.from({ length: 11 }, (_, index) => (
              <span
                className={cn(styles.sleeveBar, index % 4 === 0 && styles.sleeveBarWide)}
                key={`sleeve-bar-${String(index)}`}
              />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. TileShuffleGrid (#35)
 * ============================================================================ */
export type TileShuffleTone = "accent" | "surface" | "ink" | "mute";

export interface TileShuffleGridTile {
  hint?: string;
  id: string;
  label?: string;
  tone?: TileShuffleTone;
}

export interface TileShuffleGridProps {
  className?: string;
  defaultOrder?: readonly string[];
  label?: string;
  movesLabel?: string;
  onOrderChange?: (order: string[]) => void;
  order?: readonly string[];
  shuffleLabel?: string;
  tileLabel?: string;
  tiles: readonly TileShuffleGridTile[];
}

const TILE_SLOT_CLASSES = [
  styles.tileSlot0,
  styles.tileSlot1,
  styles.tileSlot2,
  styles.tileSlot3,
] as const;

function tileToneClass(tone: TileShuffleTone | undefined): string {
  if (tone === "accent") {
    return styles.tileToneAccent ?? "";
  }
  if (tone === "ink") {
    return styles.tileToneInk ?? "";
  }
  if (tone === "mute") {
    return styles.tileToneMute ?? "";
  }
  return styles.tileToneSurface ?? "";
}

function normalizeTileOrder(
  candidate: readonly string[] | undefined,
  tiles: readonly TileShuffleGridTile[],
): string[] {
  const ids = tiles.map((tile) => tile.id);
  const result: string[] = [];
  if (candidate) {
    for (const id of candidate) {
      if (ids.includes(id) && !result.includes(id)) {
        result.push(id);
      }
    }
  }
  for (const id of ids) {
    if (!result.includes(id)) {
      result.push(id);
    }
  }
  return result;
}

export function TileShuffleGrid({
  className,
  tiles,
  order,
  defaultOrder,
  onOrderChange,
  label,
  tileLabel,
  shuffleLabel,
  movesLabel,
}: TileShuffleGridProps) {
  const t = useI484T();
  const items = tiles.slice(0, 4);
  const normalizedControlled = order ? normalizeTileOrder(order, items) : undefined;
  const [internalOrder, setInternalOrder] = useState<string[]>(() =>
    normalizeTileOrder(defaultOrder, items),
  );
  const [moves, setMoves] = useState(0);
  const orderIds = normalizedControlled ?? normalizeTileOrder(internalOrder, items);
  const resolvedLabel = label ?? t("tileBoardAria", "タイル配置");
  const resolvedTileLabel = tileLabel ?? t("tileLabel", "粒");
  const resolvedShuffleLabel = shuffleLabel ?? t("tileShuffle", "並べ替え");
  const resolvedMovesLabel = movesLabel ?? t("tileMoves", "操作");

  function commitOrder(next: string[]) {
    if (order === undefined) {
      setInternalOrder(next);
    }
    onOrderChange?.(next);
  }

  function swapWithNext(tileId: string) {
    const count = orderIds.length;
    if (count < 2) {
      return;
    }
    const slot = orderIds.indexOf(tileId);
    if (slot === -1) {
      return;
    }
    const targetSlot = (slot + 1) % count;
    const next = [...orderIds];
    const current = next[slot];
    const target = next[targetSlot];
    if (current === undefined || target === undefined) {
      return;
    }
    next[slot] = target;
    next[targetSlot] = current;
    setMoves((value) => value + 1);
    commitOrder(next);
  }

  function shuffleAll() {
    if (orderIds.length < 2) {
      return;
    }
    const next = orderIds.toReversed();
    setMoves((value) => value + 1);
    commitOrder(next);
  }

  return (
    <fieldset aria-label={resolvedLabel} className={cn(styles.root, styles.tileWrap, className)}>
      <div className={styles.tileBoard}>
        {items.map((tile) => {
          const slot = Math.max(0, orderIds.indexOf(tile.id));
          const slotClass = TILE_SLOT_CLASSES[Math.min(3, slot)] ?? styles.tileSlot0;
          const display = tile.label ?? tile.id;
          return (
            <button
              aria-label={t("tileSwapAria", "タイル {label} を隣と入れ替える", {
                label: display,
              })}
              className={cn(styles.tile, slotClass, tileToneClass(tile.tone))}
              data-i484-focus="ring"
              data-i484-press="grain"
              key={tile.id}
              onClick={() => swapWithNext(tile.id)}
              type="button"
            >
              <span className={styles.tileTop}>
                <span>{resolvedTileLabel}</span>
                <span aria-hidden="true" className={styles.tileMark} />
              </span>
              <span className={styles.tileNum}>{display}</span>
              {tile.hint ? <span className={styles.tileFoot}>{tile.hint}</span> : null}
            </button>
          );
        })}
      </div>

      <div className={styles.tileControls}>
        <button
          data-i484-surface="grain"
          className={styles.actionBtn}
          data-i484-focus="ring"
          data-i484-press="grain"
          onClick={shuffleAll}
          type="button"
        >
          <ArrowsDownUp aria-hidden="true" size={14} weight="bold" />
          {resolvedShuffleLabel}
        </button>
        <span className={styles.tileMoves}>
          {resolvedMovesLabel} <span className={styles.tileMovesNum}>{pad2(moves)}</span>
        </span>
      </div>

      <output aria-live="polite" className={styles.tileOrder}>
        <span className={styles.tileOrderKey}>{t("tileOrder", "並び順")}</span>
        <span className={styles.tileOrderVal}>{orderIds.join(" · ")}</span>
      </output>
    </fieldset>
  );
}

/* ============================================================================
 * 4. SpecimenFoldCard (#36)
 * ============================================================================ */
export interface SpecimenFoldCardSpec {
  label: string;
  value: string;
}

export interface SpecimenFoldCardProps {
  ariaLabel?: string;
  badgeClosed?: string;
  badgeOpen?: string;
  className?: string;
  defaultOpen?: boolean;
  folderCode?: string;
  index?: string;
  kicker?: string;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  sheetKicker?: string;
  specs?: readonly SpecimenFoldCardSpec[];
  title: string;
}

export function SpecimenFoldCard({
  className,
  title,
  index,
  kicker,
  specs = [],
  folderCode,
  sheetKicker,
  open,
  defaultOpen = false,
  onOpenChange,
  badgeOpen,
  badgeClosed,
  ariaLabel,
}: SpecimenFoldCardProps) {
  const t = useI484T();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const bodyId = useId();
  const isOpen = open ?? internalOpen;

  function toggle() {
    const next = !isOpen;
    if (open === undefined) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  }

  return (
    <div
      className={cn(styles.root, styles.foldCard, className)}
      data-open={isOpen ? "true" : "false"}
    >
      <button
        aria-controls={bodyId}
        aria-expanded={isOpen ? "true" : "false"}
        aria-label={ariaLabel}
        className={styles.foldSummary}
        data-i484-focus="inset"
        data-i484-press="row"
        onClick={toggle}
        type="button"
      >
        {index ? <span className={styles.foldIndex}>{index}</span> : null}
        <span className={styles.foldSummaryText}>
          {kicker ? <span className={styles.foldKicker}>{kicker}</span> : null}
          <span className={styles.foldTitle}>{title}</span>
        </span>
        <span className={styles.foldSummaryMeta}>
          <span className={styles.foldBadge}>
            {isOpen
              ? (badgeOpen ?? t("foldOpenBadge", "展開"))
              : (badgeClosed ?? t("foldClosedBadge", "折りたたみ"))}
          </span>
          <CaretDown aria-hidden="true" className={styles.foldCaret} size={16} weight="bold" />
        </span>
      </button>

      <div aria-hidden={isOpen ? undefined : "true"} className={styles.foldCollapse} id={bodyId}>
        <div className={styles.foldCollapseInner}>
          <div className={styles.foldSheet}>
            <span aria-hidden="true" className={styles.foldCrease} />
            <div className={styles.foldSpecHead}>
              <span>{sheetKicker ?? t("foldSheetKicker", "仕様シート / 展開")}</span>
              {folderCode ? <span>{folderCode}</span> : null}
            </div>
            {specs.length > 0 ? (
              <dl className={styles.foldSpecs}>
                {specs.map((spec) => (
                  <div key={spec.label}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. SplitLensCard (#38)
 * ============================================================================ */
export interface SplitLensCardLayer {
  content: ReactNode;
  id: string;
  label: string;
}

export interface SplitLensCardProps {
  activeIndex?: number;
  ariaLabel?: string;
  className?: string;
  defaultIndex?: number;
  height?: number | string;
  layers: readonly SplitLensCardLayer[];
  onIndexChange?: (index: number) => void;
}

export function SplitLensCard({
  className,
  layers,
  defaultIndex = 0,
  activeIndex,
  onIndexChange,
  ariaLabel,
  height,
}: SplitLensCardProps) {
  const t = useI484T();
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [internalMode, setInternalMode] = useState(() =>
    layers.length > 0 ? clampValue(Math.round(defaultIndex), 0, layers.length - 1) : 0,
  );
  const [switched, setSwitched] = useState(false);

  if (layers.length === 0) {
    return null;
  }

  const mode = clampValue(activeIndex ?? internalMode, 0, layers.length - 1);
  const panelId = `${baseId}-panel`;
  const resolvedAriaLabel = ariaLabel ?? t("lensTabsAria", "表示レイヤー");

  function selectMode(next: number) {
    if (next === mode) {
      return;
    }
    if (activeIndex === undefined) {
      setInternalMode(next);
    }
    setSwitched(true);
    onIndexChange?.(next);
  }

  function handleTabKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight") {
      next = (index + 1) % layers.length;
    } else if (event.key === "ArrowLeft") {
      next = (index - 1 + layers.length) % layers.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = layers.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    selectMode(next);
    tabRefs.current[next]?.focus();
  }

  const bodyStyle: CSSProperties | undefined =
    height === undefined
      ? undefined
      : { height: typeof height === "number" ? `${height}px` : height };

  return (
    <div className={cn(styles.root, styles.lensCard, className)}>
      <div aria-label={resolvedAriaLabel} className={styles.lensTabs} role="tablist">
        {layers.map((layer, index) => {
          const selected = mode === index;
          return (
            <button
              aria-controls={panelId}
              aria-selected={selected ? "true" : "false"}
              className={styles.lensTab}
              data-i484-focus="inset"
              data-i484-press="row"
              data-selected={selected ? "true" : "false"}
              id={`${baseId}-tab-${String(index)}`}
              key={layer.id}
              onClick={() => selectMode(index)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              role="tab"
              tabIndex={selected ? 0 : -1}
              type="button"
            >
              <span aria-hidden="true" className={styles.lensTabIndex}>
                {pad2(index + 1)}
              </span>
              {layer.label}
            </button>
          );
        })}
      </div>

      <div
        aria-labelledby={`${baseId}-tab-${String(mode)}`}
        className={styles.lensBody}
        id={panelId}
        role="tabpanel"
        style={bodyStyle}
      >
        {layers.map((layer, index) => {
          const active = mode === index;
          return (
            <div
              aria-hidden={active ? undefined : "true"}
              className={cn(
                styles.lensLayer,
                active && styles.lensLayerActive,
                active && switched && styles.lensLayerWipe,
              )}
              data-layer={layer.id}
              key={layer.id}
            >
              {layer.content}
            </div>
          );
        })}
        {switched ? <span aria-hidden="true" className={styles.lensBar} key={mode} /> : null}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. RedactedBlockReveal (#40)
 * ============================================================================ */
export interface RedactedBlockRevealSegment {
  id: string;
  text: string;
}

export type RedactedBlockRevealPart = string | RedactedBlockRevealSegment;

export interface RedactedBlockRevealProps {
  className?: string;
  defaultRevealed?: readonly string[];
  hint?: string;
  kicker?: string;
  onRevealedChange?: (revealedIds: string[]) => void;
  parts: readonly RedactedBlockRevealPart[];
  revealed?: readonly string[];
  hideAllLabel?: string;
  revealAllLabel?: string;
  title?: string;
}

export function RedactedBlockReveal({
  className,
  parts,
  title,
  kicker,
  hint,
  revealed,
  defaultRevealed,
  onRevealedChange,
  revealAllLabel,
  hideAllLabel,
}: RedactedBlockRevealProps) {
  const t = useI484T();
  const segments = parts.filter(
    (part): part is RedactedBlockRevealSegment => typeof part !== "string",
  );
  const segmentIds = segments.map((segment) => segment.id);
  const [internalRevealed, setInternalRevealed] = useState<string[]>(() =>
    (defaultRevealed ?? []).filter((id) => segmentIds.includes(id)),
  );
  const [cascade, setCascade] = useState(false);

  const revealedSource = revealed ?? internalRevealed;
  const revealedSet = new Set(revealedSource.filter((id) => segmentIds.includes(id)));
  const revealedCount = revealedSet.size;
  const allRevealed = segments.length > 0 && revealedCount === segments.length;
  const redactedPositions = parts
    .map((part, index) => (typeof part === "string" ? -1 : index))
    .filter((index) => index >= 0);
  const redactedIndexByPart = new Map(
    redactedPositions.map((partIndex, order) => [partIndex, order] as const),
  );

  function commitRevealed(nextSet: Set<string>) {
    const nextIds = segmentIds.filter((id) => nextSet.has(id));
    if (revealed === undefined) {
      setInternalRevealed(nextIds);
    }
    onRevealedChange?.(nextIds);
  }

  function toggleOne(id: string) {
    const nextSet = new Set(revealedSet);
    if (nextSet.has(id)) {
      nextSet.delete(id);
    } else {
      nextSet.add(id);
    }
    setCascade(false);
    commitRevealed(nextSet);
  }

  function toggleAll() {
    const nextSet = new Set<string>(allRevealed ? [] : segmentIds);
    setCascade(true);
    commitRevealed(nextSet);
  }

  return (
    <div className={cn(styles.root, styles.redactCard, className)}>
      <div className={styles.redactHead}>
        {kicker ? <span className={styles.redactKicker}>{kicker}</span> : null}
        {title ? <span className={styles.redactTitle}>{title}</span> : null}
        <span className={styles.redactCount}>
          {t("redactCount", "{count} / {total} 解除", {
            count: revealedCount,
            total: segments.length,
          })}
        </span>
      </div>

      <p className={styles.redactPara}>
        {parts.map((part, index) => {
          if (typeof part === "string") {
            return <Fragment key={`text-${String(index)}`}>{part}</Fragment>;
          }
          const currentIndex = redactedIndexByPart.get(index) ?? 0;
          const isRevealed = revealedSet.has(part.id);
          const barStyle: CSSProperties | undefined = cascade
            ? { transitionDelay: `calc(var(--i484-cascade-step) * ${String(currentIndex)})` }
            : undefined;
          return (
            <button
              aria-label={
                isRevealed
                  ? t("redactHideOne", "{text} を黒塗りに戻す", { text: part.text })
                  : t("redactRevealOne", "黒塗りを解除して {text} を表示", { text: part.text })
              }
              className={styles.redactWord}
              data-i484-focus="ring"
              data-i484-press="row"
              data-revealed={isRevealed ? "true" : "false"}
              key={`redact-${part.id}`}
              onClick={() => toggleOne(part.id)}
              type="button"
            >
              <span className={styles.redactText}>{part.text}</span>
              <span aria-hidden="true" className={styles.redactBar} style={barStyle} />
            </button>
          );
        })}
      </p>

      <div className={styles.redactFoot}>
        <button
          data-i484-surface="grain"
          className={styles.actionBtn}
          data-i484-focus="ring"
          data-i484-press="grain"
          onClick={toggleAll}
          type="button"
        >
          {allRevealed ? (
            <EyeSlash aria-hidden="true" size={14} weight="bold" />
          ) : (
            <Eye aria-hidden="true" size={14} weight="bold" />
          )}
          {allRevealed
            ? (hideAllLabel ?? t("redactHideAll", "黒塗りに戻す"))
            : (revealAllLabel ?? t("redactRevealAll", "一括解除"))}
        </button>
        {hint ? <span className={styles.redactHint}>{hint}</span> : null}
      </div>
    </div>
  );
}
