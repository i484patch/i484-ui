import {
  ArrowLeft,
  ArrowRight,
  CaretDown,
  CheckCircle,
  ClipboardText,
  ClockCounterClockwise,
  Crosshair,
  GearSix,
  GridFour,
  House,
  MagnifyingGlass,
  Pen,
  PushPin,
  Ruler,
  Scissors,
  Selection,
  Stack,
} from "@phosphor-icons/react";
import { LayoutGroup, m, useReducedMotion } from "motion/react";
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { useEffect, useId, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./specimen-navigation-spatial.module.css";

/* -------------------------------------------------------------------------- */
/* Shared helpers                                                             */
/* -------------------------------------------------------------------------- */

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(Math.max(value, min), max);
}

function padNumber(value: number, length: number): string {
  return String(value).padStart(length, "0");
}

/* ============================================================================
 * 1. GrainDock (#21)
 * ============================================================================ */
export interface GrainDockItem {
  id: string;
  icon?: ReactNode;
  label: string;
}

export interface GrainDockProps {
  ariaLabel?: string;
  className?: string;
  defaultSelectedId?: string;
  items?: readonly GrainDockItem[];
  onSelectedChange?: (id: string) => void;
  selectedId?: string;
}

const DOCK_ICON_SIZE = 19;

function useDefaultDockItems(t: ReturnType<typeof useI484T>): readonly GrainDockItem[] {
  return [
    {
      id: "home",
      icon: <House aria-hidden="true" size={DOCK_ICON_SIZE} weight="bold" />,
      label: t("dockHome", "ホーム"),
    },
    {
      id: "stack",
      icon: <Stack aria-hidden="true" size={DOCK_ICON_SIZE} weight="bold" />,
      label: t("dockLibrary", "ライブラリ"),
    },
    {
      id: "search",
      icon: <MagnifyingGlass aria-hidden="true" size={DOCK_ICON_SIZE} weight="bold" />,
      label: t("dockSearch", "検索"),
    },
    {
      id: "ruler",
      icon: <Ruler aria-hidden="true" size={DOCK_ICON_SIZE} weight="bold" />,
      label: t("dockMeasure", "計測"),
    },
    {
      id: "settings",
      icon: <GearSix aria-hidden="true" size={DOCK_ICON_SIZE} weight="bold" />,
      label: t("dockSettings", "設定"),
    },
  ];
}

