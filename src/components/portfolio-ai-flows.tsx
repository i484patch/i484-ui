import {
  ArrowCounterClockwise,
  ArrowRight,
  ArrowSquareOut,
  ArrowsClockwise,
  CaretDown,
  CaretUp,
  Check,
  CheckCircle,
  Cpu,
  GitDiff,
  Globe,
  Hourglass,
  ImageSquare,
  Info,
  MagnifyingGlass,
  Palette,
  Paperclip,
  PaperPlaneRight,
  Play,
  Prohibit,
  ShieldCheck,
  Sparkle,
  Stop,
  TerminalWindow,
  UserCircle,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import type {
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from "react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

import {
  I484_SPRING_DETENT,
  I484_SPRING_SETTLE,
  I484_TRANSITION_EXIT,
  I484_TRANSITION_FAST,
} from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import { GrainList, GrainListItem } from "./grain-list.tsx";
import { useI484I18n, useI484T } from "./i18n.tsx";
import { Progress } from "./navigation.tsx";
import { useOptionalI484Theme } from "./provider.tsx";
import { AutoHeightGrain } from "./signature-surfaces.tsx";
import { Stamp } from "./stamp.tsx";
import { Kbd } from "./utilities.tsx";

import styles from "./portfolio-ai-flows.module.css";

/* ----------------------------------------------------------------------------
 * Shared helpers
 * -------------------------------------------------------------------------- */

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

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/* ============================================================================
 * #17 PromptBar — hard-chassis AI prompt input
 * ========================================================================== */

export type PromptMode = "research" | "design" | "build";

export interface PromptModeOption {
  id: PromptMode;
  label: string;
}

export interface PromptLogEntry {
  attached: boolean;
  id: number;
  mode: PromptMode;
  text: string;
}

const PROMPT_MAX = 280;

const DEFAULT_PROMPT_LOG: readonly PromptLogEntry[] = [
  { attached: true, id: 1, mode: "research", text: "配色トークンのコントラスト比を監査して" },
];

export interface PromptBarProps {
  /** File chip label shown while an attachment is toggled on. */
  attachedFileName?: string;
  className?: string;
  defaultAttached?: boolean;
  defaultLog?: readonly PromptLogEntry[];
  defaultMode?: PromptMode;
  defaultValue?: string;
  maxLength?: number;
  modes?: readonly PromptModeOption[];
  onSend?: (entry: PromptLogEntry) => void;
  placeholder?: string;
  showLog?: boolean;
}

export function PromptBar({
  attachedFileName,
  className,
  defaultAttached = false,
  defaultLog = DEFAULT_PROMPT_LOG,
  defaultMode = "research",
  defaultValue = "",
  maxLength = PROMPT_MAX,
  modes,
  onSend,
  placeholder,
  showLog = true,
}: PromptBarProps): ReactNode {
  const t = useI484T();
  const inputId = useId();
  const reducedMotion = usePrefersReducedMotion();
  const safeMax = Math.max(1, maxLength);
  const resolvedAttachedFileName = attachedFileName ?? t("pbAttachedFile", "仕様メモ.md");
  const resolvedPlaceholder = placeholder ?? t("pbPlaceholder", "依頼内容を入力…");
  const resolvedModes: readonly PromptModeOption[] = modes ?? [
    { id: "research", label: t("pbModeResearch", "調査") },
    { id: "design", label: t("pbModeDesign", "設計") },
    { id: "build", label: t("pbModeBuild", "実装") },
  ];

  const [attached, setAttached] = useState(defaultAttached);
  const [justSent, setJustSent] = useState(false);
  const [log, setLog] = useState<PromptLogEntry[]>(() => [...defaultLog]);
  const [mode, setMode] = useState<PromptMode>(defaultMode);
  const [text, setText] = useState(() => defaultValue.slice(0, safeMax));
  const nextIdRef = useRef(defaultLog.reduce((max, entry) => Math.max(max, entry.id), 0) + 1);
  const sentTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (sentTimerRef.current !== null) {
        window.clearTimeout(sentTimerRef.current);
      }
    };
  }, []);

  const trimmed = text.trim();

  function handleSend(): void {
    if (trimmed === "" || justSent) {
      return;
    }
    const entry: PromptLogEntry = {
      attached,
      id: nextIdRef.current,
      mode,
      text: trimmed,
    };
    nextIdRef.current += 1;
    setLog((previous) => [...previous, entry]);
    onSend?.(entry);
    setText("");
    setAttached(false);
    setJustSent(true);
    if (sentTimerRef.current !== null) {
      window.clearTimeout(sentTimerRef.current);
    }
    if (reducedMotion) {
      sentTimerRef.current = null;
      setJustSent(false);
      return;
    }
    sentTimerRef.current = window.setTimeout(() => {
      sentTimerRef.current = null;
      setJustSent(false);
    }, 1200);
  }

  function handleInputKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>): void {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      handleSend();
    }
  }

  function modeLabel(id: PromptMode): string {
    const match = resolvedModes.find((item) => item.id === id);
    if (match) {
      return match.label;
    }
    if (id === "research") {
      return t("pbModeResearch", "調査");
    }
    if (id === "design") {
      return t("pbModeDesign", "設計");
    }
    return t("pbModeBuild", "実装");
  }

  return (
    <div className={cn(styles.proto, styles.promptShell, className)}>
      <section aria-label={t("pbAria", "AI プロンプト入力")} className={styles.promptChassis}>
        <textarea
          aria-keyshortcuts="Meta+Enter Control+Enter"
          aria-label={t("pbInputAria", "プロンプト")}
          className={styles.promptInput}
          data-i484-focus="inset"
          id={inputId}
          maxLength={safeMax}
          onChange={(event) => {
            setText(event.target.value.slice(0, safeMax));
            if (justSent) {
              setJustSent(false);
            }
          }}
          onKeyDown={handleInputKeyDown}
          placeholder={resolvedPlaceholder}
          rows={2}
          value={text}
        />
        <div className={styles.promptToolbar}>
          <div className={styles.promptTools}>
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-pressed={attached}
              className={styles.attachChip}
              data-active={attached ? "true" : "false"}
              onClick={() => setAttached((value) => !value)}
              type="button"
            >
              <Paperclip aria-hidden="true" size={13} weight="bold" />
              <span>{attached ? resolvedAttachedFileName : t("pbAttach", "添付")}</span>
              {attached ? <X aria-hidden="true" size={11} weight="bold" /> : null}
            </button>
            <fieldset className={styles.modeGroup}>
              <legend className={styles.srOnly}>{t("pbModeLegend", "モード")}</legend>
              {resolvedModes.map((item) => (
                <button
                  data-i484-press="grain"
                  data-i484-focus="ring"
                  aria-pressed={mode === item.id}
                  className={styles.modeBtn}
                  key={item.id}
                  onClick={() => setMode(item.id)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </fieldset>
          </div>
          <div className={styles.promptToolsRight}>
            <span
              aria-label={t("pbCharCount", "文字数 {count} / {max}", {
                count: text.length,
                max: safeMax,
              })}
              className={styles.charCount}
              data-limit={text.length >= safeMax ? "true" : "false"}
            >
              {text.length} / {safeMax}
            </span>
            <button
              data-i484-surface="grain"
              data-i484-press="grain"
              data-i484-focus="ring"
              className={cn(styles.btn, styles.btnPrimary, styles.sendBtn)}
              data-sent={justSent ? "true" : "false"}
              disabled={trimmed === "" || justSent}
              onClick={handleSend}
              type="button"
            >
              {justSent ? (
                <Check aria-hidden="true" size={14} weight="bold" />
              ) : (
                <PaperPlaneRight aria-hidden="true" size={14} weight="bold" />
              )}
              {justSent ? t("pbSent", "送信済み") : t("pbSend", "送信")}
            </button>
          </div>
        </div>
      </section>
      <span aria-live="polite" className={styles.srOnly}>
        {justSent ? t("pbSentLive", "プロンプトを送信しました") : ""}
      </span>
      {showLog ? (
        <section aria-label={t("pbLogAria", "送信ログ")} className={styles.promptLogWrap}>
          <div className={styles.logHead}>
            <span className={styles.metaLabel}>{t("pbLogTitle", "送信ログ")}</span>
            <span className={styles.monoBadge}>
              {t("pbLogCount", "{count} 件", { count: log.length })}
            </span>
          </div>
          {log.length === 0 ? (
            <p className={styles.emptyNote}>
              {t("pbLogEmpty", "送信したプロンプトがここに並びます")}
            </p>
          ) : (
            <ol className={styles.logList}>
              {log.map((entry) => (
                <li className={styles.logItem} key={entry.id}>
                  <span className={styles.logIndex}>{pad2(entry.id)}</span>
                  <span className={styles.logMode}>{modeLabel(entry.mode)}</span>
                  <span className={styles.logText}>{entry.text}</span>
                  {entry.attached ? (
                    <span className={styles.logAttach}>
                      <Paperclip aria-hidden="true" size={12} weight="bold" />
                      <span className={styles.srOnly}>{t("pbAttachedSr", "添付あり")}</span>
                    </span>
                  ) : null}
                  <span className={styles.logChars}>
                    {t("pbChars", "{count} 字", { count: entry.text.length })}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * #18 ThinkingTrace — collapsible agent trace with replay
 * ========================================================================== */

export interface TraceStep {
  detail: string;
  id: string;
  ms: number;
  tool: string;
}

const TRACE_STEPS: readonly TraceStep[] = [
  {
    detail: "「ナタデココ 罫線 仕様」を検索",
    id: "search_docs",
    ms: 142,
    tool: "search_docs",
  },
  {
    detail: "tokens.css を読み込み",
    id: "read_file",
    ms: 86,
    tool: "read_file",
  },
  {
    detail: "WCAG 2.2 のコントラスト基準を取得",
    id: "fetch_url",
    ms: 318,
    tool: "fetch_url",
  },
  {
    detail: "配色トークン 12 件の差分を検査",
    id: "analyze_diff",
    ms: 214,
    tool: "analyze_diff",
  },
  {
    detail: "監査メモを 1 件出力",
    id: "write_report",
    ms: 524,
    tool: "write_report",
  },
];

export type TracePhase = "idle" | "running" | "done";

export interface ThinkingTraceProps {
  className?: string;
  defaultOpen?: boolean;
  replayIntervalMs?: number;
  steps?: readonly TraceStep[];
}

export function ThinkingTrace({
  className,
  defaultOpen = true,
  replayIntervalMs = 230,
  steps = TRACE_STEPS,
}: ThinkingTraceProps): ReactNode {
  const { formatNumber, t } = useI484I18n();
  const listId = useId();
  const reducedMotion = usePrefersReducedMotion();
  const [open, setOpen] = useState(defaultOpen);
  const [phase, setPhase] = useState<TracePhase>("idle");
  const [visibleCount, setVisibleCount] = useState(steps.length);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  function clearReplayTimer(): void {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function handleReplay(): void {
    clearReplayTimer();
    setOpen(true);
    if (steps.length === 0) {
      setVisibleCount(0);
      setPhase("done");
      return;
    }
    if (reducedMotion) {
      setVisibleCount(steps.length);
      setPhase("done");
      return;
    }
    setPhase("running");
    setVisibleCount(1);
    let count = 1;
    timerRef.current = window.setInterval(
      () => {
        count += 1;
        setVisibleCount(count);
        if (count >= steps.length) {
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setPhase("done");
        }
      },
      Math.max(1, replayIntervalMs),
    );
  }

  const isRunning = phase === "running";
  const visibleSteps = isRunning ? steps.slice(0, visibleCount) : steps;
  const elapsed = isRunning
    ? steps.slice(0, visibleCount).reduce((total, step) => total + step.ms, 0)
    : steps.reduce((total, step) => total + step.ms, 0);
  const activeIndex = isRunning ? visibleCount - 1 : -1;

  return (
    <section
      aria-label={t("ttAria", "エージェント実行ログ")}
      className={cn(styles.proto, styles.traceCard, className)}
    >
      <header className={styles.traceHead}>
        <div className={styles.traceHeadLeft}>
          <span aria-hidden="true" className={styles.iconBox}>
            <Cpu size={16} weight="bold" />
          </span>
          <div className={styles.traceHeading}>
            <span className={styles.traceTitle}>{t("ttTitle", "ツール実行ログ")}</span>
            <span className={styles.traceMeta}>
              {t("ttMeta", "{steps} ステップ / ツール {tools} 回", {
                steps: steps.length,
                tools: steps.length,
              })}
            </span>
          </div>
          <span className={styles.traceStatus}>
            {isRunning ? (
              <span className={styles.traceRunning}>
                <span aria-hidden="true" className={styles.liveCube} />
                {t("ttRunning", "実行中")}
              </span>
            ) : (
              <Stamp
                animate={phase === "done" && !reducedMotion}
                code={<Check aria-hidden="true" size={11} weight="bold" />}
                key={phase}
                label={t("ttDone", "完了")}
                tone="success"
              />
            )}
          </span>
        </div>
        <div className={styles.traceHeadRight}>
          <span className={styles.monoBadge}>{formatNumber(elapsed)} ms</span>
          <button
            data-i484-surface="grain"
            data-i484-press="grain"
            data-i484-focus="ring"
            aria-controls={listId}
            aria-expanded={open}
            className={cn(styles.btn, styles.btnGhost)}
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            {open ? (
              <CaretUp aria-hidden="true" size={13} weight="bold" />
            ) : (
              <CaretDown aria-hidden="true" size={13} weight="bold" />
            )}
            {open ? t("ttCollapse", "折りたたむ") : t("ttExpand", "展開")}
          </button>
          <button
            data-i484-surface="grain"
            data-i484-press="grain"
            data-i484-focus="ring"
            className={cn(styles.btn, styles.btnPrimary)}
            onClick={handleReplay}
            type="button"
          >
            <ArrowsClockwise aria-hidden="true" size={13} weight="bold" />
            {t("ttReplay", "再生")}
          </button>
        </div>
      </header>
      <AutoHeightGrain>
        {open ? (
          <ol aria-label={t("ttListAria", "実行ステップ")} className={styles.traceList} id={listId}>
            {visibleSteps.map((step, index) => {
              const active = index === activeIndex;
              return (
                <li
                  className={styles.traceRow}
                  data-active={active ? "true" : "false"}
                  key={step.id}
                >
                  <span aria-hidden="true" className={styles.traceState}>
                    {active ? (
                      <span className={styles.runCube} />
                    ) : (
                      <Check size={12} weight="bold" />
                    )}
                  </span>
                  <span className={styles.traceNo}>{pad2(index + 1)}</span>
                  <span className={styles.traceTool}>{step.tool}</span>
                  <span className={styles.traceDetail}>{step.detail}</span>
                  <span className={styles.traceMs}>{formatNumber(step.ms)} ms</span>
                </li>
              );
            })}
          </ol>
        ) : null}
      </AutoHeightGrain>
    </section>
  );
}

/* ============================================================================
 * #19 StreamTextBlock — streaming response with rigid square cursor
 * ========================================================================== */

const STREAM_TOKENS: readonly string[] = [
  "3",
  "案",
  "の",
  "配色",
  "を",
  "比較",
  "する",
  "と、",
  "コントラスト",
  "比",
  "は",
  "案",
  "B",
  "が",
  "最も",
  "安定",
  "し",
  "て",
  "います。",
  "本文",
  "は",
  "16px",
  "、",
  "罫線",
  "は",
  "1px",
  "の",
  "ヘアライン",
  "で",
  "揃え",
  "、",
  "余白",
  "は",
  "8px",
  "刻み",
  "に",
  "収める",
  "と、",
  "長文",
  "でも",
  "読み",
  "やすさ",
  "を",
  "保て",
  "ます。",
];

export type StreamStatus = "streaming" | "done" | "stopped";

export interface StreamTextBlockProps {
  className?: string;
  defaultStatus?: StreamStatus;
  intervalMs?: number;
  model?: string;
  onComplete?: () => void;
  tokens?: readonly string[];
  title?: string;
}

export function StreamTextBlock({
  className,
  defaultStatus = "streaming",
  intervalMs = 52,
  model = "i484-mini",
  onComplete,
  tokens = STREAM_TOKENS,
  title,
}: StreamTextBlockProps): ReactNode {
  const t = useI484T();
  const reducedMotion = usePrefersReducedMotion();
  const [count, setCount] = useState(defaultStatus === "done" ? tokens.length : 0);
  const [status, setStatus] = useState<StreamStatus>(defaultStatus);
  const countRef = useRef(defaultStatus === "done" ? tokens.length : 0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!reducedMotion || status !== "streaming") {
      return;
    }
    countRef.current = tokens.length;
    onCompleteRef.current?.();
  }, [reducedMotion, status, tokens.length]);

  useEffect(() => {
    if (status !== "streaming" || reducedMotion) {
      return;
    }
    const timer = window.setInterval(
      () => {
        const next = Math.min(countRef.current + 1, tokens.length);
        countRef.current = next;
        setCount(next);
        if (next >= tokens.length) {
          window.clearInterval(timer);
          setStatus("done");
          onCompleteRef.current?.();
        }
      },
      Math.max(1, intervalMs),
    );
    return () => window.clearInterval(timer);
  }, [intervalMs, reducedMotion, status, tokens.length]);

  function handlePlay(): void {
    if (effectiveStatus === "streaming") {
      return;
    }
    if (reducedMotion) {
      countRef.current = tokens.length;
      setCount(tokens.length);
      setStatus("done");
      return;
    }
    if (countRef.current >= tokens.length) {
      countRef.current = 0;
      setCount(0);
    }
    setStatus("streaming");
  }

  const effectiveStatus: StreamStatus = status === "streaming" && reducedMotion ? "done" : status;
  const effectiveCount = status === "streaming" && reducedMotion ? tokens.length : count;

  function handleStop(): void {
    if (effectiveStatus !== "streaming") {
      return;
    }
    setStatus("stopped");
  }

  const shownText = tokens.slice(0, effectiveCount).join("");
  const progressPct =
    tokens.length === 0 ? 100 : Math.round((effectiveCount / tokens.length) * 100);
  const locked = effectiveStatus === "done";

  return (
    <div className={cn(styles.proto, className)}>
      <section
        aria-label={t("stAria", "ストリーミング応答")}
        className={styles.streamCard}
        data-status={effectiveStatus}
      >
        <header className={styles.streamHead}>
          <div className={styles.streamHeadLeft}>
            <span aria-hidden="true" className={styles.iconBox}>
              <Sparkle size={15} weight="bold" />
            </span>
            <span className={styles.streamTitle}>{title ?? t("stTitle", "応答")}</span>
            <span className={styles.streamModel}>{model}</span>
          </div>
        </header>
        <div className={styles.streamBodyWrap}>
          <p className={styles.streamBody}>
            <span>{shownText}</span>
            {!locked ? <span aria-hidden="true" className={styles.streamCursor} /> : null}
          </p>
        </div>
        <footer className={styles.streamFoot}>
          <div className={styles.streamMeta}>
            <span className={styles.monoBadge}>
              {t("stTokens", "{count} / {total} tokens", {
                count: effectiveCount,
                total: tokens.length,
              })}
            </span>
            {locked ? (
              <Stamp
                animate={!reducedMotion}
                code={<Check aria-hidden="true" size={11} weight="bold" />}
                label={t("done", "完了")}
                tone="success"
              />
            ) : effectiveStatus === "stopped" ? (
              <span className={styles.streamState}>{t("stStopped", "一時停止")}</span>
            ) : (
              <span className={styles.streamState} data-live="true">
                <span aria-hidden="true" className={styles.liveCube} />
                {t("stGenerating", "生成中")}
              </span>
            )}
          </div>
          <div className={styles.streamControls}>
            <button
              data-i484-surface="grain"
              data-i484-press="grain"
              data-i484-focus="ring"
              className={cn(styles.btn, styles.btnGhost)}
              disabled={effectiveStatus === "streaming"}
              onClick={handlePlay}
              type="button"
            >
              <Play aria-hidden="true" size={13} weight="bold" />
              {t("stPlay", "再生")}
            </button>
            <button
              data-i484-surface="grain"
              data-i484-press="grain"
              data-i484-focus="ring"
              className={styles.btn}
              disabled={effectiveStatus !== "streaming"}
              onClick={handleStop}
              type="button"
            >
              <Stop aria-hidden="true" size={13} weight="bold" />
              {t("stStop", "停止")}
            </button>
          </div>
        </footer>
        <div aria-hidden="true" className={styles.streamProgress}>
          <span className={styles.streamProgressFill} style={{ width: `${progressPct}%` }} />
        </div>
      </section>
      <span aria-live="polite" className={styles.srOnly}>
        {locked ? t("stCompleteLive", "応答の生成が完了しました") : ""}
      </span>
    </div>
  );
}

/* ============================================================================
 * #20 CitationChip — inline citation chips with anchored source card
 * ========================================================================== */

export interface CitationSource {
  code: string;
  excerpt: string;
  href: string;
  id: string;
  number: number;
  site: string;
  title: string;
}

const CITATION_WCAG: CitationSource = {
  code: "REF 01",
  excerpt: "本文テキストと背景のコントラスト比は 4.5:1 以上を確保する。大きな文字は 3:1 以上。",
  href: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
  id: "wcag",
  number: 1,
  site: "W3C WCAG",
  title: "WCAG 2.2 — Contrast (Minimum)",
};

const CITATION_TYPE: CitationSource = {
  code: "REF 02",
  excerpt: "本文 16px を基準に、行間 1.5〜1.8 と余白 8px グリッドで階層を保つ。",
  href: "https://m3.material.io/styles/typography/type-scale-tokens",
  id: "type-scale",
  number: 2,
  site: "Material Design",
  title: "Type Scale Tokens",
};

const CITATION_SURFACE: CitationSource = {
  code: "REF 03",
  excerpt: "情報の階層は色の濃淡ではなく、4 層サーフェスと 1px ヘアラインの密度差で分ける。",
  href: "https://github.com/i484patch/i484-ui",
  id: "surface-density",
  number: 3,
  site: "i484-ui Docs",
  title: "Surface Density — Hard Nata v2",
};

const CITATION_SOURCES: readonly CitationSource[] = [
  CITATION_WCAG,
  CITATION_TYPE,
  CITATION_SURFACE,
];

interface CitePosition {
  id: string;
  left: number;
  width: number;
}

export interface CitationChipProps {
  className?: string;
  defaultPinnedId?: string | null;
  hint?: string;
  metaLabel?: string;
  renderBody?: (renderChip: (source: CitationSource) => ReactNode) => ReactNode;
  sources?: readonly CitationSource[];
}

export function CitationChip({
  className,
  defaultPinnedId = null,
  hint,
  metaLabel,
  renderBody,
  sources = CITATION_SOURCES,
}: CitationChipProps): ReactNode {
  const t = useI484T();
  const popoverId = useId();
  const reducedMotion = usePrefersReducedMotion();
  const [pinnedId, setPinnedId] = useState<string | null>(defaultPinnedId);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [position, setPosition] = useState<CitePosition | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const measure = useCallback((id: string): CitePosition | null => {
    const wrap = wrapRef.current;
    const chip = chipRefs.current[id];
    if (!wrap || !chip) {
      return null;
    }
    const wrapRect = wrap.getBoundingClientRect();
    const chipRect = chip.getBoundingClientRect();
    const width = Math.max(0, Math.min(340, wrapRect.width));
    const center = chipRect.left - wrapRect.left + chipRect.width / 2;
    const left = Math.max(0, Math.min(center - width / 2, wrapRect.width - width));
    return { id, left, width };
  }, []);

  const shownId = previewId ?? pinnedId;
  const shownSource = shownId === null ? null : (sources.find((s) => s.id === shownId) ?? null);

  useEffect(() => {
    if (shownId === null) {
      return;
    }
    function handleResize(): void {
      const measured = measure(shownId ?? "");
      if (measured !== null) {
        setPosition(measured);
      }
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [measure, shownId]);

  useEffect(() => {
    if (pinnedId === null) {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      const measured = measure(pinnedId);
      if (measured !== null) {
        setPosition(measured);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [measure, pinnedId]);

  useEffect(() => {
    if (shownId === null) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        setPinnedId(null);
        setPreviewId(null);
      }
    }
    function handlePointerDown(event: PointerEvent): void {
      if (pinnedId === null) {
        return;
      }
      const wrap = wrapRef.current;
      if (wrap && event.target instanceof Node && !wrap.contains(event.target)) {
        setPinnedId(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    if (pinnedId !== null) {
      document.addEventListener("pointerdown", handlePointerDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [pinnedId, shownId]);

  function showSource(source: CitationSource): void {
    const measured = measure(source.id);
    setPreviewId(source.id);
    if (measured !== null) {
      setPosition(measured);
    }
  }

  function restorePinned(): void {
    if (pinnedId !== null) {
      const measured = measure(pinnedId);
      if (measured !== null) {
        setPosition(measured);
      }
    }
  }

  function handlePointerLeave(): void {
    setPreviewId(null);
    restorePinned();
  }

  function handleBodyBlur(event: ReactFocusEvent<HTMLDivElement>): void {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) {
      return;
    }
    setPreviewId(null);
    restorePinned();
  }

  function togglePinned(source: CitationSource): void {
    const measured = measure(source.id);
    setPinnedId((previous) => (previous === source.id ? null : source.id));
    if (measured !== null) {
      setPosition(measured);
    }
  }

  function renderChip(source: CitationSource): ReactNode {
    const active = shownId === source.id;
    return (
      <button
        data-i484-press="grain"
        data-i484-focus="ring"
        aria-controls={popoverId}
        aria-expanded={active}
        aria-label={t("ccSourceAria", "出典 {number}: {title}", {
          number: source.number,
          title: source.title,
        })}
        className={styles.citeChip}
        data-active={active ? "true" : "false"}
        key={source.id}
        onClick={() => togglePinned(source)}
        onFocus={() => showSource(source)}
        onMouseEnter={() => showSource(source)}
        ref={(node) => {
          chipRefs.current[source.id] = node;
        }}
        type="button"
      >
        [{source.number}]
      </button>
    );
  }

  const cardTransition = reducedMotion ? { duration: 0 } : I484_SPRING_SETTLE;
  const cardExit = reducedMotion
    ? { opacity: 0, transition: { duration: 0 } }
    : { opacity: 0, scale: 0.98, y: -4, transition: I484_TRANSITION_EXIT };
  const cardInitial = reducedMotion ? false : { opacity: 0, scale: 0.98, y: -4 };

  return (
    <div className={cn(styles.proto, styles.citeShell, className)}>
      <div className={styles.citeTop}>
        <span className={styles.metaLabel}>
          {metaLabel ?? t("ccCount", "出典 {count} 件", { count: sources.length })}
        </span>
        <span className={styles.citeHint}>
          {hint ?? t("ccHint", "チップに触れる / クリックで固定・Esc で解除")}
        </span>
      </div>
      <div
        className={styles.citeBody}
        onBlur={handleBodyBlur}
        onMouseLeave={handlePointerLeave}
        ref={wrapRef}
      >
        <p className={styles.citeParagraph}>
          {renderBody ? (
            renderBody(renderChip)
          ) : (
            <>
              {t("ccLead", "読みやすさを保つには、本文と背景のコントラスト比を 4.5:1 以上に保ち")}
              {sources[0] ? renderChip(sources[0]) : null}
              {t("ccMid", "、16px の本文に 1.7 倍の行間と 8px グリッドの余白を揃える")}
              {sources[1] ? renderChip(sources[1]) : null}
              {t("ccTail", "。階層は色数ではなく、4 層のサーフェスと 1px のヘアラインで分ける")}
              {sources[2] ? renderChip(sources[2]) : null}
              {t("ccEnd", "と静かに収まります。")}
            </>
          )}
        </p>
        <div className={styles.citePopoverArea}>
          <AnimatePresence initial={false} mode="popLayout">
            {shownSource !== null && position !== null && position.id === shownSource.id ? (
              <m.article
                animate={{ opacity: 1, scale: 1, y: 0 }}
                aria-label={t("ccSourceAria", "出典 {number}: {title}", {
                  number: shownSource.number,
                  title: shownSource.title,
                })}
                className={styles.citeCard}
                exit={cardExit}
                id={popoverId}
                initial={cardInitial}
                key={shownSource.id}
                style={{ left: position.left, width: position.width }}
                transition={cardTransition}
              >
                <header className={styles.citeCardHead}>
                  <span className={styles.citeCardCode}>{shownSource.code}</span>
                  <span className={styles.citeCardSite}>{shownSource.site}</span>
                </header>
                <h3 className={styles.citeCardTitle}>{shownSource.title}</h3>
                <p className={styles.citeCardExcerpt}>{shownSource.excerpt}</p>
                <a
                  className={styles.citeCardLink}
                  data-i484-focus="ring"
                  data-i484-press="grain"
                  href={shownSource.href}
                  rel="noreferrer"
                  target="_blank"
                >
                  {t("ccOpen", "出典ページを開く")}
                  <ArrowSquareOut aria-hidden="true" size={13} weight="bold" />
                </a>
              </m.article>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * #21 ApprovalGate — pre-execution approval card
 * ========================================================================== */

export interface ApprovalDiffFile {
  added: number;
  path: string;
  removed: number;
}

const APPROVAL_DIFF_FILES: readonly ApprovalDiffFile[] = [
  { added: 30, path: "src/batches/batch3.tsx", removed: 4 },
  { added: 10, path: "src/batches/batch3.module.css", removed: 2 },
  { added: 2, path: "src/styles.css", removed: 1 },
];

export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface ApprovalGateProps {
  approveLabel?: string;
  className?: string;
  command?: string;
  defaultStatus?: ApprovalStatus;
  description?: string;
  files?: readonly ApprovalDiffFile[];
  onApprove?: (command: string) => void;
  onReject?: (command: string) => void;
  onReset?: () => void;
  rejectLabel?: string;
  requestId?: string;
  resetLabel?: string;
  title?: string;
}

export function ApprovalGate({
  approveLabel,
  className,
  command = "pnpm lint --fix && pnpm test",
  defaultStatus = "pending",
  description,
  files = APPROVAL_DIFF_FILES,
  onApprove,
  onReject,
  onReset,
  rejectLabel,
  requestId = "REQ-0412",
  resetLabel,
  title,
}: ApprovalGateProps): ReactNode {
  const t = useI484T();
  const titleId = useId();
  const reducedMotion = usePrefersReducedMotion();
  const [status, setStatus] = useState<ApprovalStatus>(defaultStatus);
  const total = files.reduce(
    (sum, file) => ({ added: sum.added + file.added, removed: sum.removed + file.removed }),
    { added: 0, removed: 0 },
  );

  const meta =
    status === "approved"
      ? {
          label: t("agStatusApproved", "承認・実行済み"),
          note: t("agNoteApproved", "承認済み — コマンドを実行し、テストが通りました"),
          tone: "success" as const,
        }
      : status === "rejected"
        ? {
            label: t("agStatusRejected", "却下"),
            note: t("agNoteRejected", "却下しました — 変更は適用されていません"),
            tone: "danger" as const,
          }
        : {
            label: t("agStatusPending", "承認待ち"),
            note: t("agNotePending", "変更はまだ適用されていません"),
            tone: "neutral" as const,
          };

  let stampCode: ReactNode;
  if (status === "approved") {
    stampCode = <Check aria-hidden="true" size={11} weight="bold" />;
  } else if (status === "rejected") {
    stampCode = <Prohibit aria-hidden="true" size={11} weight="bold" />;
  } else {
    stampCode = <Hourglass aria-hidden="true" size={11} weight="bold" />;
  }

  let noteIcon: ReactNode;
  if (status === "approved") {
    noteIcon = <CheckCircle aria-hidden="true" size={14} weight="bold" />;
  } else if (status === "rejected") {
    noteIcon = <Prohibit aria-hidden="true" size={14} weight="bold" />;
  } else {
    noteIcon = <Info aria-hidden="true" size={14} weight="bold" />;
  }

  const baseTransition =
    status === "approved"
      ? I484_SPRING_DETENT
      : status === "rejected"
        ? I484_TRANSITION_EXIT
        : I484_TRANSITION_FAST;
  const statusTransition = reducedMotion ? { duration: 0 } : baseTransition;

  function approve(): void {
    if (status !== "pending") {
      return;
    }
    setStatus("approved");
    onApprove?.(command);
  }

  function reject(): void {
    if (status !== "pending") {
      return;
    }
    setStatus("rejected");
    onReject?.(command);
  }

  function reset(): void {
    if (status === "pending") {
      return;
    }
    setStatus("pending");
    onReset?.();
  }

  return (
    <div className={cn(styles.proto, className)}>
      <section aria-labelledby={titleId} className={styles.gateCard} data-status={status}>
        <header className={styles.gateHead}>
          <span aria-hidden="true" className={styles.gateIcon}>
            <ShieldCheck size={19} weight="bold" />
          </span>
          <div className={styles.gateHeadText}>
            <h3 className={styles.panelTitle} id={titleId}>
              {title ?? t("agTitle", "実行前の承認")}
            </h3>
            <p className={styles.panelMeta}>
              {description ??
                t("agDescription", "エージェントが変更を適用する前に内容を確認します")}
            </p>
          </div>
          <span className={styles.monoBadge}>{requestId}</span>
        </header>
        <div className={styles.gateBody}>
          <div className={styles.gateSection}>
            <div className={styles.gateSectionHead}>
              <TerminalWindow aria-hidden="true" size={14} weight="bold" />
              <span>{t("agCommandLabel", "実行コマンド")}</span>
            </div>
            <pre className={styles.gateCommand}>
              <code>
                <span className={styles.gatePrompt}>$</span> {command}
              </code>
            </pre>
          </div>
          <div className={styles.gateSection}>
            <div className={styles.gateSectionHead}>
              <GitDiff aria-hidden="true" size={14} weight="bold" />
              <span>{t("agDiffLabel", "差分サマリ")}</span>
              <span className={styles.gateDiffTotal}>
                <span className={styles.diffPlus}>+{total.added}</span>
                <span className={styles.diffMinus}>−{total.removed}</span>
              </span>
            </div>
            <ul className={styles.gateDiffList}>
              {files.map((file) => (
                <li className={styles.gateDiffRow} key={file.path}>
                  <span className={styles.gateFilePath}>{file.path}</span>
                  <span className={styles.gateDiffStat}>
                    <span className={styles.diffPlus}>+{file.added}</span>
                    <span className={styles.diffMinus}>−{file.removed}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div aria-live="polite" className={styles.gateStatusRow}>
            <AnimatePresence initial={false}>
              <m.div
                animate={{ opacity: 1, y: 0 }}
                className={styles.gateStatusInner}
                exit={{ opacity: 0, y: -3, transition: I484_TRANSITION_EXIT }}
                initial={{ opacity: 0, y: 3 }}
                key={status}
                transition={statusTransition}
              >
                <Stamp animate={false} code={stampCode} label={meta.label} tone={meta.tone} />
                <span className={styles.gateNote} data-tone={meta.tone}>
                  {noteIcon}
                  {meta.note}
                </span>
              </m.div>
            </AnimatePresence>
          </div>
        </div>
        <footer className={styles.gateActions}>
          <button
            data-i484-surface="grain"
            data-i484-press="grain"
            data-i484-focus="ring"
            className={cn(styles.btn, styles.btnPrimary)}
            disabled={status !== "pending"}
            onClick={approve}
            type="button"
          >
            <Play aria-hidden="true" size={13} weight="bold" />
            {approveLabel ?? t("agApprove", "承認して実行")}
          </button>
          <button
            data-i484-surface="grain"
            data-i484-press="grain"
            data-i484-focus="ring"
            className={cn(styles.btn, styles.btnDanger)}
            disabled={status !== "pending"}
            onClick={reject}
            type="button"
          >
            <Prohibit aria-hidden="true" size={13} weight="bold" />
            {rejectLabel ?? t("agReject", "却下")}
          </button>
          <button
            data-i484-surface="grain"
            data-i484-press="grain"
            data-i484-focus="ring"
            className={cn(styles.btn, styles.btnGhost, styles.gateReset)}
            disabled={status === "pending"}
            onClick={reset}
            type="button"
          >
            <ArrowCounterClockwise aria-hidden="true" size={13} weight="bold" />
            {resetLabel ?? t("agReset", "リセット")}
          </button>
        </footer>
      </section>
    </div>
  );
}

/* ============================================================================
 * #22 ShortcutSheet — categorized keyboard shortcut reference
 * ========================================================================== */

export interface ShortcutMatch {
  alt?: boolean;
  key: string;
  mod?: boolean;
  shift?: boolean;
}

export interface ShortcutDef {
  category: string;
  id: string;
  keys: readonly string[];
  label: string;
  match: ShortcutMatch;
}

interface ShortcutSeed {
  categoryFallback: string;
  categoryKey: string;
  id: string;
  keys: readonly string[];
  labelFallback: string;
  labelKey: string;
  match: ShortcutMatch;
}

const SHORTCUT_SEEDS: readonly ShortcutSeed[] = [
  {
    categoryFallback: "検索・移動",
    categoryKey: "ssCatSearch",
    id: "search",
    keys: ["⌘", "K"],
    labelFallback: "検索を開く",
    labelKey: "ssShortcutSearch",
    match: { key: "k", mod: true },
  },
  {
    categoryFallback: "検索・移動",
    categoryKey: "ssCatSearch",
    id: "sidebar",
    keys: ["⌘", "B"],
    labelFallback: "サイドバーを切り替え",
    labelKey: "ssShortcutSidebar",
    match: { key: "b", mod: true },
  },
  {
    categoryFallback: "検索・移動",
    categoryKey: "ssCatSearch",
    id: "help",
    keys: ["?"],
    labelFallback: "ショートカット一覧",
    labelKey: "ssShortcutHelp",
    match: { key: "?", shift: true },
  },
  {
    categoryFallback: "編集",
    categoryKey: "ssCatEdit",
    id: "save",
    keys: ["⌘", "S"],
    labelFallback: "保存する",
    labelKey: "ssShortcutSave",
    match: { key: "s", mod: true },
  },
  {
    categoryFallback: "編集",
    categoryKey: "ssCatEdit",
    id: "save-as",
    keys: ["⌘", "⇧", "S"],
    labelFallback: "名前を付けて保存",
    labelKey: "ssShortcutSaveAs",
    match: { key: "s", mod: true, shift: true },
  },
  {
    categoryFallback: "編集",
    categoryKey: "ssCatEdit",
    id: "format",
    keys: ["⌥", "⇧", "F"],
    labelFallback: "コードを整形",
    labelKey: "ssShortcutFormat",
    match: { alt: true, key: "f", shift: true },
  },
  {
    categoryFallback: "実行",
    categoryKey: "ssCatRun",
    id: "run",
    keys: ["⌘", "Enter"],
    labelFallback: "実行する",
    labelKey: "ssShortcutRun",
    match: { key: "enter", mod: true },
  },
  {
    categoryFallback: "実行",
    categoryKey: "ssCatRun",
    id: "stop",
    keys: ["⌘", "."],
    labelFallback: "実行を停止",
    labelKey: "ssShortcutStop",
    match: { key: ".", mod: true },
  },
  {
    categoryFallback: "実行",
    categoryKey: "ssCatRun",
    id: "test",
    keys: ["⌘", "⇧", "T"],
    labelFallback: "テストを実行",
    labelKey: "ssShortcutTest",
    match: { key: "t", mod: true, shift: true },
  },
  {
    categoryFallback: "表示",
    categoryKey: "ssCatView",
    id: "preview",
    keys: ["⌘", "⇧", "P"],
    labelFallback: "プレビューを更新",
    labelKey: "ssShortcutPreview",
    match: { key: "p", mod: true, shift: true },
  },
  {
    categoryFallback: "表示",
    categoryKey: "ssCatView",
    id: "history",
    keys: ["⌘", "J"],
    labelFallback: "履歴を開く",
    labelKey: "ssShortcutHistory",
    match: { key: "j", mod: true },
  },
  {
    categoryFallback: "表示",
    categoryKey: "ssCatView",
    id: "focus",
    keys: ["⌘", "⇧", "M"],
    labelFallback: "集中モードに切り替え",
    labelKey: "ssShortcutFocus",
    match: { key: "m", mod: true, shift: true },
  },
];

function normalizeEventKey(event: KeyboardEvent): string {
  if (event.key === "?" || (event.key === "/" && event.shiftKey)) {
    return "?";
  }
  return event.key.toLowerCase();
}

function matchesShortcut(event: KeyboardEvent, shortcut: ShortcutDef): boolean {
  if (normalizeEventKey(event) !== shortcut.match.key) {
    return false;
  }
  const mod = event.metaKey || event.ctrlKey;
  if (mod !== (shortcut.match.mod ?? false)) {
    return false;
  }
  if (event.shiftKey !== (shortcut.match.shift ?? false)) {
    return false;
  }
  if (event.altKey !== (shortcut.match.alt ?? false)) {
    return false;
  }
  return true;
}

export interface ShortcutSheetProps {
  categories?: readonly string[];
  className?: string;
  defaultQuery?: string;
  highlightMs?: number;
  placeholder?: string;
  shortcuts?: readonly ShortcutDef[];
}

export function ShortcutSheet({
  categories,
  className,
  defaultQuery = "",
  highlightMs = 700,
  placeholder,
  shortcuts,
}: ShortcutSheetProps): ReactNode {
  const t = useI484T();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [query, setQuery] = useState(defaultQuery);
  const highlightTimerRef = useRef<number | null>(null);

  const resolvedShortcuts = useMemo<readonly ShortcutDef[]>(
    () =>
      shortcuts ??
      SHORTCUT_SEEDS.map((seed) => ({
        category: t(seed.categoryKey, seed.categoryFallback),
        id: seed.id,
        keys: seed.keys,
        label: t(seed.labelKey, seed.labelFallback),
        match: seed.match,
      })),
    [shortcuts, t],
  );

  const resolvedCategories =
    categories ?? Array.from(new Set(resolvedShortcuts.map((shortcut) => shortcut.category)));

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.isComposing) {
        return;
      }
      const target = event.target;
      const editing =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (event.key === "Escape" && editing) {
        const field = target as HTMLInputElement | HTMLTextAreaElement;
        if (field.value !== "") {
          event.preventDefault();
          setQuery("");
          return;
        }
      }
      const mod = event.metaKey || event.ctrlKey;
      if (editing && !mod && !event.altKey) {
        return;
      }
      const hit = resolvedShortcuts.find((shortcut) => matchesShortcut(event, shortcut));
      if (!hit) {
        return;
      }
      event.preventDefault();
      setActiveId(hit.id);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(
        () => {
          highlightTimerRef.current = null;
          setActiveId(null);
        },
        Math.max(0, highlightMs),
      );
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
        highlightTimerRef.current = null;
      }
    };
  }, [highlightMs, resolvedShortcuts]);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = resolvedShortcuts.filter((shortcut) => {
    if (normalizedQuery === "") {
      return true;
    }
    return (
      shortcut.label.toLowerCase().includes(normalizedQuery) ||
      shortcut.category.toLowerCase().includes(normalizedQuery) ||
      shortcut.keys.join("").toLowerCase().includes(normalizedQuery)
    );
  });
  const groups = resolvedCategories
    .map((category) => ({
      category,
      items: filtered.filter((shortcut) => shortcut.category === category),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className={cn(styles.proto, className)}>
      <div className={styles.shortcutTop}>
        <div className={styles.searchBox}>
          <MagnifyingGlass
            aria-hidden="true"
            className={styles.searchIcon}
            size={15}
            weight="bold"
          />
          <input
            aria-label={t("ssSearchAria", "ショートカットを検索")}
            autoComplete="off"
            className={styles.searchInput}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={placeholder ?? t("ssSearchPlaceholder", "名前・キーで絞り込み")}
            spellCheck={false}
            type="search"
            value={query}
          />
          {query !== "" ? (
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-label={t("ssClearAria", "検索をクリア")}
              className={styles.searchClear}
              onClick={() => setQuery("")}
              type="button"
            >
              <X aria-hidden="true" size={11} weight="bold" />
            </button>
          ) : null}
        </div>
        <span aria-live="polite" className={styles.monoBadge}>
          {t("ssCount", "{filtered} / {total} 件", {
            filtered: filtered.length,
            total: resolvedShortcuts.length,
          })}
        </span>
        <span className={styles.shortcutHint}>{t("ssHint", "キーを押すと該当行が光ります")}</span>
      </div>
      {groups.length === 0 ? (
        <p className={styles.emptyNote}>{t("ssEmpty", "一致するショートカットがありません")}</p>
      ) : (
        <div className={styles.shortcutGrid}>
          {groups.map((group) => (
            <section className={styles.shortcutGroup} key={group.category}>
              <h3 className={styles.shortcutGroupTitle}>{group.category}</h3>
              <ul className={styles.shortcutList}>
                {group.items.map((shortcut) => {
                  const active = activeId === shortcut.id;
                  return (
                    <li
                      className={styles.shortcutRow}
                      data-active={active ? "true" : "false"}
                      key={shortcut.id}
                    >
                      <span className={styles.shortcutLabel}>{shortcut.label}</span>
                      <span className={styles.shortcutKeys}>
                        {shortcut.keys.map((key) => (
                          <Kbd key={`${shortcut.id}-${key}`}>{key}</Kbd>
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * #23 OnboardingChecklist — completion checklist with grain removal
 * ========================================================================== */

export interface SetupTaskDef {
  code: string;
  detail: string;
  icon?: ReactNode;
  id: string;
  title: string;
}

export interface OnboardingChecklistProps {
  className?: string;
  defaultCompletedIds?: readonly string[];
  onComplete?: (id: string) => void;
  onReset?: () => void;
  progressLabel?: string;
  resetLabel?: string;
  tasks?: readonly SetupTaskDef[];
}

export function OnboardingChecklist({
  className,
  defaultCompletedIds = [],
  onComplete,
  onReset,
  progressLabel,
  resetLabel,
  tasks,
}: OnboardingChecklistProps): ReactNode {
  const t = useI484T();
  const reducedMotion = usePrefersReducedMotion();
  const resolvedTasks: readonly SetupTaskDef[] = tasks ?? [
    {
      code: "01",
      detail: t("ocProfileDetail", "表示名とアバターを登録"),
      icon: <UserCircle aria-hidden="true" size={16} weight="bold" />,
      id: "profile",
      title: t("ocProfileTitle", "プロフィールを設定"),
    },
    {
      code: "02",
      detail: t("ocPaletteDetail", "アクセントとテーマを決定"),
      icon: <Palette aria-hidden="true" size={16} weight="bold" />,
      id: "palette",
      title: t("ocPaletteTitle", "配色トークンを選ぶ"),
    },
    {
      code: "03",
      detail: t("ocWorksDetail", "画像とキャプションを追加"),
      icon: <ImageSquare aria-hidden="true" size={16} weight="bold" />,
      id: "works",
      title: t("ocWorksTitle", "最初の作品を登録"),
    },
    {
      code: "04",
      detail: t("ocPublishDetail", "URL と公開範囲を確認"),
      icon: <Globe aria-hidden="true" size={16} weight="bold" />,
      id: "publish",
      title: t("ocPublishTitle", "公開設定を確認"),
    },
  ];
  const [completedIds, setCompletedIds] = useState<string[]>(() => [...defaultCompletedIds]);
  const remaining = resolvedTasks.filter((task) => !completedIds.includes(task.id));
  const doneCount = resolvedTasks.length - remaining.length;
  const allDone = resolvedTasks.length > 0 && doneCount === resolvedTasks.length;

  function completeTask(id: string): void {
    setCompletedIds((previous) => {
      if (previous.includes(id)) {
        return previous;
      }
      return [...previous, id];
    });
    onComplete?.(id);
  }

  function reset(): void {
    setCompletedIds([]);
    onReset?.();
  }

  return (
    <div className={cn(styles.proto, className)}>
      <section
        aria-label={t("ocAria", "オンボーディングチェックリスト")}
        className={styles.setupCard}
      >
        <header className={styles.setupHead}>
          <Progress
            label={
              progressLabel ??
              t("ocProgress", "{done} / {total} 完了", {
                done: doneCount,
                total: resolvedTasks.length,
              })
            }
            max={Math.max(1, resolvedTasks.length)}
            value={doneCount}
          />
        </header>
        <div className={styles.setupBody}>
          <AutoHeightGrain>
            <div className={styles.setupStack}>
              <GrainList ariaLabel={t("ocListAria", "残りのセットアップ")} as="ul" gap="sm">
                {remaining.map((task) => (
                  <GrainListItem as="li" key={task.id}>
                    <button
                      data-i484-surface="grain"
                      data-i484-press="grain"
                      data-i484-focus="ring"
                      aria-label={t("ocCompleteAriaFull", "{title} {detail} {code} を完了にする", {
                        code: task.code,
                        detail: task.detail,
                        title: task.title,
                      })}
                      className={styles.taskRow}
                      onClick={() => completeTask(task.id)}
                      type="button"
                    >
                      <span aria-hidden="true" className={styles.taskCheck}>
                        <Check className={styles.taskCheckMark} size={12} weight="bold" />
                      </span>
                      <span aria-hidden="true" className={styles.taskIcon}>
                        {task.icon ? (
                          task.icon
                        ) : (
                          <CheckCircle aria-hidden="true" size={16} weight="bold" />
                        )}
                      </span>
                      <span className={styles.taskText}>
                        <span className={styles.taskTitle}>{task.title}</span>{" "}
                        <span className={styles.taskDetail}>{task.detail}</span>
                      </span>{" "}
                      <span className={styles.taskCode}>{task.code}</span>
                    </button>
                  </GrainListItem>
                ))}
              </GrainList>
              {allDone ? (
                <div aria-live="polite" className={styles.setupDone}>
                  <span aria-hidden="true" className={styles.doneIcon}>
                    <CheckCircle size={24} weight="bold" />
                  </span>
                  <div className={styles.doneText}>
                    <Stamp
                      animate={!reducedMotion}
                      code={<Check aria-hidden="true" size={11} weight="bold" />}
                      label={t("ocDoneLabel", "SETUP DONE")}
                      tone="success"
                    />
                    <p className={styles.doneNote}>
                      {t("ocDoneNote", "{done} / {total} 完了 — すべての準備が整いました", {
                        done: doneCount,
                        total: resolvedTasks.length,
                      })}
                    </p>
                  </div>
                  <button
                    data-i484-surface="grain"
                    data-i484-press="grain"
                    data-i484-focus="ring"
                    className={cn(styles.btn, styles.btnGhost)}
                    onClick={reset}
                    type="button"
                  >
                    <ArrowCounterClockwise aria-hidden="true" size={13} weight="bold" />
                    {resetLabel ?? t("ocReset", "リセット")}
                  </button>
                </div>
              ) : null}
            </div>
          </AutoHeightGrain>
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * #24 SystemStatusStrip — quiet status bar with 3-cube state indicator
 * ========================================================================== */

export type SystemStatusTone = "success" | "ink" | "warning";

export interface SystemStatusDef {
  code: string;
  cubes: readonly [boolean, boolean, boolean];
  id: string;
  label: string;
  note: string;
  tone: SystemStatusTone;
}

export interface SystemStatusStripProps {
  actionHref?: string;
  actionLabel?: string;
  className?: string;
  defaultStatusId?: string;
  onAction?: (status: SystemStatusDef) => void;
  statuses?: readonly SystemStatusDef[];
}

export function SystemStatusStrip({
  actionHref = "#consult",
  actionLabel,
  className,
  defaultStatusId = "active",
  onAction,
  statuses,
}: SystemStatusStripProps): ReactNode {
  const t = useI484T();
  const resolvedStatuses: readonly SystemStatusDef[] =
    statuses && statuses.length > 0
      ? statuses
      : [
          {
            code: "01",
            cubes: [true, true, true],
            id: "active",
            label: t("sysActiveLabel", "稼働中"),
            note: t("sysActiveNote", "通常稼働中 — 返信は 1 営業日以内"),
            tone: "success",
          },
          {
            code: "02",
            cubes: [true, true, false],
            id: "open",
            label: t("sysOpenLabel", "相談受付可"),
            note: t("sysOpenNote", "制作・監修の相談を受付中 — 残り 2 枠"),
            tone: "success",
          },
          {
            code: "03",
            cubes: [true, true, true],
            id: "focus",
            label: t("sysFocusLabel", "集中制作中"),
            note: t("sysFocusNote", "納品を優先 — 返信は夜間にまとめて"),
            tone: "ink",
          },
          {
            code: "04",
            cubes: [true, false, false],
            id: "maintenance",
            label: t("sysMaintenanceLabel", "メンテナンス"),
            note: t("sysMaintenanceNote", "サイト更新中 — 復旧までしばらくお待ちください"),
            tone: "warning",
          },
        ];
  const [statusId, setStatusId] = useState(defaultStatusId);
  const [actionMessage, setActionMessage] = useState("");
  const current = resolvedStatuses.find((def) => def.id === statusId) ?? resolvedStatuses[0];
  if (!current) {
    return null;
  }

  function handleAction(event: ReactMouseEvent<HTMLAnchorElement>): void {
    event.preventDefault();
    const openStatus =
      resolvedStatuses.find((def) => def.id === "open") ??
      resolvedStatuses.find((def) => def.id !== statusId) ??
      current;
    if (!openStatus) {
      return;
    }
    const changed = openStatus.id !== statusId;
    if (changed) {
      setStatusId(openStatus.id);
    }
    setActionMessage(
      changed
        ? t("sysSwitchedOpen", "相談受付可に切り替えました")
        : t("sysConsultOpen", "相談受付可 — そのままご相談いただけます"),
    );
    onAction?.(openStatus);
  }

  return (
    <div className={cn(styles.proto, className)}>
      <section
        aria-label={t("sysAria", "稼働・制作相談ステータス")}
        className={styles.statusBar}
        data-tone={current.tone}
      >
        <span aria-hidden="true" className={styles.cubes}>
          <span
            className={styles.cube}
            data-on={current.cubes[0] ? "true" : "false"}
            key={`${current.id}-1`}
          />
          <span
            className={styles.cube}
            data-on={current.cubes[1] ? "true" : "false"}
            key={`${current.id}-2`}
          />
          <span
            className={styles.cube}
            data-on={current.cubes[2] ? "true" : "false"}
            key={`${current.id}-3`}
          />
        </span>
        <output className={styles.statusText}>
          <span className={styles.statusLabel} key={current.id}>
            {current.label}
          </span>
          <span className={styles.statusNote} key={`${current.id}-note`}>
            {current.note}
          </span>
        </output>
        <a
          className={styles.statusLink}
          data-i484-focus="ring"
          data-i484-press="grain"
          href={actionHref}
          onClick={handleAction}
        >
          {actionLabel ?? t("sysAction", "制作を相談する")}
          <ArrowRight aria-hidden="true" size={13} weight="bold" />
        </a>
      </section>
      <fieldset className={styles.statusSwitcher}>
        <legend className={styles.srOnly}>{t("sysSwitcherLegend", "ステータスを切り替え")}</legend>
        {resolvedStatuses.map((def) => (
          <button
            data-i484-press="grain"
            data-i484-focus="ring"
            aria-pressed={def.id === statusId}
            className={styles.statusSwitchBtn}
            key={def.id}
            onClick={() => setStatusId(def.id)}
            type="button"
          >
            <span aria-hidden="true" className={styles.statusSwitchCode}>
              {def.code}
            </span>
            {def.label}
          </button>
        ))}
      </fieldset>
      <span aria-live="polite" className={styles.srOnly}>
        {actionMessage}
      </span>
    </div>
  );
}