export function GrainDock({
  className,
  items,
  selectedId,
  defaultSelectedId,
  onSelectedChange,
  ariaLabel,
}: GrainDockProps) {
  const t = useI484T();
  const defaultItems = useDefaultDockItems(t);
  const resolvedItems = items ?? defaultItems;
  const [internalSelected, setInternalSelected] = useState<string | undefined>(defaultSelectedId);
  const activeId = selectedId ?? internalSelected ?? resolvedItems[0]?.id ?? "";
  const activeIndex = Math.max(
    0,
    resolvedItems.findIndex((item) => item.id === activeId),
  );
  const active = resolvedItems[activeIndex];

  function select(id: string) {
    if (selectedId === undefined) {
      setInternalSelected(id);
    }
    onSelectedChange?.(id);
  }

  return (
    <div className={cn(styles.root, styles.gdRoot, className)}>
      <div
        aria-label={ariaLabel ?? t("dockAria", "ドック")}
        className={styles.gdDock}
        role="toolbar"
      >
        {resolvedItems.map((item) => (
          <button
            data-i484-surface="grain"
            data-i484-press="row"
            data-i484-focus="ring"
            aria-label={item.label}
            aria-pressed={item.id === activeId}
            className={styles.gdTile}
            key={item.id}
            onClick={() => select(item.id)}
            title={item.label}
            type="button"
          >
            {item.icon ?? (
              <span aria-hidden="true" className={styles.gdFallback}>
                {item.label.slice(0, 1)}
              </span>
            )}
          </button>
        ))}
      </div>
      <div aria-live="polite" className={styles.gdReadout}>
        <span className={styles.gdCount}>
          {padNumber(activeIndex + 1, 2)} / {padNumber(resolvedItems.length, 2)}
        </span>
        <span className={styles.gdLabel}>{active?.label}</span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. SpecimenStack (#22)
 * ============================================================================ */
export interface SpecimenStackItem {
  code: string;
  depth?: string;
  grain?: string;
  id: string;
  name: string;
  origin?: string;
  variant?: number;
}

export interface SpecimenStackProps {
  ariaLabel?: string;
  className?: string;
  hint?: string;
  nextLabel?: string;
  onAdvance?: (item: SpecimenStackItem) => void;
  specimens?: readonly SpecimenStackItem[];
}

interface ExitingSpecimen {
  dir: "left" | "right";
  item: SpecimenStackItem;
  key: number;
  startDx: number;
}

const SWIPE_THRESHOLD = 56;

function SpecimenCardBody({
  specimen,
  index,
  total,
  originLabel,
  depthLabel,
  grainLabel,
}: {
  specimen: SpecimenStackItem;
  index: number;
  total: number;
  originLabel: string;
  depthLabel: string;
  grainLabel: string;
}) {
  const variant = Math.abs(Math.trunc(specimen.variant ?? index)) % 4;
  return (
    <>
      <span className={styles.ssCardHead}>
        <span className={styles.ssCode}>{specimen.code}</span>
        <span className={styles.ssCounter}>
          {padNumber(index + 1, 2)} / {padNumber(total, 2)}
        </span>
      </span>
      <span className={styles.ssCardMain}>
        <span aria-hidden="true" className={styles.ssSwatch} data-variant={variant}>
          <span className={styles.ssSwatchA} />
          <span className={styles.ssSwatchB} />
        </span>
        <span className={styles.ssNameBlock}>
          <span className={styles.ssName}>{specimen.name}</span>
          {specimen.origin ? (
            <span className={styles.ssMeta}>
              {originLabel} {specimen.origin}
            </span>
          ) : null}
          {specimen.depth ? (
            <span className={styles.ssMeta}>
              {depthLabel} {specimen.depth}
            </span>
          ) : null}
        </span>
      </span>
      {specimen.grain ? (
        <span className={styles.ssCardFoot}>
          <span>
            {grainLabel} {specimen.grain}
          </span>
          <span aria-hidden="true" className={styles.ssFootMark} />
        </span>
      ) : null}
    </>
  );
}

function useDefaultSpecimens(t: ReturnType<typeof useI484T>): readonly SpecimenStackItem[] {
  return [
    {
      id: "granite",
      code: "SP-01",
      name: t("specimenGranite", "花崗岩"),
      origin: t("specimenOriginKofu", "甲府"),
      depth: "12.4 m",
      grain: "2.4 mm",
      variant: 0,
    },
    {
      id: "sandstone",
      code: "SP-02",
      name: t("specimenSandstone", "砂岩"),
      origin: t("specimenOriginSado", "佐渡"),
      depth: "08.1 m",
      grain: "1.1 mm",
      variant: 1,
    },
    {
      id: "shale",
      code: "SP-03",
      name: t("specimenShale", "頁岩"),
      origin: t("specimenOriginChoshi", "銚子"),
      depth: "05.6 m",
      grain: "0.3 mm",
      variant: 2,
    },
    {
      id: "limestone",
      code: "SP-04",
      name: t("specimenLimestone", "石灰岩"),
      origin: t("specimenOriginMino", "美濃"),
      depth: "21.0 m",
      grain: "1.8 mm",
      variant: 3,
    },
  ];
}

export function SpecimenStack({
  className,
  specimens,
  onAdvance,
  ariaLabel,
  nextLabel,
  hint,
}: SpecimenStackProps) {
  const t = useI484T();
  const defaultSpecimens = useDefaultSpecimens(t);
  const deck = specimens ?? defaultSpecimens;
  const [cards, setCards] = useState<SpecimenStackItem[]>(() => [...deck]);
  const [exiting, setExiting] = useState<ExitingSpecimen | null>(null);
  const [dragging, setDragging] = useState(false);
  const [dragDx, setDragDx] = useState(0);
  const dragRef = useRef<{ pointerId: number; startX: number; currentX: number } | null>(null);
  const exitToken = useRef(0);
  const topCard = cards[0];
  const resolvedAriaLabel = ariaLabel ?? t("stackAria", "標本カード束");

  useEffect(() => {
    if (!exiting) {
      return undefined;
    }
    const timer = window.setTimeout(() => setExiting(null), 320);
    return () => window.clearTimeout(timer);
  }, [exiting]);

  function advance(dir: "left" | "right", startDx: number) {
    if (!topCard || exiting) {
      return;
    }
    exitToken.current += 1;
    setExiting({ item: topCard, dir, startDx, key: exitToken.current });
    setCards((previous) => {
      const [first, ...rest] = previous;
      return first ? [...rest, first] : previous;
    });
    onAdvance?.(topCard);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (exiting || !topCard || event.button !== 0) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, currentX: 0 };
    setDragging(true);
    setDragDx(0);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    drag.currentX = event.clientX - drag.startX;
    setDragDx(drag.currentX);
  }

  function endDrag(event: ReactPointerEvent<HTMLButtonElement>, commit: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    dragRef.current = null;
    setDragging(false);
    setDragDx(0);
    if (!commit) {
      return;
    }
    if (Math.abs(drag.currentX) >= SWIPE_THRESHOLD) {
      advance(drag.currentX > 0 ? "right" : "left", drag.currentX);
      return;
    }
    if (Math.abs(drag.currentX) < 6) {
      advance("right", 0);
    }
  }

  function handleCardKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      advance("right", 0);
    }
  }

  const topIndex = Math.max(
    0,
    deck.findIndex((item) => item.id === topCard?.id),
  );
  const topSpecimenIndex = (specimen: SpecimenStackItem) =>
    Math.max(
      0,
      deck.findIndex((item) => item.id === specimen.id),
    );

  const originLabel = t("stackOrigin", "産地");
  const depthLabel = t("stackDepth", "深度");
  const grainLabel = t("stackGrain", "粒径");

  return (
    <div className={cn(styles.root, styles.ssRoot, className)}>
      <section aria-label={resolvedAriaLabel} className={styles.ssStack}>
        {cards.map((specimen, position) => {
          const isTop = position === 0;
          const draggingTop = isTop && dragging;
          return (
            <button
              data-i484-focus="ring"
              aria-hidden={!isTop ? "true" : undefined}
              className={cn(styles.ssCard, draggingTop && styles.ssDragging)}
              data-top={isTop ? "true" : "false"}
              key={specimen.id}
              onKeyDown={isTop ? handleCardKeyDown : undefined}
              onPointerCancel={isTop ? (event) => endDrag(event, false) : undefined}
              onPointerDown={isTop ? handlePointerDown : undefined}
              onPointerMove={isTop ? handlePointerMove : undefined}
              onPointerUp={isTop ? (event) => endDrag(event, true) : undefined}
              style={
                draggingTop
                  ? ({
                      "--pos": position,
                      zIndex: cards.length - position,
                      transform: `translate3d(${dragDx}px, 0, 0)`,
                    } as CSSProperties)
                  : ({ "--pos": position, zIndex: cards.length - position } as CSSProperties)
              }
              tabIndex={isTop ? 0 : -1}
              type="button"
            >
              <SpecimenCardBody
                depthLabel={depthLabel}
                grainLabel={grainLabel}
                index={topSpecimenIndex(specimen)}
                originLabel={originLabel}
                specimen={specimen}
                total={deck.length}
              />
            </button>
          );
        })}
        {deck.length === 0 ? (
          <p className={styles.ssEmpty}>{t("stackEmpty", "標本がありません")}</p>
        ) : null}
        {exiting ? (
          <div
            aria-hidden="true"
            className={styles.ssExit}
            data-dir={exiting.dir}
            key={exiting.key}
            onAnimationEnd={() => setExiting(null)}
            style={{ "--ss-start-x": `${exiting.startDx}px` } as CSSProperties}
          >
            <SpecimenCardBody
              depthLabel={depthLabel}
              grainLabel={grainLabel}
              index={topSpecimenIndex(exiting.item)}
              originLabel={originLabel}
              specimen={exiting.item}
              total={deck.length}
            />
          </div>
        ) : null}
      </section>
      <div className={styles.ssControls}>
        <span aria-live="polite" className={styles.ssReadout}>
          {padNumber(topIndex + 1, 2)} / {padNumber(Math.max(deck.length, 1), 2)}
        </span>
        <span className={styles.ssHint}>{hint ?? t("stackHint", "ドラッグで送る")}</span>
        <button
          data-i484-press="grain"
          data-i484-focus="ring"
          className={styles.ssNext}
          disabled={exiting !== null || !topCard}
          onClick={() => advance("right", 0)}
          type="button"
        >
          {nextLabel ?? t("stackNext", "次へ")}
          <ArrowRight aria-hidden="true" size={14} weight="bold" />
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. SnapPinRail (#24)
 * ============================================================================ */
export interface SnapPinRailItem {
  icon?: ReactNode;
  id: string;
  label: string;
  pinned?: boolean;
}

export interface SnapPinRailProps {
  ariaLabel?: string;
  className?: string;
  defaultSelectedId?: string;
  items?: readonly SnapPinRailItem[];
  leftTitle?: string;
  moveLeftLabel?: string;
  moveRightLabel?: string;
  onItemsChange?: (items: SnapPinRailItem[]) => void;
  onSelectedChange?: (id: string) => void;
  pinLabel?: string;
  pinAriaLabel?: string;
  pinnedTagLabel?: string;
  rightTitle?: string;
  selectedId?: string;
  unpinAriaLabel?: string;
  unpinLabel?: string;
}

const PIN_ICON_SIZE = 17;
const PIN_GLIDE_EASE: [number, number, number, number] = [0.2, 0.9, 0.3, 1];

function useDefaultPinItems(t: ReturnType<typeof useI484T>): readonly SnapPinRailItem[] {
  return [
    {
      id: "grid",
      label: t("pinToolGrid", "グリッド"),
      pinned: true,
      icon: <GridFour aria-hidden="true" size={PIN_ICON_SIZE} weight="bold" />,
    },
    {
      id: "snap",
      label: t("pinToolSnap", "吸着"),
      pinned: false,
      icon: <Selection aria-hidden="true" size={PIN_ICON_SIZE} weight="bold" />,
    },
    {
      id: "ruler",
      label: t("pinToolRuler", "定規"),
      pinned: false,
      icon: <Ruler aria-hidden="true" size={PIN_ICON_SIZE} weight="bold" />,
    },
    {
      id: "guide",
      label: t("pinToolGuide", "ガイド"),
      pinned: false,
      icon: <Crosshair aria-hidden="true" size={PIN_ICON_SIZE} weight="bold" />,
    },
    {
      id: "zoom",
      label: t("pinToolZoom", "拡大"),
      pinned: false,
      icon: <MagnifyingGlass aria-hidden="true" size={PIN_ICON_SIZE} weight="bold" />,
    },
  ];
}

function orderPinItems(items: readonly SnapPinRailItem[]): SnapPinRailItem[] {
  return [...items.filter((item) => item.pinned), ...items.filter((item) => !item.pinned)];
}

export function SnapPinRail({
  className,
  items,
  selectedId,
  defaultSelectedId,
  onSelectedChange,
  onItemsChange,
  ariaLabel,
  moveLeftLabel,
  moveRightLabel,
  leftTitle,
  rightTitle,
  pinLabel,
  unpinLabel,
  pinAriaLabel,
  unpinAriaLabel,
  pinnedTagLabel,
}: SnapPinRailProps) {
  const t = useI484T();
  const defaultItems = useDefaultPinItems(t);
  const [grains, setGrains] = useState<SnapPinRailItem[]>(() =>
    orderPinItems((items ?? defaultItems).map((item) => ({ ...item }))),
  );
  const [internalSelected, setInternalSelected] = useState<string | undefined>(defaultSelectedId);
  const reduceMotion = useReducedMotion();
  const ordered = orderPinItems(grains);
  const resolvedSelectedId =
    selectedId ??
    internalSelected ??
    (ordered.some((item) => item.id === "snap") ? "snap" : ordered[0]?.id);
  const selectedIndex = ordered.findIndex((item) => item.id === resolvedSelectedId);
  const selected = ordered[selectedIndex] ?? ordered[0];
  const pinnedGrains = ordered.filter((item) => item.pinned);
  const looseGrains = ordered.filter((item) => !item.pinned);
  const canLeft = selectedIndex > 0 && ordered[selectedIndex - 1]?.pinned === selected?.pinned;
  const canRight =
    selectedIndex >= 0 &&
    selectedIndex < ordered.length - 1 &&
    ordered[selectedIndex + 1]?.pinned === selected?.pinned;
  const layoutTransition = reduceMotion
    ? { duration: 0 }
    : { type: "tween" as const, duration: 0.22, ease: PIN_GLIDE_EASE };

  function commitGrains(next: SnapPinRailItem[]) {
    const orderedNext = orderPinItems(next);
    setGrains(orderedNext);
    onItemsChange?.(orderedNext);
  }

  function select(id: string) {
    if (selectedId === undefined) {
      setInternalSelected(id);
    }
    onSelectedChange?.(id);
  }

  function moveSelected(delta: -1 | 1) {
    if (selectedIndex < 0 || !selected) {
      return;
    }
    const targetIndex = selectedIndex + delta;
    const target = ordered[targetIndex];
    if (!target || target.pinned !== selected.pinned) {
      return;
    }
    const next = [...ordered];
    next[selectedIndex] = target;
    next[targetIndex] = selected;
    commitGrains(next);
  }

  function togglePin() {
    if (!selected) {
      return;
    }
    commitGrains(
      ordered.map((item) => (item.id === selected.id ? { ...item, pinned: !item.pinned } : item)),
    );
  }

  const renderGrain = (item: SnapPinRailItem) => (
    <m.button
      aria-label={item.label}
      aria-pressed={item.id === selected?.id}
      className={styles.spGrain}
      data-pinned={item.pinned ? "true" : "false"}
      key={item.id}
      layout
      onClick={() => select(item.id)}
      title={item.label}
      transition={layoutTransition}
      type="button"
    >
      {item.icon ?? (
        <span aria-hidden="true" className={styles.spFallback}>
          {item.label.slice(0, 1)}
        </span>
      )}
    </m.button>
  );

  return (
    <div className={cn(styles.root, styles.spRoot, className)}>
      <LayoutGroup>
        <div
          aria-label={ariaLabel ?? t("pinRailAria", "ピン留めツール")}
          className={styles.spRail}
          role="toolbar"
        >
          {pinnedGrains.map(renderGrain)}
          {pinnedGrains.length > 0 && looseGrains.length > 0 ? (
            <m.span
              aria-hidden="true"
              className={styles.spDivider}
              layout
              transition={layoutTransition}
            />
          ) : null}
          {looseGrains.map(renderGrain)}
        </div>
      </LayoutGroup>
      <div className={styles.spControls}>
        <span className={styles.spSelected}>
          <span aria-hidden="true" className={styles.spSelectedIcon}>
            {selected?.icon}
          </span>
          <span className={styles.spSelectedName}>{selected?.label}</span>
          {selected?.pinned ? (
            <span className={styles.spPinnedTag}>
              {pinnedTagLabel ?? t("pinPinnedTag", "ピン")}
            </span>
          ) : null}
        </span>
        <button
          data-i484-surface="grain"
          data-i484-press="grain"
          data-i484-focus="ring"
          aria-label={moveLeftLabel ?? t("pinMoveLeft", "左へ移動")}
          className={styles.iconBtn}
          disabled={!canLeft}
          onClick={() => moveSelected(-1)}
          title={leftTitle ?? t("pinMoveLeftTitle", "左へ")}
          type="button"
        >
          <ArrowLeft aria-hidden="true" size={14} weight="bold" />
        </button>
        <button
          data-i484-surface="grain"
          data-i484-press="grain"
          data-i484-focus="ring"
          aria-label={moveRightLabel ?? t("pinMoveRight", "右へ移動")}
          className={styles.iconBtn}
          disabled={!canRight}
          onClick={() => moveSelected(1)}
          title={rightTitle ?? t("pinMoveRightTitle", "右へ")}
          type="button"
        >
          <ArrowRight aria-hidden="true" size={14} weight="bold" />
        </button>
        <button
          data-i484-surface="grain"
          data-i484-press="grain"
          data-i484-focus="ring"
          aria-label={
            selected?.pinned
              ? (unpinAriaLabel ?? t("pinUnpinAria", "ピンを外す"))
              : (pinAriaLabel ?? t("pinPinAria", "ピン留め"))
          }
          aria-pressed={selected?.pinned ?? false}
          className={cn(styles.iconBtn, styles.spPinBtn)}
          onClick={togglePin}
          type="button"
        >
          <PushPin aria-hidden="true" size={13} weight="bold" />
          <span>
            {selected?.pinned
              ? (unpinLabel ?? t("pinUnpinLabel", "解除"))
              : (pinLabel ?? t("pinPinLabel", "ピン"))}
          </span>
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. LayerTabStack (#25)
 * ============================================================================ */
export interface LayerTabStackRow {
  label: string;
  value: string;
}

export interface LayerTabStackFolder {
  code: string;
  icon?: ReactNode;
  id: string;
  label: string;
  rows: readonly LayerTabStackRow[];
}

export interface LayerTabStackProps {
  activeId?: string;
  ariaLabel?: string;
  className?: string;
  countLabel?: (count: number) => string;
  defaultActiveId?: string;
  folders?: readonly LayerTabStackFolder[];
  onActiveChange?: (id: string) => void;
}

const LAYER_ICON_SIZE = 14;

function useDefaultFolders(t: ReturnType<typeof useI484T>): readonly LayerTabStackFolder[] {
  return [
    {
      id: "spec",
      code: "01",
      label: t("layerSpec", "仕様"),
      icon: <ClipboardText aria-hidden="true" size={LAYER_ICON_SIZE} weight="bold" />,
      rows: [
        { label: t("layerSpecSize", "寸法"), value: "240 × 160" },
        { label: t("layerSpecMaterial", "材質"), value: "真鍮 1.2mm" },
        { label: t("layerSpecSheets", "枚数"), value: "04 枚" },
      ],
    },
    {
      id: "history",
      code: "02",
      label: t("layerHistory", "履歴"),
      icon: <ClockCounterClockwise aria-hidden="true" size={LAYER_ICON_SIZE} weight="bold" />,
      rows: [
        { label: "Rev.03", value: "2026-11-08" },
        { label: "Rev.02", value: "2026-10-21" },
        { label: "Rev.01", value: "2026-09-30" },
      ],
    },
    {
      id: "inspect",
      code: "03",
      label: t("layerInspect", "検査"),
      icon: <CheckCircle aria-hidden="true" size={LAYER_ICON_SIZE} weight="bold" />,
      rows: [
        { label: t("layerInspectTolerance", "寸法公差"), value: "±0.05 mm" },
        { label: t("layerInspectChamfer", "面取り"), value: "C0.5" },
        { label: t("layerInspectPass", "合格"), value: "3 / 3" },
      ],
    },
  ];
}

function normalizeFolderStack(
  stack: readonly string[],
  folders: readonly LayerTabStackFolder[],
): string[] {
  const ids = folders.map((folder) => folder.id);
  const result: string[] = [];
  for (const id of stack) {
    if (ids.includes(id) && !result.includes(id)) {
      result.push(id);
    }
  }
  for (const id of ids) {
    if (!result.includes(id)) {
      result.push(id);
    }
  }
  return result;
}

export function LayerTabStack({
  className,
  folders,
  activeId,
  defaultActiveId,
  onActiveChange,
  ariaLabel,
  countLabel,
}: LayerTabStackProps) {
  const t = useI484T();
  const defaultFolders = useDefaultFolders(t);
  const resolvedFolders = folders ?? defaultFolders;
  const [stack, setStack] = useState<string[]>(() =>
    normalizeFolderStack(
      defaultActiveId
        ? [defaultActiveId, ...resolvedFolders.map((folder) => folder.id)]
        : resolvedFolders.map((folder) => folder.id),
      resolvedFolders,
    ),
  );
  const normalizedStack = normalizeFolderStack(stack, resolvedFolders);
  const firstId = normalizedStack[0] ?? "";
  const effectiveActive =
    activeId && resolvedFolders.some((folder) => folder.id === activeId) ? activeId : firstId;
  const displayStack = [effectiveActive, ...normalizedStack.filter((id) => id !== effectiveActive)];
  const resolvedCountLabel =
    countLabel ?? ((count: number) => t("layerCount", "{count}項目", { count }));
  const maxDepth = Math.max(resolvedFolders.length - 1, 0);

  function bringToFront(id: string) {
    setStack((previous) => [id, ...previous.filter((item) => item !== id)]);
    if (id !== effectiveActive) {
      onActiveChange?.(id);
    }
  }

  return (
    <div className={cn(styles.root, styles.ltRoot, className)}>
      <section
        aria-label={ariaLabel ?? t("layerTabsAria", "フォルダ切替")}
        className={styles.ltTabs}
      >
        {resolvedFolders.map((folder) => (
          <button
            data-i484-press="row"
            data-i484-focus="ring"
            aria-pressed={folder.id === effectiveActive}
            className={styles.ltTab}
            key={folder.id}
            onClick={() => bringToFront(folder.id)}
            type="button"
          >
            <span className={styles.ltTabCode}>{folder.code}</span>
            <span>{folder.label}</span>
          </button>
        ))}
      </section>
      <div className={styles.ltStack}>
        {resolvedFolders.map((folder) => {
          const isActive = folder.id === effectiveActive;
          const depth = clampNumber(displayStack.indexOf(folder.id), 0, maxDepth);
          return (
            <div
              aria-hidden={!isActive ? "true" : undefined}
              className={styles.ltSheet}
              data-active={isActive ? "true" : "false"}
              key={folder.id}
              style={{ "--depth": depth, zIndex: maxDepth + 1 - depth } as CSSProperties}
            >
              <div className={styles.ltSheetHead}>
                <span className={styles.ltSheetTitle}>
                  {folder.icon}
                  <span>
                    {folder.code} {folder.label}
                  </span>
                </span>
                <span className={styles.ltSheetCount}>
                  {resolvedCountLabel(folder.rows.length)}
                </span>
              </div>
              <dl className={styles.ltRows}>
                {folder.rows.map((row) => (
                  <div className={styles.ltRow} key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. MiniMapViewport (#26)
 * ============================================================================ */
export interface MiniMapPosition {
  x: number;
  y: number;
}

export interface MiniMapViewportProps {
  ariaLabel?: string;
  className?: string;
  defaultPosition?: MiniMapPosition;
  onPositionChange?: (position: MiniMapPosition) => void;
  position?: MiniMapPosition;
  readoutAriaLabel?: string;
  step?: number;
  xMax?: number;
  yMax?: number;
}

const MM_V_LINES = Array.from({ length: 13 }, (_, index) => index);
const MM_H_LINES = Array.from({ length: 9 }, (_, index) => index);
const MM_BLOCKS = [
  { id: "a", left: 10, top: 12, width: 24, height: 22, label: "A" },
  { id: "b", left: 42, top: 8, width: 18, height: 30, label: "B" },
  { id: "c", left: 68, top: 18, width: 22, height: 20, label: "C" },
  { id: "d", left: 16, top: 52, width: 30, height: 26, label: "D" },
  { id: "e", left: 56, top: 56, width: 30, height: 24, label: "E" },
] as const;

function clampFraction(value: number): number {
  return clampNumber(value, 0, 1);
}

export function MiniMapViewport({
  className,
  position,
  defaultPosition,
  onPositionChange,
  ariaLabel,
  readoutAriaLabel,
  xMax = 160,
  yMax = 100,
  step = 0.06,
}: MiniMapViewportProps) {
  const t = useI484T();
  const [internalPos, setInternalPos] = useState<MiniMapPosition>(() => ({
    x: clampFraction(defaultPosition?.x ?? 0.34),
    y: clampFraction(defaultPosition?.y ?? 0.28),
  }));
  const [panning, setPanning] = useState(false);
  const mapRef = useRef<HTMLButtonElement>(null);
  const panRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
    width: number;
    height: number;
  } | null>(null);
  const miniRef = useRef<{
    pointerId: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const miniElRef = useRef<HTMLSpanElement>(null);

  const pos: MiniMapPosition = {
    x: clampFraction(position?.x ?? internalPos.x),
    y: clampFraction(position?.y ?? internalPos.y),
  };
  const stepSize = Number.isFinite(step) && step > 0 ? step : 0.06;

  function updatePos(next: MiniMapPosition, current: MiniMapPosition) {
    const clamped = { x: clampFraction(next.x), y: clampFraction(next.y) };
    if (clamped.x === current.x && clamped.y === current.y) {
      return;
    }
    if (position === undefined) {
      setInternalPos(clamped);
    }
    onPositionChange?.(clamped);
  }

  function handleMapPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    const target = event.target;
    if (target instanceof Element && target.closest("[data-mm-mini='true']")) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    panRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      baseX: pos.x,
      baseY: pos.y,
      width: Math.max(rect.width, 1),
      height: Math.max(rect.height, 1),
    };
    setPanning(true);
  }

  function handleMapPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const pan = panRef.current;
    if (!pan || pan.pointerId !== event.pointerId) {
      return;
    }
    const dx = event.clientX - pan.startX;
    const dy = event.clientY - pan.startY;
    updatePos(
      {
        x: clampFraction(pan.baseX - dx / (pan.width * 0.8)),
        y: clampFraction(pan.baseY - dy / (pan.height * 0.8)),
      },
      pos,
    );
  }

  function endPan(event: ReactPointerEvent<HTMLButtonElement>) {
    const pan = panRef.current;
    if (!pan || pan.pointerId !== event.pointerId) {
      return;
    }
    panRef.current = null;
    setPanning(false);
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    }
  }

  function handleMiniPointerDown(event: ReactPointerEvent<HTMLSpanElement>) {
    event.stopPropagation();
    const mini = miniElRef.current;
    if (!mini) {
      return;
    }
    const rect = mini.getBoundingClientRect();
    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    const fractionX = clampFraction((event.clientX - rect.left) / width);
    const fractionY = clampFraction((event.clientY - rect.top) / height);
    const onViewport =
      event.target instanceof Element && Boolean(event.target.closest("[data-mm-viewport='true']"));
    const centerX = pos.x * 0.66 + 0.17;
    const centerY = pos.y * 0.58 + 0.21;
    const offsetX = onViewport ? fractionX - centerX : 0;
    const offsetY = onViewport ? fractionY - centerY : 0;
    event.currentTarget.setPointerCapture(event.pointerId);
    miniRef.current = { pointerId: event.pointerId, offsetX, offsetY };
    updatePos(
      {
        x: clampFraction((fractionX - offsetX - 0.17) / 0.66),
        y: clampFraction((fractionY - offsetY - 0.21) / 0.58),
      },
      pos,
    );
  }

  function handleMiniPointerMove(event: ReactPointerEvent<HTMLSpanElement>) {
    const mini = miniRef.current;
    if (!mini || mini.pointerId !== event.pointerId) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    const fractionX = clampFraction((event.clientX - rect.left) / width);
    const fractionY = clampFraction((event.clientY - rect.top) / height);
    updatePos(
      {
        x: clampFraction((fractionX - mini.offsetX - 0.17) / 0.66),
        y: clampFraction((fractionY - mini.offsetY - 0.21) / 0.58),
      },
      pos,
    );
  }

  function endMini(event: ReactPointerEvent<HTMLSpanElement>) {
    const mini = miniRef.current;
    if (!mini || mini.pointerId !== event.pointerId) {
      return;
    }
    miniRef.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    }
  }

  function handleMapKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    let dx = 0;
    let dy = 0;
    if (event.key === "ArrowLeft") {
      dx = -stepSize;
    } else if (event.key === "ArrowRight") {
      dx = stepSize;
    } else if (event.key === "ArrowUp") {
      dy = -stepSize;
    } else if (event.key === "ArrowDown") {
      dy = stepSize;
    } else {
      return;
    }
    event.preventDefault();
    updatePos({ x: pos.x + dx, y: pos.y + dy }, pos);
  }

  const xText = padNumber(Math.round(pos.x * xMax), 3);
  const yText = padNumber(Math.round(pos.y * yMax), 3);

  return (
    <button
      data-i484-focus="ring"
      aria-label={ariaLabel ?? t("miniMapAria", "ミニマップ。ドラッグまたは矢印キーで移動")}
      className={cn(styles.root, styles.mmMap, className)}
      data-panning={panning ? "true" : "false"}
      onKeyDown={handleMapKeyDown}
      onPointerCancel={endPan}
      onPointerDown={handleMapPointerDown}
      onPointerMove={handleMapPointerMove}
      onPointerUp={endPan}
      ref={mapRef}
      style={{ "--mm-x": pos.x, "--mm-y": pos.y } as CSSProperties}
      type="button"
    >
      <span aria-hidden="true" className={styles.mmWorld}>
        {MM_V_LINES.map((line) => (
          <span
            className={styles.mmGridV}
            data-major={line % 3 === 0 ? "true" : "false"}
            key={`v-${line}`}
            style={{ left: `${(line / (MM_V_LINES.length - 1)) * 100}%` }}
          />
        ))}
        {MM_H_LINES.map((line) => (
          <span
            className={styles.mmGridH}
            data-major={line % 2 === 0 ? "true" : "false"}
            key={`h-${line}`}
            style={{ top: `${(line / (MM_H_LINES.length - 1)) * 100}%` }}
          />
        ))}
        {MM_BLOCKS.map((block) => (
          <span
            className={styles.mmBlock}
            data-accent={block.id === "e" ? "true" : "false"}
            key={block.id}
            style={{
              left: `${block.left}%`,
              top: `${block.top}%`,
              width: `${block.width}%`,
              height: `${block.height}%`,
            }}
          >
            <span className={styles.mmBlockLabel}>{block.label}</span>
          </span>
        ))}
      </span>
      <output
        aria-label={readoutAriaLabel ?? t("miniMapReadout", "ビューポート座標")}
        className={styles.mmHud}
      >
        <span className={styles.mmAxis}>X</span>
        <span className={styles.mmNum}>{xText}</span>
        <span className={styles.mmAxis}>Y</span>
        <span className={styles.mmNum}>{yText}</span>
      </output>
      <span
        aria-hidden="true"
        className={styles.mmMini}
        data-mm-mini="true"
        onLostPointerCapture={() => {
          miniRef.current = null;
        }}
        onPointerCancel={endMini}
        onPointerDown={handleMiniPointerDown}
        onPointerMove={handleMiniPointerMove}
        onPointerUp={endMini}
        ref={miniElRef}
      >
        <span className={styles.mmMiniGridV} style={{ left: "33%" }} />
        <span className={styles.mmMiniGridV} style={{ left: "66%" }} />
        <span className={styles.mmMiniGridH} style={{ top: "50%" }} />
        <span
          className={styles.mmMiniBlock}
          style={{ left: "12%", top: "14%", width: "26%", height: "28%" }}
        />
        <span
          className={styles.mmMiniBlock}
          style={{ left: "56%", top: "52%", width: "28%", height: "30%" }}
        />
        <span
          className={styles.mmViewport}
          data-mm-viewport="true"
          style={{ left: `${pos.x * 66}%`, top: `${pos.y * 58}%` }}
        />
      </span>
    </button>
  );
}

/* ============================================================================
 * 6. DrawerTrayShelf (#27)
 * ============================================================================ */
export interface DrawerTrayShelfTool {
  icon?: ReactNode;
  id: string;
  label: string;
}

export interface DrawerTrayShelfProps {
  className?: string;
  defaultOpen?: boolean;
  defaultToolId?: string;
  onOpenChange?: (open: boolean) => void;
  onToolChange?: (id: string) => void;
  open?: boolean;
  title?: string;
  toolId?: string;
  tools?: readonly DrawerTrayShelfTool[];
}

const TRAY_ICON_SIZE = 18;

function useDefaultTrayTools(t: ReturnType<typeof useI484T>): readonly DrawerTrayShelfTool[] {
  return [
    {
      id: "ruler",
      label: t("trayToolRuler", "定規"),
      icon: <Ruler aria-hidden="true" size={TRAY_ICON_SIZE} weight="bold" />,
    },
    {
      id: "pen",
      label: t("trayToolPen", "ペン"),
      icon: <Pen aria-hidden="true" size={TRAY_ICON_SIZE} weight="bold" />,
    },
    {
      id: "scissors",
      label: t("trayToolScissors", "はさみ"),
      icon: <Scissors aria-hidden="true" size={TRAY_ICON_SIZE} weight="bold" />,
    },
  ];
}

export function DrawerTrayShelf({
  className,
  tools,
  open,
  defaultOpen = false,
  onOpenChange,
  toolId,
  defaultToolId,
  onToolChange,
  title,
}: DrawerTrayShelfProps) {
  const t = useI484T();
  const defaultTools = useDefaultTrayTools(t);
  const resolvedTools = tools ?? defaultTools;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [internalTool, setInternalTool] = useState<string | undefined>(defaultToolId);
  const barRef = useRef<HTMLButtonElement>(null);
  const shelfId = useId();
  const isOpen = open ?? internalOpen;
  const activeToolId = toolId ?? internalTool ?? resolvedTools[0]?.id ?? "";
  const activeTool = resolvedTools.find((tool) => tool.id === activeToolId) ?? resolvedTools[0];
  const resolvedTitle = title ?? t("trayTitle", "工具棚");

  function setOpen(next: boolean) {
    if (open === undefined) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  }

  function selectTool(id: string) {
    if (toolId === undefined) {
      setInternalTool(id);
    }
    onToolChange?.(id);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && isOpen) {
      event.stopPropagation();
      setOpen(false);
      barRef.current?.focus();
    }
  }

  return (
    <div className={cn(styles.root, styles.dtRoot, className)}>
      <button
        data-i484-press="row"
        data-i484-focus="ring"
        aria-controls={shelfId}
        aria-expanded={isOpen}
        className={styles.dtBar}
        data-open={isOpen ? "true" : "false"}
        onClick={() => setOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        ref={barRef}
        type="button"
      >
        <span aria-hidden="true" className={styles.dtGrip}>
          <span className={styles.dtGripLine} />
          <span className={styles.dtGripLine} />
          <span className={styles.dtGripLine} />
        </span>
        <span className={styles.dtTitle}>{resolvedTitle}</span>
        <span className={styles.dtCurrent}>
          <span aria-hidden="true" className={styles.dtCurrentIcon}>
            {activeTool?.icon}
          </span>
          {activeTool?.label}
        </span>
        <CaretDown
          aria-hidden="true"
          className={styles.dtCaret}
          data-open={isOpen ? "true" : "false"}
          size={14}
          weight="bold"
        />
      </button>
      <div
        aria-hidden={isOpen ? undefined : "true"}
        className={styles.dtDrawer}
        data-open={isOpen ? "true" : "false"}
        id={shelfId}
      >
        <div className={styles.dtShelfClip}>
          <div className={styles.dtShelf}>
            {resolvedTools.map((tool) => (
              <button
                data-i484-press="row"
                data-i484-focus="inset"
                aria-pressed={tool.id === activeToolId}
                className={styles.dtSlot}
                key={tool.id}
                onClick={() => selectTool(tool.id)}
                onKeyDown={handleKeyDown}
                tabIndex={isOpen ? undefined : -1}
                type="button"
              >
                <span aria-hidden="true" className={styles.dtSlotIcon}>
                  {tool.icon}
                </span>
                <span className={styles.dtSlotLabel}>{tool.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. CornerCoordHud (#29)
 * ============================================================================ */
export interface CornerCoordAnchor {
  id: string;
  x: number;
  y: number;
}

export interface CornerCoordHudPosition {
  snap: string | null;
  x: number;
  y: number;
}

export interface CornerCoordHudProps {
  anchors?: readonly CornerCoordAnchor[];
  className?: string;
  defaultPosition?: CornerCoordHudPosition;
  onPositionChange?: (position: CornerCoordHudPosition) => void;
  position?: CornerCoordHudPosition;
  readoutAriaLabel?: string;
  ariaLabel?: string;
  snapDistance?: number;
  step?: number;
  xMax?: number;
  yMax?: number;
}

const COORD_ANCHORS: readonly CornerCoordAnchor[] = [
  { id: "A", x: 0.22, y: 0.28 },
  { id: "B", x: 0.76, y: 0.24 },
  { id: "C", x: 0.28, y: 0.74 },
  { id: "D", x: 0.78, y: 0.76 },
];
const COORD_SNAP_PX = 16;
const CC_GRID_V = [25, 50, 75];
const CC_GRID_H = [33.333, 66.666];

export function CornerCoordHud({
  className,
  anchors,
  position,
  defaultPosition,
  onPositionChange,
  ariaLabel,
  readoutAriaLabel,
  snapDistance = COORD_SNAP_PX,
  step = 0.08,
  xMax = 240,
  yMax = 140,
}: CornerCoordHudProps) {
  const t = useI484T();
  const resolvedAnchors = anchors ?? COORD_ANCHORS;
  const padRef = useRef<HTMLButtonElement>(null);
  const [internalTarget, setInternalTarget] = useState<CornerCoordHudPosition>(() => ({
    x: clampFraction(defaultPosition?.x ?? 0.5),
    y: clampFraction(defaultPosition?.y ?? 0.5),
    snap: defaultPosition?.snap ?? null,
  }));
  const target: CornerCoordHudPosition = {
    x: clampFraction(position?.x ?? internalTarget.x),
    y: clampFraction(position?.y ?? internalTarget.y),
    snap: position ? (position.snap ?? null) : internalTarget.snap,
  };
  const stepSize = Number.isFinite(step) && step > 0 ? step : 0.08;
  const snapPx = Number.isFinite(snapDistance) && snapDistance >= 0 ? snapDistance : COORD_SNAP_PX;

  function commit(next: CornerCoordHudPosition) {
    if (next.x === target.x && next.y === target.y && next.snap === target.snap) {
      return;
    }
    if (position === undefined) {
      setInternalTarget(next);
    }
    onPositionChange?.(next);
  }

  function applyFraction(
    rawX: number,
    rawY: number,
    width: number,
    height: number,
    ignore: string | null,
  ) {
    const safeWidth = Math.max(width, 1);
    const safeHeight = Math.max(height, 1);
    const marginX = Math.min(18 / safeWidth, 0.35);
    const marginY = Math.min(18 / safeHeight, 0.35);
    const nx = clampNumber(rawX, marginX, 1 - marginX);
    const ny = clampNumber(rawY, marginY, 1 - marginY);
    let snapped: CornerCoordAnchor | null = null;
    let best = snapPx;
    if (width > 0 && height > 0) {
      for (const anchor of resolvedAnchors) {
        if (anchor.id === ignore) {
          continue;
        }
        const dx = (anchor.x - nx) * width;
        const dy = (anchor.y - ny) * height;
        const dist = Math.hypot(dx, dy);
        if (dist <= best) {
          best = dist;
          snapped = anchor;
        }
      }
    }
    if (snapped) {
      commit({ x: snapped.x, y: snapped.y, snap: snapped.id });
    } else {
      commit({ x: nx, y: ny, snap: null });
    }
  }

  function handlePointer(event: ReactPointerEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    applyFraction(
      (event.clientX - rect.left) / Math.max(rect.width, 1),
      (event.clientY - rect.top) / Math.max(rect.height, 1),
      rect.width,
      rect.height,
      null,
    );
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.currentTarget.focus();
    handlePointer(event);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    const pad = padRef.current;
    if (!pad) {
      return;
    }
    let dx = 0;
    let dy = 0;
    if (event.key === "ArrowLeft") {
      dx = -stepSize;
    } else if (event.key === "ArrowRight") {
      dx = stepSize;
    } else if (event.key === "ArrowUp") {
      dy = -stepSize;
    } else if (event.key === "ArrowDown") {
      dy = stepSize;
    } else {
      return;
    }
    event.preventDefault();
    const rect = pad.getBoundingClientRect();
    applyFraction(target.x + dx, target.y + dy, rect.width, rect.height, target.snap);
  }

  const xText = padNumber(Math.round(target.x * xMax), 3);
  const yText = padNumber(Math.round(target.y * yMax), 3);
  const snapped = target.snap !== null;

  return (
    <div className={cn(styles.root, styles.ccRoot, className)}>
      <div className={styles.ccHead}>
        <span className={styles.ccStatus} data-snapped={snapped ? "true" : "false"}>
          <span aria-hidden="true" className={styles.ccStatusDot} />
          {target.snap
            ? t("coordSnap", "吸着 {id}", { id: target.snap })
            : t("coordFollow", "追従")}
        </span>
        <output
          aria-label={readoutAriaLabel ?? t("coordReadout", "座標")}
          className={styles.ccReadout}
        >
          <span className={styles.ccAxis}>X</span>
          <span className={styles.ccNum}>{xText}</span>
          <span aria-hidden="true" className={styles.ccComma}>
            ,
          </span>
          <span className={styles.ccAxis}>Y</span>
          <span className={styles.ccNum}>{yText}</span>
        </output>
      </div>
      <button
        data-i484-focus="ring"
        aria-label={ariaLabel ?? t("coordPadAria", "座標パッド。ドラッグまたは矢印キーで移動")}
        className={styles.ccPad}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointer}
        ref={padRef}
        type="button"
      >
        {CC_GRID_V.map((pos) => (
          <span
            aria-hidden="true"
            className={styles.ccGridV}
            key={`v-${pos}`}
            style={{ left: `${pos}%` }}
          />
        ))}
        {CC_GRID_H.map((pos) => (
          <span
            aria-hidden="true"
            className={styles.ccGridH}
            key={`h-${pos}`}
            style={{ top: `${pos}%` }}
          />
        ))}
        {resolvedAnchors.map((anchor) => (
          <span
            aria-hidden="true"
            className={styles.ccAnchor}
            data-active={target.snap === anchor.id ? "true" : "false"}
            key={anchor.id}
            style={{ left: `${anchor.x * 100}%`, top: `${anchor.y * 100}%` }}
          >
            <span className={styles.ccAnchorMark} />
            <span className={styles.ccAnchorLabel}>{anchor.id}</span>
          </span>
        ))}
        <span
          aria-hidden="true"
          className={styles.ccReticle}
          data-snapped={snapped ? "true" : "false"}
          style={{ left: `${target.x * 100}%`, top: `${target.y * 100}%` }}
        >
          <span className={styles.ccBracket} data-corner="tl" />
          <span className={styles.ccBracket} data-corner="tr" />
          <span className={styles.ccBracket} data-corner="bl" />
          <span className={styles.ccBracket} data-corner="br" />
          <span className={styles.ccCenter} />
        </span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 8. StepLadderRail (#30)
 * ============================================================================ */
export interface StepLadderRailStep {
  code: string;
  detail: string;
  id: string;
  owner: string;
  title: string;
}

export interface StepLadderRailProps {
  activeId?: string;
  ariaLabel?: string;
  className?: string;
  defaultActiveId?: string;
  formatOwner?: (owner: string) => string;
  onActiveChange?: (id: string) => void;
  steps?: readonly StepLadderRailStep[];
}

function useDefaultLadderSteps(t: ReturnType<typeof useI484T>): readonly StepLadderRailStep[] {
  return [
    {
      id: "req",
      code: "01",
      title: t("stepReqTitle", "要件"),
      detail: t("stepReqDetail", "利用条件と制約を整理し、受入基準を3項目に絞る。"),
      owner: t("stepReqOwner", "設計"),
    },
    {
      id: "design",
      code: "02",
      title: t("stepDesignTitle", "設計"),
      detail: t("stepDesignDetail", "寸法・公差・面取りを図面へ落とし、干渉を確認する。"),
      owner: t("stepDesignOwner", "設計"),
    },
    {
      id: "build",
      code: "03",
      title: t("stepBuildTitle", "試作"),
      detail: t("stepBuildDetail", "板材を切断し、治具で穴位置を決めて組み立てる。"),
      owner: t("stepBuildOwner", "製作"),
    },
    {
      id: "check",
      code: "04",
      title: t("stepCheckTitle", "検査"),
      detail: t("stepCheckDetail", "全数寸法を測定し、合否を検査票へ記録して出荷する。"),
      owner: t("stepCheckOwner", "検査"),
    },
  ];
}

export function StepLadderRail({
  className,
  steps,
  activeId,
  defaultActiveId,
  onActiveChange,
  ariaLabel,
  formatOwner,
}: StepLadderRailProps) {
  const t = useI484T();
  const defaultSteps = useDefaultLadderSteps(t);
  const resolvedSteps = steps ?? defaultSteps;
  const initialId =
    defaultActiveId ?? (steps === undefined ? "design" : (resolvedSteps[0]?.id ?? ""));
  const [internalActive, setInternalActive] = useState(initialId);
  const effectiveId = activeId ?? internalActive;
  const foundIndex = resolvedSteps.findIndex((step) => step.id === effectiveId);
  const activeIndex = foundIndex >= 0 ? foundIndex : 0;
  const active = resolvedSteps[activeIndex];
  const resolvedOwnerLabel =
    formatOwner ?? ((owner: string) => t("stepLadderOwner", "担当 {owner}", { owner }));

  function select(id: string) {
    if (activeId === undefined) {
      setInternalActive(id);
    }
    onActiveChange?.(id);
  }

  return (
    <div className={cn(styles.root, styles.slRoot, className)}>
      <section
        aria-label={ariaLabel ?? t("stepLadderAria", "工程")}
        className={styles.slRail}
        style={{ "--sl-step": activeIndex } as CSSProperties}
      >
        <span aria-hidden="true" className={styles.slSpine} />
        <span aria-hidden="true" className={styles.slMarker} />
        {resolvedSteps.map((step, index) => (
          <button
            data-i484-press="grain"
            data-i484-focus="ring"
            aria-current={index === activeIndex ? "step" : undefined}
            className={styles.slStep}
            key={step.id}
            onClick={() => select(step.id)}
            type="button"
          >
            <span className={styles.slStepCode}>{step.code}</span>
            <span className={styles.slStepTitle}>{step.title}</span>
          </button>
        ))}
      </section>
      <div aria-live="polite" className={styles.slDetail}>
        <div className={styles.slDetailHead}>
          <span className={styles.slDetailCode}>
            {active?.code ?? "—"} / {padNumber(resolvedSteps.length, 2)}
          </span>
          <span aria-hidden="true" className={styles.slProgress}>
            {resolvedSteps.map((step, index) => (
              <span
                className={styles.slProgressCell}
                data-active={index === activeIndex ? "true" : "false"}
                key={step.id}
              />
            ))}
          </span>
        </div>
        <div className={styles.slDetailBody} key={active?.id}>
          <span className={styles.slDetailTitle}>{active?.title}</span>
          <p className={styles.slDetailText}>{active?.detail}</p>
        </div>
        <span className={styles.slOwner}>{active ? resolvedOwnerLabel(active.owner) : ""}</span>
      </div>
    </div>
  );
}
