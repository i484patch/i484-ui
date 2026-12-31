/* oxlint-disable react/iframe-missing-sandbox -- The YouTube IFrame API requires allow-scripts + allow-same-origin to receive postMessage controls. */
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Clock,
  CornersIn,
  CornersOut,
  Desktop,
  DeviceMobile,
  DeviceTablet,
  FileCode,
  Globe,
  House,
  List,
  LockSimple,
  MapTrifold,
  Pause,
  Play,
  SpeakerHigh,
  SpeakerSlash,
  SquaresFour,
  TerminalWindow,
  Waveform,
  X,
} from "@phosphor-icons/react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { CopyButton } from "./copy-button.tsx";
import { useI484T } from "./i18n.tsx";

import styles from "./portfolio-embeds.module.css";

/* --------------------------------------------------------------------------
 * Shared primitives
 * ------------------------------------------------------------------------ */

interface SwitchOption<T extends string> {
  icon?: ReactNode;
  label: string;
  value: T;
}

interface SegmentedSwitchProps<T extends string> {
  ariaLabel: string;
  onChange: (value: T) => void;
  options: readonly SwitchOption<T>[];
  size?: "md" | "sm";
  value: T;
}

function SegmentedSwitch<T extends string>({
  ariaLabel,
  onChange,
  options,
  size = "sm",
  value,
}: SegmentedSwitchProps<T>) {
  return (
    <fieldset aria-label={ariaLabel} className={styles.segGroup} data-size={size}>
      {options.map((option) => (
        <button
          data-i484-press="grain"
          data-i484-focus="ring"
          aria-pressed={value === option.value}
          className={styles.segBtn}
          key={option.value}
          onClick={() => onChange(option.value)}
          type="button"
        >
          {option.icon ? (
            <span aria-hidden="true" className={styles.segIcon}>
              {option.icon}
            </span>
          ) : null}
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}

function formatClock(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "00:00";
  }
  const safe = Math.floor(Math.round(totalSeconds * 100) / 100);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/* --------------------------------------------------------------------------
 * VideoFrame — framed motion specimen + custom rigid player
 * ------------------------------------------------------------------------ */

const VIDEO_DEMO_DURATION_SECONDS = 102;
const VIDEO_TICK_SECONDS = 0.2;
const VIDEO_EXIT_MS = 110;

type VideoSpeedId = "0.5" | "1" | "1.25" | "1.5" | "2";

const VIDEO_SPEED_VALUES: Record<VideoSpeedId, number> = {
  "0.5": 0.5,
  "1": 1,
  "1.25": 1.25,
  "1.5": 1.5,
  "2": 2,
};

const VIDEO_SPEED_OPTIONS = [
  { label: "0.5×", value: "0.5" },
  { label: "1.0×", value: "1" },
  { label: "1.25×", value: "1.25" },
  { label: "1.5×", value: "1.5" },
  { label: "2.0×", value: "2" },
] as const satisfies readonly SwitchOption<VideoSpeedId>[];

export interface VideoFrameProps {
  /** Optional caption/label below the dish. */
  caption?: string;
  /** Optional WebVTT captions URL for the native video track. */
  captionsSrc?: string;
  className?: string;
  /** Demo timeline duration when neither `src` nor `youtubeId` is provided. */
  durationSeconds?: number;
  /** Frame metadata shown at the top-right of the specimen head. */
  meta?: string;
  /** Local or remote video URL; renders a native `<video>` player. */
  poster?: string;
  /** Native video source URL. Takes precedence over `youtubeId`. */
  src?: string;
  /** Player title shown in the modal. */
  title?: string;
  /** YouTube video id; renders an embed driven through the IFrame API postMessage bridge. */
  youtubeId?: string;
}

function videoChapterLabel(time: number, duration: number): string {
  if (duration <= 0) {
    return "01";
  }
  const ratio = time / duration;
  if (ratio < 1 / 3) {
    return "01 — 朝の輪郭";
  }
  if (ratio < 2 / 3) {
    return "02 — 道と窓";
  }
  return "03 — 交差点";
}

function SpecimenPoster() {
  return (
    <div aria-hidden="true" className={styles.vPoster}>
      <span className={styles.vPosterSlabA} />
      <span className={styles.vPosterSlabB} />
      <span className={styles.vPosterSlabC} />
      <span className={styles.vPosterHairlineA} />
      <span className={styles.vPosterHairlineB} />
      <span className={styles.vPosterCredit}>SHIKAKU — MOTION STUDY / 2025</span>
      <span className={styles.vPosterIndex}>01</span>
    </div>
  );
}

export function VideoFrame({
  className,
  src,
  captionsSrc,
  youtubeId,
  poster,
  title,
  caption,
  meta = "16:9 / 4K / 01:42",
  durationSeconds,
}: VideoFrameProps) {
  const t = useI484T();
  const modalTitleId = useId();
  const [modalPhase, setModalPhase] = useState<"closed" | "open" | "closing">("closed");
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [speedId, setSpeedId] = useState<VideoSpeedId>("1");
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [duration, setDuration] = useState(() =>
    Math.max(0.1, durationSeconds ?? VIDEO_DEMO_DURATION_SECONDS),
  );
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const modalRef = useRef<HTMLDialogElement | null>(null);

  const mode: "native" | "youtube" | "demo" = src ? "native" : youtubeId ? "youtube" : "demo";
  const resolvedTitle = title ?? "街の輪郭 — SHIKAKU / 4K MASTER";
  const resolvedCaption = caption ?? "01:42 / 4K / DEMO";
  const speedValue = VIDEO_SPEED_VALUES[speedId];

  const openModal = useCallback(() => {
    setTime(0);
    setPlaying(true);
    setModalPhase("open");
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  }, []);

  const closeModal = useCallback(() => {
    setPlaying(false);
    setModalPhase((phase) => (phase === "open" ? "closing" : phase));
  }, []);

  useEffect(() => {
    if (modalPhase !== "closing") {
      return;
    }
    const timer = window.setTimeout(() => setModalPhase("closed"), VIDEO_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [modalPhase]);

  useEffect(() => {
    if (modalPhase !== "open") {
      return;
    }
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        closeModal();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalPhase, closeModal]);

  useEffect(() => {
    if (modalPhase !== "open") {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [modalPhase]);

  useEffect(() => {
    const handleFullscreen = (): void => {
      setFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreen);
    return () => document.removeEventListener("fullscreenchange", handleFullscreen);
  }, []);

  const isPlaying = playing && time < duration;

  // Offline / demo mode: advance the timeline with a rigid deterministic clock.
  useEffect(() => {
    if (modalPhase !== "open" || mode !== "demo" || !isPlaying) {
      return;
    }
    const timer = window.setInterval(() => {
      setTime((previous) => Math.min(previous + VIDEO_TICK_SECONDS * speedValue, duration));
    }, 200);
    return () => window.clearInterval(timer);
  }, [modalPhase, mode, isPlaying, duration, speedValue]);

  // Native video synchronisation.
  useEffect(() => {
    if (mode !== "native") {
      return;
    }
    const video = videoRef.current;
    if (!video) {
      return;
    }
    video.playbackRate = speedValue;
    video.muted = muted;
    if (modalPhase !== "open") {
      return;
    }
    if (playing) {
      if (typeof video.play === "function") {
        try {
          const result = video.play() as Promise<void> | undefined;
          if (result && typeof result.catch === "function") {
            void result.catch(() => {});
          }
        } catch {
          // jsdom and some embedded browsers do not implement media playback.
        }
      }
    } else if (typeof video.pause === "function") {
      video.pause();
    }
  }, [mode, modalPhase, playing, speedValue, muted]);

  const sendYouTubeCommand = useCallback((func: string, args: unknown[] = []) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ args, event: "command", func }),
        "*",
      );
    } catch {
      // Cross-origin postMessage can be blocked in sandboxed previews; controls remain visual.
    }
  }, []);

  useEffect(() => {
    if (mode !== "youtube" || modalPhase !== "open") {
      return;
    }
    sendYouTubeCommand(playing ? "playVideo" : "pauseVideo");
  }, [mode, modalPhase, playing, sendYouTubeCommand]);

  useEffect(() => {
    if (mode !== "youtube") {
      return;
    }
    sendYouTubeCommand("setPlaybackRate", [speedValue]);
  }, [mode, speedValue, sendYouTubeCommand]);

  useEffect(() => {
    if (mode !== "youtube") {
      return;
    }
    sendYouTubeCommand(muted ? "mute" : "unMute");
  }, [mode, muted, sendYouTubeCommand]);

  // YouTube timeline fallback clock (keeps the custom bar responsive between iframe updates).
  useEffect(() => {
    if (modalPhase !== "open" || mode !== "youtube" || !isPlaying) {
      return;
    }
    const timer = window.setInterval(() => {
      setTime((previous) => Math.min(previous + VIDEO_TICK_SECONDS * speedValue, duration));
    }, 200);
    return () => window.clearInterval(timer);
  }, [modalPhase, mode, isPlaying, duration, speedValue]);

  useEffect(() => {
    if (mode !== "youtube") {
      return;
    }
    function handleMessage(event: MessageEvent): void {
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) {
        return;
      }
      try {
        const payload = (typeof event.data === "string" ? JSON.parse(event.data) : event.data) as {
          info?: { currentTime?: number; duration?: number; playerState?: number };
        };
        const info = payload?.info;
        if (!info) {
          return;
        }
        if (typeof info.currentTime === "number" && Number.isFinite(info.currentTime)) {
          setTime(Math.max(0, Math.min(info.currentTime, duration)));
        }
        if (
          typeof info.duration === "number" &&
          Number.isFinite(info.duration) &&
          info.duration > 0
        ) {
          setDuration(info.duration);
        }
        if (info.playerState === 0) {
          setPlaying(false);
        }
      } catch {
        // Ignore unrelated or malformed messages.
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [duration, mode]);

  function seek(nextTime: number): void {
    const clamped = Math.max(0, Math.min(nextTime, duration));
    setTime(clamped);
    if (mode === "native" && videoRef.current) {
      videoRef.current.currentTime = clamped;
    }
    if (mode === "youtube") {
      sendYouTubeCommand("seekTo", [clamped, true]);
    }
  }

  function togglePlayback(): void {
    if (time >= duration) {
      seek(0);
      setPlaying(true);
      return;
    }
    setPlaying((value) => !value);
  }

  function changeSpeed(next: VideoSpeedId): void {
    setSpeedId(next);
    if (mode === "native" && videoRef.current) {
      videoRef.current.playbackRate = VIDEO_SPEED_VALUES[next];
    }
  }

  async function toggleFullscreen(): Promise<void> {
    if (typeof document !== "undefined" && document.fullscreenElement) {
      try {
        await document.exitFullscreen?.();
      } catch {
        setFullscreen(false);
      }
      return;
    }
    const node = modalRef.current;
    if (node && typeof node.requestFullscreen === "function") {
      try {
        await node.requestFullscreen();
        return;
      } catch {
        // Fall through to the in-document fixed fullscreen mode.
      }
    }
    setFullscreen((value) => !value);
  }

  const progressPercent = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;
  const playbackLabel = isPlaying
    ? t("vfPlaying", "再生中")
    : time >= duration
      ? t("vfEnded", "再生終了")
      : t("vfPaused", "一時停止");
  const youtubeSrc = youtubeId
    ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?enablejsapi=1&playsinline=1&rel=0&modestbranding=1&controls=0`
    : "";

  return (
    <div className={cn(styles.vRoot, className)}>
      <figure className={styles.vFrame}>
        <div className={styles.vHead}>
          <span className={styles.vHeadLabel}>
            <span aria-hidden="true" className={styles.vHeadSquare} />
            SPECIMEN 01 — MOTION REEL
          </span>
          <span className={styles.vHeadMeta}>{meta}</span>
        </div>

        <div className={styles.vPlate}>
          <SpecimenPoster />
          <button
            data-i484-focus="ring"
            aria-haspopup="dialog"
            aria-label={t("vfPlayAria", "街の輪郭を再生する")}
            className={styles.vPlayCube}
            onClick={openModal}
            type="button"
          >
            <Play aria-hidden="true" size={22} weight="bold" />
          </button>
        </div>

        <figcaption className={styles.vFoot}>
          <span className={styles.vFootSpec}>{resolvedCaption}</span>
          <span className={styles.vFootHint}>{t("vfClickToPlay", "クリックで再生")}</span>
          <span className={styles.vFootMeta}>FIELD 01 — SHIKAKU</span>
        </figcaption>
      </figure>

      {modalPhase !== "closed" ? (
        <div className={styles.vOverlay} data-phase={modalPhase}>
          <dialog
            aria-labelledby={modalTitleId}
            aria-modal="true"
            className={styles.vModal}
            data-fullscreen={fullscreen ? "true" : "false"}
            open
            ref={modalRef}
          >
            <div className={styles.vModalHead}>
              <div className={styles.vModalHeading}>
                <span className={styles.vModalKicker}>
                  {t("vfNowPlaying", "NOW PLAYING")} — {videoChapterLabel(time, duration)}
                </span>
                <h3 className={styles.vModalTitle} id={modalTitleId}>
                  {resolvedTitle}
                </h3>
              </div>
              <button
                data-i484-press="grain"
                data-i484-focus="ring"
                aria-label={t("vfClose", "再生モーダルを閉じる")}
                className={styles.vCloseBtn}
                onClick={closeModal}
                type="button"
              >
                <X aria-hidden="true" size={16} weight="bold" />
              </button>
            </div>

            <div className={styles.vModalViewport} data-playing={isPlaying ? "true" : "false"}>
              {mode === "native" ? (
                <video
                  aria-label={resolvedTitle}
                  className={styles.vMedia}
                  muted={muted}
                  onEnded={() => setPlaying(false)}
                  onLoadedMetadata={(event) => {
                    const nextDuration = event.currentTarget.duration;
                    if (Number.isFinite(nextDuration) && nextDuration > 0) {
                      setDuration(nextDuration);
                    }
                  }}
                  onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
                  playsInline
                  poster={poster}
                  preload="metadata"
                  ref={videoRef}
                  src={src}
                >
                  <track
                    kind="captions"
                    label={t("vfCaptions", "字幕")}
                    src={captionsSrc}
                    srcLang="ja"
                  />
                </video>
              ) : null}
              {mode === "youtube" ? (
                <iframe
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                  className={styles.vIframe}
                  ref={iframeRef}
                  referrerPolicy="strict-origin-when-cross-origin"
                  sandbox="allow-scripts allow-same-origin allow-presentation"
                  src={youtubeSrc}
                  title={t("vfIframeTitle", "YouTube 動画プレーヤー")}
                />
              ) : null}
              {mode === "demo" ? (
                <>
                  <SpecimenPoster />
                  <div aria-hidden="true" className={styles.vModalStatus}>
                    <span data-playing={isPlaying ? "true" : "false"}>{playbackLabel}</span>
                    <span>{formatClock(time)}</span>
                  </div>
                </>
              ) : null}
            </div>

            <div className={styles.vControlBar}>
              <button
                data-i484-press="grain"
                data-i484-focus="ring"
                aria-label={isPlaying ? t("vfPause", "一時停止") : t("vfPlay", "再生")}
                className={styles.vTransportPlay}
                onClick={togglePlayback}
                type="button"
              >
                {isPlaying ? (
                  <Pause aria-hidden="true" size={16} weight="bold" />
                ) : (
                  <Play aria-hidden="true" size={16} weight="bold" />
                )}
              </button>
              <div className={styles.vScrubWrap}>
                <div aria-hidden="true" className={styles.vScrubTrack}>
                  <span className={styles.vScrubFill} style={{ width: `${progressPercent}%` }} />
                </div>
                <span
                  aria-hidden="true"
                  className={styles.vScrubMarker}
                  style={{ insetInlineStart: `${progressPercent}%` }}
                />
                <input
                  aria-label={t("vfScrub", "再生位置")}
                  aria-valuetext={`${formatClock(time)} / ${formatClock(duration)}`}
                  className={styles.vScrub}
                  max={duration}
                  min={0}
                  onChange={(event) => seek(Number(event.target.value))}
                  step={0.5}
                  type="range"
                  value={Math.min(time, duration)}
                />
              </div>
              <span className={styles.vTime}>
                {formatClock(time)} / {formatClock(duration)}
              </span>
              <div className={styles.vSpeedGroup}>
                <SegmentedSwitch
                  ariaLabel={t("vfSpeed", "再生速度")}
                  onChange={(value) => changeSpeed(value)}
                  options={VIDEO_SPEED_OPTIONS}
                  value={speedId}
                />
              </div>
              <button
                data-i484-surface="grain"
                data-i484-press="grain"
                data-i484-focus="ring"
                aria-label={muted ? t("vfUnmute", "ミュート解除") : t("vfMute", "ミュート")}
                aria-pressed={muted}
                className={styles.vIconBtn}
                onClick={() => setMuted((value) => !value)}
                type="button"
              >
                {muted ? (
                  <SpeakerSlash aria-hidden="true" size={16} weight="bold" />
                ) : (
                  <SpeakerHigh aria-hidden="true" size={16} weight="bold" />
                )}
              </button>
              <button
                data-i484-surface="grain"
                data-i484-press="grain"
                data-i484-focus="ring"
                aria-label={
                  fullscreen
                    ? t("vfExitFullscreen", "全画面を終了")
                    : t("vfFullscreen", "全画面表示")
                }
                aria-pressed={fullscreen}
                className={styles.vIconBtn}
                onClick={() => void toggleFullscreen()}
                type="button"
              >
                {fullscreen ? (
                  <CornersIn aria-hidden="true" size={16} weight="bold" />
                ) : (
                  <CornersOut aria-hidden="true" size={16} weight="bold" />
                )}
              </button>
            </div>
          </dialog>
        </div>
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * #02 BrowserFrame — 硬質ブラウザ窓
 * ------------------------------------------------------------------------ */

interface KumoWork {
  id: string;
  index: string;
  jp: string;
  kind: string;
  note: string;
  summary: string;
  title: string;
  year: string;
}

const KUMO_WORKS = [
  {
    id: "kumo-grammar",
    index: "01",
    jp: "雲の組版",
    kind: "EDITORIAL",
    note: "A4 / 192P / 2C PRINT",
    summary: "余白と罫線だけで構成する、建築事務所の作品集。",
    title: "KUMO GRAMMAR",
    year: "2025",
  },
  {
    id: "shirasu-hall",
    index: "02",
    jp: "白州のホール",
    kind: "IDENTITY",
    note: "LOGO / SIGN / GUIDE",
    summary: "火山灰の質感を 1px の格子に翻訳したサイン計画。",
    title: "SHIRASU HALL",
    year: "2024",
  },
  {
    id: "toka-map",
    index: "03",
    jp: "灯火の地図",
    kind: "WEB APP",
    note: "UI / MAP / MOTION",
    summary: "夜間の歩行を静かに補助するモノクロ地図アプリ。",
    title: "TŌKA MAP",
    year: "2024",
  },
] as const satisfies readonly KumoWork[];

type KumoWorkId = (typeof KUMO_WORKS)[number]["id"];
type BrowserView = "index" | "profile" | "works";
type BrowserDevice = "desktop" | "mobile";

interface BrowserEntry {
  view: BrowserView;
  workId: KumoWorkId;
}

interface BrowserNav {
  cursor: number;
  entries: BrowserEntry[];
}

const KUMO_DEFAULT_WORK = KUMO_WORKS[0];
const KUMO_DEFAULT_ID: KumoWorkId = KUMO_DEFAULT_WORK.id;
const KUMO_ORIGIN = "https://kumo.studio";

const KUMO_VIEWS = [
  { id: "index", label: "Index" },
  { id: "works", label: "Works" },
  { id: "profile", label: "Profile" },
] as const satisfies readonly { id: BrowserView; label: string }[];

const BROWSER_DEVICE_OPTIONS = [
  {
    icon: <Desktop aria-hidden="true" size={13} weight="bold" />,
    label: "Desktop",
    value: "desktop",
  },
  {
    icon: <DeviceMobile aria-hidden="true" size={13} weight="bold" />,
    label: "Mobile",
    value: "mobile",
  },
] as const satisfies readonly SwitchOption<BrowserDevice>[];

const INITIAL_BROWSER_ENTRY: BrowserEntry = { view: "index", workId: KUMO_DEFAULT_ID };
const INITIAL_BROWSER_NAV: BrowserNav = { cursor: 0, entries: [INITIAL_BROWSER_ENTRY] };

function buildKumoUrl(entry: BrowserEntry): string {
  if (entry.view === "works") {
    const work = KUMO_WORKS.find((item) => item.id === entry.workId) ?? KUMO_DEFAULT_WORK;
    return `${KUMO_ORIGIN}/works/${work.id}`;
  }
  if (entry.view === "profile") {
    return `${KUMO_ORIGIN}/profile`;
  }
  return `${KUMO_ORIGIN}/`;
}

export interface BrowserFrameProps {
  /** Custom page content rendered inside the 1px browser viewport. */
  children?: ReactNode;
  className?: string;
  /** Accessible name for the embedded page region. */
  title?: string;
  /** Static address shown in the chrome URL bar (overrides the built-in specimen navigation). */
  url?: string;
}

export function BrowserFrame({ className, url, title, children }: BrowserFrameProps) {
  const t = useI484T();
  const [nav, setNav] = useState<BrowserNav>(INITIAL_BROWSER_NAV);
  const [device, setDevice] = useState<BrowserDevice>("desktop");
  const [reloadKey, setReloadKey] = useState(0);

  const entry = nav.entries[nav.cursor] ?? INITIAL_BROWSER_ENTRY;
  const selectedWork = KUMO_WORKS.find((work) => work.id === entry.workId) ?? KUMO_DEFAULT_WORK;
  const currentUrl = url ?? buildKumoUrl(entry);

  function navigate(next: BrowserEntry): void {
    setNav((previous) => {
      const current = previous.entries[previous.cursor] ?? INITIAL_BROWSER_ENTRY;
      if (current.view === next.view && current.workId === next.workId) {
        return previous;
      }
      const entries = [...previous.entries.slice(0, previous.cursor + 1), next];
      return { cursor: entries.length - 1, entries };
    });
  }

  function goBack(): void {
    setNav((previous) =>
      previous.cursor > 0 ? { ...previous, cursor: previous.cursor - 1 } : previous,
    );
  }

  function goForward(): void {
    setNav((previous) =>
      previous.cursor < previous.entries.length - 1
        ? { ...previous, cursor: previous.cursor + 1 }
        : previous,
    );
  }

  return (
    <div className={cn(styles.bRoot, className)}>
      <div className={styles.bFrame}>
        <div className={styles.bChrome}>
          <div className={styles.bNavCluster}>
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-label={t("bfBack", "前のページへ戻る")}
              className={styles.bIconBtn}
              disabled={nav.cursor === 0}
              onClick={goBack}
              type="button"
            >
              <ArrowLeft aria-hidden="true" size={15} weight="bold" />
            </button>
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-label={t("bfForward", "次のページへ進む")}
              className={styles.bIconBtn}
              disabled={nav.cursor >= nav.entries.length - 1}
              onClick={goForward}
              type="button"
            >
              <ArrowRight aria-hidden="true" size={15} weight="bold" />
            </button>
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-label={t("bfReload", "再読み込み")}
              className={styles.bIconBtn}
              onClick={() => setReloadKey((value) => value + 1)}
              type="button"
            >
              <ArrowClockwise aria-hidden="true" size={15} weight="bold" />
            </button>
          </div>
          <div className={styles.bUrl} title={currentUrl}>
            <LockSimple aria-hidden="true" size={13} weight="bold" />
            <span className={styles.bUrlText}>{currentUrl}</span>
          </div>
          <CopyButton
            copiedLabel={t("copied", "コピー済み")}
            label={t("bfCopyUrl", "URLコピー")}
            size="sm"
            value={currentUrl}
          />
        </div>

        <div className={styles.bSubBar}>
          <span className={styles.bSubLabel}>SPECIMEN / BROWSER FRAME</span>
          <SegmentedSwitch
            ariaLabel={t("bfDeviceToggle", "表示幅を切り替える")}
            onChange={setDevice}
            options={BROWSER_DEVICE_OPTIONS}
            value={device}
          />
        </div>

        <div className={styles.bViewport}>
          <section
            aria-label={title ?? t("bfDemoAria", "KUMO STUDIO の標本ページ")}
            className={styles.bPage}
            data-device={device}
            key={reloadKey}
          >
            <div className={styles.bSiteHead}>
              <button
                data-i484-press="row"
                data-i484-focus="ring"
                className={styles.bBrand}
                onClick={() => navigate({ view: "index", workId: entry.workId })}
                type="button"
              >
                <span aria-hidden="true" className={styles.bBrandMark}>
                  K
                </span>
                <span className={styles.bBrandText}>
                  KUMO <span>STUDIO</span>
                </span>
              </button>
              <nav
                aria-label={t("bfSiteNavAria", "標本ページ内のナビゲーション")}
                className={styles.bSiteNav}
              >
                {KUMO_VIEWS.map((view) => (
                  <button
                    data-i484-press="grain"
                    data-i484-focus="ring"
                    aria-current={entry.view === view.id ? "page" : undefined}
                    className={styles.bSiteNavBtn}
                    key={view.id}
                    onClick={() => navigate({ view: view.id, workId: entry.workId })}
                    type="button"
                  >
                    {view.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className={styles.bSiteBody} key={`${entry.view}-${entry.workId}`}>
              {children}
              {!children && entry.view === "index" ? (
                <div className={styles.bIndex}>
                  <div className={styles.bIndexCopy}>
                    <p className={styles.bKicker}>INDEPENDENT DESIGN OFFICE — KYOTO / EST. 2018</p>
                    <h3 className={styles.bHeroTitle}>
                      静かな構図を、
                      <br />
                      紙の上に。
                    </h3>
                    <p className={styles.bHeroLead}>
                      編集・識別・ウェブの領域を横断し、余白と罫線だけで輪郭を立ち上げる小さなデザイン事務所です。
                    </p>
                    <div className={styles.bHeroActions}>
                      <button
                        data-i484-press="grain"
                        data-i484-focus="ring"
                        className={styles.bPrimaryBtn}
                        onClick={() => navigate({ view: "works", workId: KUMO_DEFAULT_ID })}
                        type="button"
                      >
                        Works を見る
                        <ArrowUpRight aria-hidden="true" size={14} weight="bold" />
                      </button>
                      <button
                        data-i484-press="grain"
                        data-i484-focus="ring"
                        className={styles.bTextBtn}
                        onClick={() => navigate({ view: "profile", workId: entry.workId })}
                        type="button"
                      >
                        Profile
                        <ArrowRight aria-hidden="true" size={13} weight="bold" />
                      </button>
                    </div>
                  </div>
                  <div aria-hidden="true" className={styles.bIndexPlate}>
                    <span className={styles.bPlateGrid} />
                    <span className={styles.bPlateBlockA} />
                    <span className={styles.bPlateBlockB} />
                    <span className={styles.bPlateLabel}>FIG. 01 — GRAMMAR</span>
                  </div>
                </div>
              ) : null}

              {!children && entry.view === "works" ? (
                <div className={styles.bWorks}>
                  <div className={styles.bWorkList}>
                    <p className={styles.bSectionLabel}>SELECTED WORKS — 03</p>
                    {KUMO_WORKS.map((work) => (
                      <button
                        data-i484-press="grain"
                        data-i484-focus="ring"
                        aria-pressed={selectedWork.id === work.id}
                        className={styles.bWorkItem}
                        key={work.id}
                        onClick={() => navigate({ view: "works", workId: work.id })}
                        type="button"
                      >
                        <span className={styles.bWorkNo}>{work.index}</span>
                        <span className={styles.bWorkName}>
                          <strong>{work.title}</strong>
                          <span>
                            {work.jp} · {work.year}
                          </span>
                        </span>
                        <ArrowUpRight aria-hidden="true" size={14} weight="bold" />
                      </button>
                    ))}
                  </div>
                  <article className={styles.bWorkDetail}>
                    <div
                      aria-hidden="true"
                      className={styles.bWorkPlate}
                      data-work={selectedWork.id}
                    >
                      <span className={styles.bWorkPlateShapeA} />
                      <span className={styles.bWorkPlateShapeB} />
                      <span className={styles.bWorkPlateNo}>WORK {selectedWork.index}</span>
                      <span className={styles.bWorkPlateTitle}>{selectedWork.title}</span>
                    </div>
                    <div className={styles.bWorkMeta}>
                      <span>{selectedWork.kind}</span>
                      <span>{selectedWork.year}</span>
                    </div>
                    <h3 className={styles.bWorkTitle}>{selectedWork.jp}</h3>
                    <p className={styles.bWorkSummary}>{selectedWork.summary}</p>
                    <p className={styles.bWorkNote}>{selectedWork.note}</p>
                  </article>
                </div>
              ) : null}

              {!children && entry.view === "profile" ? (
                <div className={styles.bProfile}>
                  <div className={styles.bProfileCopy}>
                    <p className={styles.bKicker}>PROFILE — KUMO STUDIO</p>
                    <h3 className={styles.bProfileTitle}>輪郭は、余白が決める。</h3>
                    <p className={styles.bProfileLead}>
                      2018
                      年、京都・北山に設立。編集・識別・ウェブの三領域を一つの組版原則で横断し、クライアントの言葉を静かな紙面へ翻訳します。情報を増やすのではなく、残すものを選ぶ編集を大切にしています。
                    </p>
                    <dl className={styles.bFacts}>
                      <div>
                        <dt>設立</dt>
                        <dd>2018</dd>
                      </div>
                      <div>
                        <dt>所在地</dt>
                        <dd>京都 · 北山</dd>
                      </div>
                      <div>
                        <dt>領域</dt>
                        <dd>編集 / 識別 / ウェブ</dd>
                      </div>
                      <div>
                        <dt>体制</dt>
                        <dd>3名</dd>
                      </div>
                    </dl>
                  </div>
                  <ol className={styles.bPrinciples}>
                    <li>
                      <span>01</span>
                      <strong>余白を先に決める</strong>
                      <p>要素を足す前に、何も置かない面積を設計する。</p>
                    </li>
                    <li>
                      <span>02</span>
                      <strong>罫線は一つから</strong>
                      <p>線を増やさず、一つが働く位置を探す。</p>
                    </li>
                    <li>
                      <span>03</span>
                      <strong>色は面で使う</strong>
                      <p>小さな装飾ではなく、意味を持つ面として置く。</p>
                    </li>
                  </ol>
                </div>
              ) : null}
            </div>

            <div className={styles.bSiteFoot}>
              <span>© 2025 KUMO STUDIO</span>
              <span>SPECIMEN PAGE / NO NETWORK</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * #03 DeviceFrame — 硬質モバイル筐体
 * ------------------------------------------------------------------------ */

export type DeviceKind = "phone" | "tablet";
export type DeviceOrientation = "landscape" | "portrait";
type DeviceTab = "catalog" | "exhibit" | "map";
type MapZone = "a" | "b" | "c";

interface CatalogItem {
  id: string;
  no: string;
  title: string;
  year: string;
  price: string;
  stock: string;
  note: string;
}

const DEVICE_KIND_OPTIONS = [
  {
    icon: <DeviceMobile aria-hidden="true" size={13} weight="bold" />,
    label: "Phone",
    value: "phone",
  },
  {
    icon: <DeviceTablet aria-hidden="true" size={13} weight="bold" />,
    label: "Tablet",
    value: "tablet",
  },
] as const satisfies readonly SwitchOption<DeviceKind>[];

const DEVICE_TABS = [
  {
    id: "exhibit",
    icon: <House aria-hidden="true" size={16} weight="bold" />,
    label: "展示",
  },
  {
    id: "catalog",
    icon: <BookOpen aria-hidden="true" size={16} weight="bold" />,
    label: "図録",
  },
  {
    id: "map",
    icon: <MapTrifold aria-hidden="true" size={16} weight="bold" />,
    label: "地図",
  },
] as const satisfies readonly { id: DeviceTab; icon: ReactNode; label: string }[];

const TSUKIMEN_CATALOG = [
  {
    id: "c1",
    no: "01",
    title: "月面図録 第一集",
    year: "2025",
    price: "¥2,400",
    stock: "在庫あり",
    note: "A5判 / 96ページ / 糸かがり装丁。会場で撮影した夜の海面と走査線のスケッチを収録。",
  },
  {
    id: "c2",
    no: "02",
    title: "月の余白 便箋セット",
    year: "2024",
    price: "¥1,200",
    stock: "残りわずか",
    note: "罫線を極力省いた便箋と封筒のセット。三種類の紙厚を封入。",
  },
  {
    id: "c3",
    no: "03",
    title: "静けさの採集 ポスター",
    year: "2025",
    price: "¥3,800",
    stock: "受注生産",
    note: "B2 サイズ / 2 色刷り。展示メインビジュアルを図版として仕上げた限定ポスター。",
  },
  {
    id: "c4",
    no: "04",
    title: "TSUKIMEN 03 図版集",
    year: "2023",
    price: "¥4,600",
    stock: "在庫あり",
    note: "過去 3 回の展示で撮り下ろした図版と短い随想をまとめた小册子。",
  },
] as const satisfies readonly CatalogItem[];

const MAP_ZONE_ORDER: readonly MapZone[] = ["a", "b", "c"];

const MAP_ZONE_INFO: Record<MapZone, { en: string; name: string; note: string }> = {
  a: {
    en: "GALLERY A",
    name: "展示室 A",
    note: "月面図録の原画と大型の図版 12 点を展示。壁面に沿って年表が続きます。",
  },
  b: {
    en: "COURTYARD B",
    name: "中庭 B",
    note: "ガラス越しに空を望む休憩スペース。会期中は小さな音のインスタレーションを設置。",
  },
  c: {
    en: "LIBRARY C",
    name: "図書室 C",
    note: "関連書籍と過去の図録を閲覧できます。図録の購入は受付横のカウンターで。",
  },
};

export interface DeviceFrameProps {
  /** Custom screen content; replaces the built-in TSUKIMEN exhibit demo. */
  children?: ReactNode;
  className?: string;
  defaultDevice?: DeviceKind;
  defaultOrientation?: DeviceOrientation;
}

export function DeviceFrame({
  className,
  children,
  defaultDevice = "phone",
  defaultOrientation = "portrait",
}: DeviceFrameProps) {
  const t = useI484T();
  const [device, setDevice] = useState<DeviceKind>(defaultDevice);
  const [orientation, setOrientation] = useState<DeviceOrientation>(defaultOrientation);
  const [tab, setTab] = useState<DeviceTab>("exhibit");
  const [selectedItemId, setSelectedItemId] = useState<string>(TSUKIMEN_CATALOG[0].id);
  const [zone, setZone] = useState<MapZone>("a");

  const selectedItem =
    TSUKIMEN_CATALOG.find((item) => item.id === selectedItemId) ?? TSUKIMEN_CATALOG[0];
  const selectedZone = MAP_ZONE_INFO[zone];

  return (
    <div className={cn(styles.dRoot, className)}>
      <div className={styles.dControls}>
        <div className={styles.dControlGroup}>
          <span className={styles.microLabel}>DEVICE</span>
          <SegmentedSwitch
            ariaLabel={t("dfDevice", "端末の種類")}
            onChange={setDevice}
            options={DEVICE_KIND_OPTIONS}
            value={device}
          />
        </div>
        <div className={styles.dControlGroup}>
          <span className={styles.microLabel}>ORIENTATION</span>
          <SegmentedSwitch
            ariaLabel={t("dfOrientation", "画面の向き")}
            onChange={setOrientation}
            options={
              [
                { label: t("dfPortrait", "縦"), value: "portrait" },
                { label: t("dfLandscape", "横"), value: "landscape" },
              ] as const
            }
            value={orientation}
          />
        </div>
        <span className={styles.dChassisMeta}>1px CHASSIS / SCROLLABLE SCREEN</span>
      </div>

      <div className={styles.dStage}>
        <div className={styles.dDevice} data-device={device} data-orientation={orientation}>
          <span aria-hidden="true" className={styles.dSpeaker} />
          <span aria-hidden="true" className={styles.dCamera} />
          <section
            aria-label={t("dfScreenAria", "モバイル画面のプレビュー（スクロールできます）")}
            className={styles.dScreen}
            data-i484-focus="ring"
          >
            <div aria-hidden="true" className={styles.dStatusBar}>
              <span>9:41</span>
              <span className={styles.dStatusIcons}>
                <span className={styles.dSignal}>
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
                <span className={styles.dBattery} />
              </span>
            </div>

            {children ? (
              <div className={styles.dView}>{children}</div>
            ) : (
              <>
                <div className={styles.dView} key={tab}>
                  {tab === "exhibit" ? (
                    <div className={`${styles.dPanel} ${styles.dExhibitPanel}`}>
                      <div aria-hidden="true" className={styles.dHeroPlate}>
                        <span className={styles.dHeroMoon} />
                        <span className={styles.dHeroLineA} />
                        <span className={styles.dHeroLineB} />
                        <span className={styles.dHeroSquare} />
                        <span className={styles.dHeroLabel}>TSUKIMEN 03 / LUNAR ARCHIVE</span>
                      </div>
                      <p className={styles.dKicker}>SPECIAL EXHIBITION — 2025 WINTER</p>
                      <h3 className={styles.dTitle}>月面図録</h3>
                      <p className={styles.dSubtitle}>静けさの採集 — 夜の海と走査線</p>
                      <p className={styles.dBody}>
                        夜の海面に映る月の輪郭を、図版と短文で採集する展覧会。展示室 A
                        では原画と大型図版を、中庭 B では音のインスタレーションを公開します。
                      </p>
                      <dl className={styles.dFacts}>
                        <div>
                          <dt>会期</dt>
                          <dd>2025.12.04 — 2026.02.28</dd>
                        </div>
                        <div>
                          <dt>会場</dt>
                          <dd>月面図録 / 1F・中庭</dd>
                        </div>
                        <div>
                          <dt>観覧</dt>
                          <dd>入場無料</dd>
                        </div>
                      </dl>
                      <button
                        data-i484-press="grain"
                        data-i484-focus="ring"
                        className={styles.dCta}
                        onClick={() => setTab("catalog")}
                        type="button"
                      >
                        {t("dfViewCatalog", "図録を見る")}
                        <ArrowUpRight aria-hidden="true" size={14} weight="bold" />
                      </button>
                    </div>
                  ) : null}

                  {tab === "catalog" ? (
                    <div className={styles.dPanel}>
                      <p className={styles.dKicker}>EXHIBITION CATALOG — 04 ITEMS</p>
                      <h3 className={styles.dSectionTitle}>会場図録</h3>
                      <ul className={styles.dCatalogList}>
                        {TSUKIMEN_CATALOG.map((item) => (
                          <li key={item.id}>
                            <button
                              data-i484-press="grain"
                              data-i484-focus="ring"
                              aria-pressed={selectedItem.id === item.id}
                              className={styles.dCatalogItem}
                              onClick={() => setSelectedItemId(item.id)}
                              type="button"
                            >
                              <span className={styles.dCatalogNo}>{item.no}</span>
                              <span className={styles.dCatalogMain}>
                                <strong>{item.title}</strong>
                                <span>
                                  {item.year} · {item.price}
                                </span>
                              </span>
                              <span
                                className={styles.dCatalogStock}
                                data-status={item.stock === "在庫あり" ? "ok" : "low"}
                              >
                                {item.stock}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                      <div className={styles.dCatalogNote}>
                        <p className={styles.dCatalogNoteTitle}>{selectedItem.title}</p>
                        <p className={styles.dCatalogNoteBody}>{selectedItem.note}</p>
                      </div>
                    </div>
                  ) : null}

                  {tab === "map" ? (
                    <div className={styles.dPanel}>
                      <p className={styles.dKicker}>FLOOR GUIDE — 1F</p>
                      <h3 className={styles.dSectionTitle}>会場マップ</h3>
                      <fieldset aria-label={t("dfMapAria", "会場マップ")} className={styles.dMap}>
                        {MAP_ZONE_ORDER.map((zoneId) => (
                          <button
                            data-i484-press="grain"
                            data-i484-focus="inset"
                            aria-pressed={zone === zoneId}
                            className={styles.dMapZone}
                            data-active={zone === zoneId ? "true" : "false"}
                            data-zone={zoneId}
                            key={zoneId}
                            onClick={() => setZone(zoneId)}
                            type="button"
                          >
                            <span className={styles.dMapZoneCode}>{zoneId.toUpperCase()}</span>
                            <span className={styles.dMapZoneName}>
                              {MAP_ZONE_INFO[zoneId].name}
                            </span>
                          </button>
                        ))}
                        <div aria-hidden="true" className={styles.dMapStatic} data-zone="d">
                          廊下
                        </div>
                        <div aria-hidden="true" className={styles.dMapStatic} data-zone="e">
                          受付
                        </div>
                      </fieldset>
                      <p className={styles.dMapNote}>
                        <strong>
                          {selectedZone.name} / {selectedZone.en}
                        </strong>
                        {selectedZone.note}
                      </p>
                    </div>
                  ) : null}
                </div>

                <nav aria-label={t("dfTabBarAria", "月面図録の画面")} className={styles.dTabBar}>
                  {DEVICE_TABS.map((item) => (
                    <button
                      data-i484-press="grain"
                      data-i484-focus="ring"
                      aria-current={tab === item.id ? "page" : undefined}
                      className={styles.dTabBtn}
                      key={item.id}
                      onClick={() => setTab(item.id)}
                      type="button"
                    >
                      {item.icon}
                      <span>
                        {item.id === "exhibit"
                          ? t("dfTabExhibit", "展示")
                          : item.id === "catalog"
                            ? t("dfTabCatalog", "図録")
                            : t("dfTabMap", "地図")}
                      </span>
                    </button>
                  ))}
                </nav>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * #04 TerminalFrame — 硬質ターミナル実行窓
 * ------------------------------------------------------------------------ */

export interface TerminalCommandDef {
  id: string;
  tab: string;
  command: string;
  elapsed: string;
  lines: readonly string[];
}

const STREAM_STEP_MS = 30;

const TERMINAL_COMMANDS: readonly TerminalCommandDef[] = [
  {
    id: "add",
    tab: "pnpm add",
    command: "pnpm add @i484patch/i484-ui",
    elapsed: "0.62s",
    lines: ["Packages: +1", "dependencies:", "+ @i484patch/i484-ui 2.4.0", "Done in 0.62s"],
  },
  {
    id: "check",
    tab: "pnpm check",
    command: "pnpm check",
    elapsed: "0.84s",
    lines: [
      "$ oxlint && oxfmt --check",
      "Found 0 warnings and 0 errors.",
      "[i484-ui audit] PASS — scanned 42 files, 0 violations.",
      "Done in 0.84s",
    ],
  },
  {
    id: "build",
    tab: "pnpm build",
    command: "pnpm build",
    elapsed: "1.41s",
    lines: [
      "vite v6.3.5 building for production...",
      "✓ 48 modules transformed.",
      "dist/index.html                  0.62 kB │ gzip: 0.38 kB",
      "dist/assets/index.css           28.41 kB │ gzip: 5.92 kB",
      "dist/assets/index.js           184.02 kB │ gzip: 58.10 kB",
      "✓ built in 1.41s",
    ],
  },
];

type TerminalRunStatus = "done" | "idle" | "running";

export interface TerminalFrameProps {
  className?: string;
  /** Command definitions shown as tabs; defaults to the three-step i484 specimen. */
  commands?: readonly TerminalCommandDef[];
}

export function TerminalFrame({ className, commands = TERMINAL_COMMANDS }: TerminalFrameProps) {
  const t = useI484T();
  const idPrefix = useId().replace(/:/gu, "");
  const [activeId, setActiveId] = useState<string>(() => commands[0]?.id ?? "");
  const [status, setStatus] = useState<TerminalRunStatus>("idle");
  const [visible, setVisible] = useState(0);
  const [runToken, setRunToken] = useState(0);

  const activeCommand = commands.find((command) => command.id === activeId) ?? commands[0];
  const activeLines = activeCommand?.lines ?? [];
  const effectiveStatus: TerminalRunStatus =
    status === "running" && visible >= activeLines.length ? "done" : status;

  useEffect(() => {
    if (status !== "running" || visible >= activeLines.length) {
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible((previous) => Math.min(previous + 1, activeLines.length));
    }, STREAM_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [status, visible, activeLines.length]);

  function selectCommand(id: string): void {
    setActiveId(id);
    setStatus("idle");
    setVisible(0);
  }

  function runCommand(): void {
    if (effectiveStatus === "running") {
      return;
    }
    setVisible(0);
    setRunToken((value) => value + 1);
    setStatus("running");
  }

  function handleTabKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") {
      return;
    }
    event.preventDefault();
    if (!activeCommand || commands.length === 0) {
      return;
    }
    const currentIndex = commands.findIndex((command) => command.id === activeCommand.id);
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextCommand = commands[(currentIndex + direction + commands.length) % commands.length];
    if (!nextCommand) {
      return;
    }
    selectCommand(nextCommand.id);
    document.getElementById(`${idPrefix}-term-tab-${nextCommand.id}`)?.focus();
  }

  if (!activeCommand) {
    return null;
  }

  const visibleLines = activeLines.slice(0, visible);

  return (
    <div className={cn(styles.tRoot, className)}>
      <div className={styles.tWindow}>
        <div className={styles.tHead}>
          <span className={styles.tHeadLabel}>
            <TerminalWindow aria-hidden="true" size={15} weight="bold" />
            TERMINAL / 04
          </span>
          <CopyButton
            copiedLabel={t("copied", "コピー済み")}
            label={t("tfCopy", "コマンドをコピー")}
            size="sm"
            value={activeCommand.command}
          />
        </div>

        <div
          aria-label={t("tfTabsAria", "実行するコマンド")}
          className={styles.tTabs}
          onKeyDown={handleTabKeyDown}
          role="tablist"
          tabIndex={-1}
        >
          {commands.map((command) => (
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-controls={`${idPrefix}-terminal-panel`}
              aria-selected={command.id === activeCommand.id}
              className={styles.tTab}
              id={`${idPrefix}-term-tab-${command.id}`}
              key={command.id}
              onClick={() => selectCommand(command.id)}
              role="tab"
              tabIndex={command.id === activeCommand.id ? 0 : -1}
              type="button"
            >
              {command.tab}
            </button>
          ))}
        </div>

        <div
          aria-labelledby={`${idPrefix}-term-tab-${activeCommand.id}`}
          className={styles.tBody}
          id={`${idPrefix}-terminal-panel`}
          role="tabpanel"
        >
          <div className={styles.tPrompt}>
            <span aria-hidden="true" className={styles.tPromptSign}>
              $
            </span>
            <span>{activeCommand.command}</span>
          </div>
          {effectiveStatus === "idle" ? (
            <p className={styles.tIdle}>
              {t("tfIdlePrompt", "「実行」を押すと出力がここに流れます。")}
            </p>
          ) : (
            <div className={styles.tStream}>
              {visibleLines.map((line, index) => (
                <div className={styles.tLine} key={`${runToken}-${index}`}>
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.tFoot}>
          <div className={styles.tFootStatus} data-status={effectiveStatus}>
            {effectiveStatus === "done" ? (
              <Check aria-hidden="true" size={13} weight="bold" />
            ) : (
              <span aria-hidden="true" className={styles.tStatusSquare} />
            )}
            <span>
              {effectiveStatus === "idle"
                ? t("tfStatusIdle", "待機中")
                : effectiveStatus === "running"
                  ? t("tfRunning", "実行中")
                  : t("tfDone", "完了 · exit 0")}
            </span>
          </div>
          <div className={styles.tFootRight}>
            <span>
              {effectiveStatus === "done"
                ? t("tfLinesWithElapsed", "{count} 行 / {elapsed}", {
                    count: activeLines.length,
                    elapsed: activeCommand.elapsed,
                  })
                : t("tfLines", "{count} 行", { count: activeLines.length })}
            </span>
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              className={styles.tRun}
              disabled={effectiveStatus === "running"}
              onClick={runCommand}
              type="button"
            >
              <Play aria-hidden="true" size={12} weight="bold" />
              {effectiveStatus === "running"
                ? t("tfRunning", "実行中")
                : effectiveStatus === "done"
                  ? t("tfRerun", "再実行")
                  : t("tfRun", "実行")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * #05 LinkEmbedCard — 外部リンク／OGP 標本カード
 * ------------------------------------------------------------------------ */

export type EmbedLayout = "compact" | "full";

const EMBED_DOMAIN = "design-suji.example";
const EMBED_URL = `https://${EMBED_DOMAIN}/notes/whitespace-grammar`;
const EMBED_TAGS = ["TYPOGRAPHY", "GRID", "ESSAY"] as const;

const EMBED_LAYOUT_OPTIONS = [
  {
    icon: <SquaresFour aria-hidden="true" size={13} weight="bold" />,
    label: "Full",
    value: "full",
  },
  {
    icon: <List aria-hidden="true" size={13} weight="bold" />,
    label: "Compact",
    value: "compact",
  },
] as const satisfies readonly SwitchOption<EmbedLayout>[];

export interface LinkEmbedCardProps {
  className?: string;
  coverIndex?: string;
  coverTitle?: string;
  defaultLayout?: EmbedLayout;
  domain?: string;
  excerpt?: string;
  meta?: string;
  tags?: readonly string[];
  title?: string;
  url?: string;
}

export function LinkEmbedCard({
  className,
  url = EMBED_URL,
  domain = EMBED_DOMAIN,
  title = "余白の設計学 — 紙面に残す 12 の余白",
  excerpt = "読む速度を落とし、図版と本文のあいだに呼吸をつくる。組版・罫線・余白の判断を 12 の原則に整理した実践ノート。",
  tags = EMBED_TAGS,
  meta = "2025.11.04 / 8 MIN READ",
  coverTitle = "余白の設計学",
  coverIndex = "12",
  defaultLayout = "full",
}: LinkEmbedCardProps) {
  const t = useI484T();
  const [layout, setLayout] = useState<EmbedLayout>(defaultLayout);

  return (
    <div className={cn(styles.lRoot, className)}>
      <article className={styles.lCard} data-layout={layout}>
        <div className={styles.lBar}>
          <span className={styles.lBarLabel}>LINK EMBED / OGP SPECIMEN</span>
          <div className={styles.lBarRight}>
            <SegmentedSwitch
              ariaLabel={t("leLayoutAria", "カードの表示密度")}
              onChange={setLayout}
              options={EMBED_LAYOUT_OPTIONS}
              value={layout}
            />
            <CopyButton
              copiedLabel={t("copied", "コピー済み")}
              label={t("leCopyUrl", "URLをコピー")}
              size="sm"
              value={url}
            />
          </div>
        </div>

        <div className={styles.lBody}>
          <div className={styles.lText}>
            <div className={styles.lSource}>
              <Globe aria-hidden="true" size={13} weight="bold" />
              <span>{domain}</span>
              <span aria-hidden="true" className={styles.lSourceDivider}>
                /
              </span>
              <span>NOTE 012</span>
            </div>
            <h3 className={styles.lTitle}>{title}</h3>
            <p className={styles.lExcerpt}>{excerpt}</p>
            <div className={styles.lBottom}>
              <ul aria-label={t("leTagsAria", "タグ")} className={styles.lTags}>
                {tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <span className={styles.lMeta}>
                <Clock aria-hidden="true" size={12} weight="bold" />
                {meta}
              </span>
            </div>
          </div>

          <div aria-hidden="true" className={styles.lCover}>
            <span className={styles.lCoverFrame} />
            <span className={styles.lCoverBlock} />
            <span className={styles.lCoverTick} />
            <span className={styles.lCoverFoot}>DESIGN-SUJI / NOTE</span>
            <span className={styles.lCoverIndex}>{coverIndex}</span>
            <span className={styles.lCoverTitle}>{coverTitle}</span>
          </div>
        </div>
      </article>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * #06 AudioPlate — cube-grain waveform plate
 * ------------------------------------------------------------------------ */

export type AudioSpeed = "1" | "1.5" | "2";

const AUDIO_DEMO_DURATION_SECONDS = 84;
const AUDIO_DEMO_START_SECONDS = 18;
const AUDIO_COLUMN_COUNT = 48;
const AUDIO_MAX_CUBES = 16;

const AUDIO_SPEED_VALUES: Record<AudioSpeed, number> = {
  "1": 1,
  "1.5": 1.5,
  "2": 2,
};

const AUDIO_SPEED_OPTIONS = [
  { label: "1.0×", value: "1" },
  { label: "1.5×", value: "1.5" },
  { label: "2.0×", value: "2" },
] as const satisfies readonly SwitchOption<AudioSpeed>[];

const AUDIO_COLUMNS: readonly number[] = Array.from({ length: AUDIO_COLUMN_COUNT }, (_, index) => {
  const phase = (index + 0.5) / AUDIO_COLUMN_COUNT;
  const envelope = 0.4 + 0.6 * Math.sin(Math.PI * phase);
  const signal =
    0.55 +
    0.26 * Math.sin(index * 0.62) +
    0.16 * Math.sin(index * 1.43 + 1.1) +
    0.1 * Math.sin(index * 0.21 + 0.4);
  return Math.round(Math.min(1, Math.max(0.16, signal * envelope + 0.1)) * 100);
});

export interface AudioPlateProps {
  className?: string;
  /** Duration of the built-in specimen timeline in seconds. */
  durationSeconds?: number;
  /** Small kicker line above the track title. */
  kicker?: string;
  /** Initial timeline position in seconds. */
  startSeconds?: number;
  /** Track subtitle / recording credit. */
  subtitle?: string;
  /** Track title. */
  title?: string;
}

export function AudioPlate({
  className,
  title = "夜明け前の工房",
  subtitle = "Field Recording / 2025 Autumn",
  kicker = "RECORDING NOTE 03 — KYOTO, 05:42",
  durationSeconds = AUDIO_DEMO_DURATION_SECONDS,
  startSeconds = AUDIO_DEMO_START_SECONDS,
}: AudioPlateProps) {
  const t = useI484T();
  const duration = Math.max(1, durationSeconds);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(() => Math.min(Math.max(0, startSeconds), duration));
  const [speed, setSpeed] = useState<AudioSpeed>("1");

  const isPlaying = playing && time < duration;
  const speedValue = AUDIO_SPEED_VALUES[speed];

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    const timer = window.setInterval(() => {
      setTime((previous) => Math.min(previous + 0.25 * speedValue, duration));
    }, 250);
    return () => window.clearInterval(timer);
  }, [duration, isPlaying, speedValue]);

  function togglePlayback(): void {
    if (time >= duration) {
      setTime(0);
      setPlaying(true);
      return;
    }
    setPlaying((value) => !value);
  }

  const progressPercent = Math.min(100, (time / duration) * 100);
  const headIndex = Math.min(
    AUDIO_COLUMN_COUNT - 1,
    Math.floor((time / duration) * AUDIO_COLUMN_COUNT),
  );
  const playbackLabel = isPlaying
    ? t("apPlaying", "再生中")
    : time >= duration
      ? t("apEnded", "再生終了")
      : t("apStopped", "停止中");

  return (
    <div className={cn(styles.aRoot, className)}>
      <div className={styles.aCard}>
        <div className={styles.aHead}>
          <span className={styles.aHeadLabel}>
            <Waveform aria-hidden="true" size={14} weight="bold" />
            AUDIO PLATE / 06
          </span>
          <span className={styles.aHeadMeta}>STEREO · 48kHz · FLAC</span>
        </div>

        <div className={styles.aMain}>
          <div className={styles.aTop}>
            <button
              data-i484-press="grain"
              data-i484-focus="ring"
              aria-label={isPlaying ? t("apPauseAria", "一時停止") : t("apPlayAria", "再生")}
              className={styles.aPlayCube}
              onClick={togglePlayback}
              type="button"
            >
              {isPlaying ? (
                <Pause aria-hidden="true" size={20} weight="bold" />
              ) : (
                <Play aria-hidden="true" size={20} weight="bold" />
              )}
            </button>
            <div className={styles.aTitles}>
              <p className={styles.aKicker}>{kicker}</p>
              <h3 className={styles.aTitle}>{title}</h3>
              <p className={styles.aSub}>{subtitle}</p>
            </div>
            <div className={styles.aSpeed}>
              <SegmentedSwitch
                ariaLabel={t("apSpeedAria", "再生速度")}
                onChange={setSpeed}
                options={AUDIO_SPEED_OPTIONS}
                value={speed}
              />
            </div>
          </div>

          <div className={styles.aWaveBlock}>
            <div aria-hidden="true" className={styles.aWaveBars}>
              {AUDIO_COLUMNS.map((height, index) => {
                const cubeCount = Math.max(1, Math.round((height / 100) * AUDIO_MAX_CUBES));
                const state =
                  index < headIndex ? "past" : index === headIndex ? "current" : "future";
                return (
                  <span className={styles.aColumn} data-state={state} key={index}>
                    {Array.from({ length: cubeCount }, (_, cubeIndex) => (
                      <span
                        className={styles.aCube}
                        key={cubeIndex}
                        style={{ "--cube-i": cubeIndex } as CSSProperties}
                      />
                    ))}
                  </span>
                );
              })}
            </div>
            <div className={styles.aScrubWrap}>
              <div aria-hidden="true" className={styles.aScrubTrack}>
                <span className={styles.aScrubFill} style={{ width: `${progressPercent}%` }} />
              </div>
              <span
                aria-hidden="true"
                className={styles.aScrubMarker}
                style={{ insetInlineStart: `${progressPercent}%` }}
              />
              <input
                aria-label={t("apScrubAria", "再生位置")}
                aria-valuetext={`${formatClock(time)} / ${formatClock(duration)}`}
                className={styles.aScrub}
                max={duration}
                min={0}
                onChange={(event) => setTime(Number(event.target.value))}
                step={0.5}
                type="range"
                value={Math.min(time, duration)}
              />
            </div>
          </div>

          <div className={styles.aFoot}>
            <span className={styles.aTime}>
              <strong>{formatClock(time)}</strong>
              <span aria-hidden="true"> / </span>
              {formatClock(duration)}
            </span>
            <span className={styles.aFootMeta}>WAVE 03 — FIELD RECORDING</span>
            <span className={styles.aFootState} data-playing={isPlaying ? "true" : "false"}>
              <span aria-hidden="true" className={styles.aStateSquare} />
              {playbackLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * #07 CodeDiffFrame — コード差分額装
 * ------------------------------------------------------------------------ */

export type DiffKind = "add" | "context" | "remove";
export type DiffView = "split" | "unified";

export interface DiffRow {
  kind: DiffKind;
  newLine: number | null;
  oldLine: number | null;
  text: string;
}

interface SplitDiffRow {
  kind: DiffKind;
  line: number | null;
  text: string;
}

const DIFF_ROWS: readonly DiffRow[] = [
  { kind: "context", oldLine: 12, newLine: 12, text: "  return (" },
  {
    kind: "remove",
    oldLine: 13,
    newLine: null,
    text: "    <figure className={styles.frame} data-ratio={ratio}>",
  },
  {
    kind: "remove",
    oldLine: 14,
    newLine: null,
    text: "      <div className={styles.media}>{children}</div>",
  },
  { kind: "remove", oldLine: 15, newLine: null, text: "      <figcaption>{label}</figcaption>" },
  { kind: "remove", oldLine: 16, newLine: null, text: "    </figure>" },
  { kind: "add", oldLine: null, newLine: 13, text: "    <figure" },
  { kind: "add", oldLine: null, newLine: 14, text: "      className={styles.frame}" },
  { kind: "add", oldLine: null, newLine: 15, text: "      data-ratio={ratio}" },
  { kind: "add", oldLine: null, newLine: 16, text: '      data-surface="well"' },
  { kind: "add", oldLine: null, newLine: 17, text: "    >" },
  {
    kind: "add",
    oldLine: null,
    newLine: 18,
    text: "      <div className={styles.media}>{children}</div>",
  },
  { kind: "add", oldLine: null, newLine: 19, text: "      <div className={styles.meta}>" },
  {
    kind: "add",
    oldLine: null,
    newLine: 20,
    text: "        <span className={styles.label}>{label}</span>",
  },
  {
    kind: "add",
    oldLine: null,
    newLine: 21,
    text: "        <span className={styles.ratio}>{ratio}</span>",
  },
  { kind: "add", oldLine: null, newLine: 22, text: "      </div>" },
  { kind: "add", oldLine: null, newLine: 23, text: "      <SpecimenRule />" },
  { kind: "add", oldLine: null, newLine: 24, text: "    </figure>" },
  { kind: "context", oldLine: 17, newLine: 25, text: "  );" },
  { kind: "context", oldLine: 18, newLine: 26, text: "}" },
];

interface SplitDiffPair {
  left: SplitDiffRow | null;
  right: SplitDiffRow | null;
}

function buildSplitRows(rows: readonly DiffRow[]): SplitDiffPair[] {
  const pairs: SplitDiffPair[] = [];
  let removes: SplitDiffRow[] = [];
  let adds: SplitDiffRow[] = [];
  const flushChanges = (): void => {
    const count = Math.max(removes.length, adds.length);
    for (let index = 0; index < count; index += 1) {
      pairs.push({ left: removes[index] ?? null, right: adds[index] ?? null });
    }
    removes = [];
    adds = [];
  };
  for (const row of rows) {
    if (row.kind === "context") {
      flushChanges();
      pairs.push({
        left: { kind: "context", line: row.oldLine, text: row.text },
        right: { kind: "context", line: row.newLine, text: row.text },
      });
    } else if (row.kind === "remove") {
      if (adds.length > 0) {
        flushChanges();
      }
      removes.push({ kind: "remove", line: row.oldLine, text: row.text });
    } else {
      adds.push({ kind: "add", line: row.newLine, text: row.text });
    }
  }
  flushChanges();
  return pairs;
}

function buildPatch(fileName: string, hunk: string, rows: readonly DiffRow[]): string {
  return [
    `diff --git a/${fileName} b/${fileName}`,
    `--- a/${fileName}`,
    `+++ b/${fileName}`,
    hunk,
    ...rows.map((row) => {
      const prefix = row.kind === "add" ? "+" : row.kind === "remove" ? "-" : " ";
      return `${prefix}${row.text}`;
    }),
    "",
  ].join("\n");
}

const DIFF_FILE_NAME = "src/components/SpecimenFrame.tsx";
const DIFF_HUNK = "@@ -12,7 +12,15 @@ export function SpecimenFrame({ ratio, label }: Props) {";

const DIFF_VIEW_OPTIONS = [
  { label: "Unified", value: "unified" },
  { label: "Split", value: "split" },
] as const satisfies readonly SwitchOption<DiffView>[];

function DiffSideRow({ row }: { row: SplitDiffRow | null }) {
  if (!row) {
    return (
      <div aria-hidden="true" className={styles.cHalfRow} data-kind="blank">
        <span className={styles.cNo}> </span>
        <span className={styles.cSign}> </span>
        <code className={styles.cCode}> </code>
      </div>
    );
  }
  const sign = row.kind === "add" ? "+" : row.kind === "remove" ? "-" : " ";
  return (
    <div className={styles.cHalfRow} data-kind={row.kind}>
      <span className={styles.cNo}>{row.line ?? ""}</span>
      <span className={styles.cSign}>{sign}</span>
      <code className={styles.cCode}>{row.text}</code>
    </div>
  );
}

export interface CodeDiffFrameProps {
  className?: string;
  /** Custom filename shown in the specimen header. */
  fileName?: string;
  /** Optional custom hunk header. */
  hunk?: string;
  /** Optional prebuilt unified patch; otherwise generated from `rows`. */
  patch?: string;
  /** Diff rows; defaults to the SpecimenFrame specimen. */
  rows?: readonly DiffRow[];
  /** Initial view mode. */
  defaultView?: DiffView;
}

export function CodeDiffFrame({
  className,
  fileName = DIFF_FILE_NAME,
  hunk = DIFF_HUNK,
  patch,
  rows = DIFF_ROWS,
  defaultView = "unified",
}: CodeDiffFrameProps) {
  const t = useI484T();
  const [view, setView] = useState<DiffView>(defaultView);
  const splitRows = useMemo(() => buildSplitRows(rows), [rows]);
  const additions = rows.filter((row) => row.kind === "add").length;
  const deletions = rows.filter((row) => row.kind === "remove").length;
  const patchText = patch ?? buildPatch(fileName, hunk, rows);

  return (
    <div className={cn(styles.cRoot, className)}>
      <div className={styles.cCard}>
        <div className={styles.cHead}>
          <div className={styles.cFile}>
            <FileCode aria-hidden="true" size={16} weight="bold" />
            <span className={styles.cFileName}>{fileName}</span>
            <span className={styles.cStatus}>MODIFIED</span>
          </div>
          <div aria-label={t("cfStatsAria", "差分の行数")} className={styles.cStats}>
            <span className={styles.cStatAdd}>+{additions}</span>
            <span className={styles.cStatDel}>-{deletions}</span>
          </div>
        </div>

        <div className={styles.cBar}>
          <span className={styles.cMeta}>1 HUNK · UNIFIED PATCH</span>
          <div className={styles.cActions}>
            <SegmentedSwitch
              ariaLabel={t("cfViewAria", "差分の表示形式")}
              onChange={setView}
              options={DIFF_VIEW_OPTIONS}
              value={view}
            />
            <CopyButton
              copiedLabel={t("copied", "コピー済み")}
              label={t("cfCopyPatch", "パッチをコピー")}
              size="sm"
              value={patchText}
            />
          </div>
        </div>

        <div className={styles.cScroll}>
          <div className={styles.cInner} data-view={view}>
            <div className={styles.cHunk}>
              <span>{hunk}</span>
            </div>

            {view === "unified" ? (
              <fieldset aria-label={t("cfUnifiedAria", "統合表示の差分")} className={styles.cRows}>
                {rows.map((row, index) => (
                  <div
                    className={styles.cRow}
                    data-kind={row.kind}
                    key={`${row.kind}-${row.oldLine ?? "x"}-${row.newLine ?? "x"}-${index}`}
                  >
                    <span className={styles.cNo}>{row.oldLine ?? ""}</span>
                    <span className={styles.cNo}>{row.newLine ?? ""}</span>
                    <span className={styles.cSign}>
                      {row.kind === "add" ? "+" : row.kind === "remove" ? "-" : " "}
                    </span>
                    <code className={styles.cCode}>{row.text}</code>
                  </div>
                ))}
              </fieldset>
            ) : (
              <fieldset aria-label={t("cfSplitAria", "分割表示の差分")} className={styles.cSplit}>
                {splitRows.map((pair, index) => (
                  <div className={styles.cSplitRow} key={index}>
                    <DiffSideRow row={pair.left} />
                    <DiffSideRow row={pair.right} />
                  </div>
                ))}
              </fieldset>
            )}
          </div>
        </div>

        <div className={styles.cFoot}>
          <span>UTF-8</span>
          <span>LF</span>
          <span>{t("cfLines", "{count} 行", { count: rows.length })}</span>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * #08 ProjectIndexTable — ホバーサムネ付き作品アーカイブ表
 * ------------------------------------------------------------------------ */

export type ProjectCategory = "APP" | "BRAND" | "EDITORIAL" | "WEB";
export type CategoryFilter = "ALL" | ProjectCategory;
export type PlateArt = "bands" | "blocks" | "field" | "frame" | "grid" | "stack" | "steps";
export type PlateTone = "ai" | "asagi" | "fujizumi" | "fukamidori" | "kaki" | "oudo" | "shu";

export interface ArchiveProject {
  art: PlateArt;
  category: ProjectCategory;
  id: string;
  index: number;
  role: string;
  stack: string;
  subtitle: string;
  summary: string;
  tags: readonly string[];
  title: string;
  tone: PlateTone;
  year: string;
}

const ARCHIVE_PROJECTS: readonly ArchiveProject[] = [
  {
    index: 1,
    id: "kumo-grammar",
    year: "2025",
    title: "KUMO GRAMMAR",
    subtitle: "雲の組版",
    role: "Art Direction",
    stack: "Astro · CSS",
    category: "WEB",
    tone: "asagi",
    art: "frame",
    summary: "建築事務所の作品集。12 カラムの罫線と余白だけで、図版とテキストの呼吸を設計した。",
    tags: ["Editorial", "Web", "Type"],
  },
  {
    index: 2,
    id: "shirasu-archive",
    year: "2025",
    title: "SHIRASU ARCHIVE",
    subtitle: "白州の記憶",
    role: "Editorial Design",
    stack: "React · MDX",
    category: "EDITORIAL",
    tone: "oudo",
    art: "bands",
    summary:
      "火山灰にまつわる記録を編むデジタル・アーカイブ。図版を帯状に並べ、年表を一本の罫線でつないだ。",
    tags: ["Archive", "Editorial", "MDX"],
  },
  {
    index: 3,
    id: "mizu-orbital",
    year: "2024",
    title: "MIZU ORBITAL",
    subtitle: "水の軌道",
    role: "Product Interface",
    stack: "SwiftUI · Metal",
    category: "APP",
    tone: "ai",
    art: "grid",
    summary:
      "水位と天体の周期を重ねて読む観測アプリ。重い面を避け、数字と 1px の格子で情報を整理した。",
    tags: ["Product", "iOS", "Data"],
  },
  {
    index: 4,
    id: "kigi-identity",
    year: "2024",
    title: "KIGI IDENTITY",
    subtitle: "木々の識別",
    role: "Visual Identity",
    stack: "Print · Vector",
    category: "BRAND",
    tone: "shu",
    art: "blocks",
    summary:
      "工房の名前と紋を一枚の紙に定着させる CI 計画。朱の面と黒の罫線だけで、看板から名刺までを一つの文法で結んだ。",
    tags: ["Identity", "Print", "Sign"],
  },
  {
    index: 5,
    id: "toka-map",
    year: "2023",
    title: "TŌKA MAP",
    subtitle: "灯火の地図",
    role: "Data Visualisation",
    stack: "D3 · Canvas",
    category: "WEB",
    tone: "fukamidori",
    art: "field",
    summary:
      "夜道の明るさを静かに可視化する地図。色数を抑え、光の量を点の密度と線の太さに置き換えた。",
    tags: ["Map", "Data", "Web"],
  },
  {
    index: 6,
    id: "iroha-type",
    year: "2023",
    title: "IROHA TYPE",
    subtitle: "いろは活字",
    role: "Type Design",
    stack: "Glyphs · Python",
    category: "BRAND",
    tone: "fujizumi",
    art: "steps",
    summary:
      "かなとラテンを同じ骨格で組む本文書体。太さの階段を 6 段に絞り、紙面での読みやすさを確かめた。",
    tags: ["Typeface", "Glyphs", "Specimen"],
  },
  {
    index: 7,
    id: "kasumi-reader",
    year: "2022",
    title: "KASUMI READER",
    subtitle: "霞の読書卓",
    role: "Editorial System",
    stack: "Vite · Rust",
    category: "EDITORIAL",
    tone: "kaki",
    art: "stack",
    summary:
      "長文を途切れさせないための読書環境。余白・行長・見出しの設計をテンプレート化し、紙の読後感を画面に移した。",
    tags: ["Reading", "System", "Rust"],
  },
];

const PROJECT_CATEGORY_ORDER: readonly CategoryFilter[] = [
  "ALL",
  "WEB",
  "EDITORIAL",
  "BRAND",
  "APP",
];

const PROJECT_CATEGORY_LABELS: Record<CategoryFilter, string> = {
  ALL: "すべて",
  WEB: "Web",
  EDITORIAL: "Editorial",
  BRAND: "Brand",
  APP: "App",
};

export interface ProjectIndexTableProps {
  className?: string;
  /** Override the archive projects rendered in the table. */
  projects?: readonly ArchiveProject[];
  /** Initial category filter. */
  defaultCategory?: CategoryFilter;
}

export function ProjectIndexTable({
  className,
  projects = ARCHIVE_PROJECTS,
  defaultCategory = "ALL",
}: ProjectIndexTableProps) {
  const t = useI484T();
  const [category, setCategory] = useState<CategoryFilter>(defaultCategory);
  const [activeId, setActiveId] = useState(projects[0]?.id ?? "");

  const filteredProjects =
    category === "ALL" ? projects : projects.filter((project) => project.category === category);
  const activeProject =
    filteredProjects.find((project) => project.id === activeId) ?? filteredProjects[0] ?? null;

  return (
    <div className={cn(styles.pRoot, className)}>
      <div className={styles.pHead}>
        <div>
          <p className={styles.pKicker}>ARCHIVE — SELECTED WORKS 2022–2025</p>
          <h3 className={styles.pTitle}>作品インデックス</h3>
        </div>
        <fieldset aria-label={t("piFiltersAria", "カテゴリで絞り込む")} className={styles.pFilters}>
          {PROJECT_CATEGORY_ORDER.map((filter) => {
            const count =
              filter === "ALL"
                ? projects.length
                : projects.filter((project) => project.category === filter).length;
            return (
              <button
                data-i484-press="grain"
                data-i484-focus="ring"
                aria-pressed={category === filter}
                className={styles.pChip}
                key={filter}
                onClick={() => setCategory(filter)}
                type="button"
              >
                <span>
                  {filter === "ALL"
                    ? t("piCategoryAll", "すべて")
                    : PROJECT_CATEGORY_LABELS[filter]}
                </span>
                <span className={styles.pChipCount}>{count}</span>
              </button>
            );
          })}
        </fieldset>
      </div>

      <div className={styles.pLayout}>
        <div className={styles.pTableWrap}>
          <table aria-label={t("piTableAria", "作品アーカイブ表")} className={styles.pTable}>
            <thead>
              <tr>
                <th scope="col">YEAR</th>
                <th scope="col">PROJECT</th>
                <th scope="col">ROLE</th>
                <th scope="col">STACK</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.map((project) => {
                const isActive = activeProject?.id === project.id;
                return (
                  <tr
                    data-active={isActive ? "true" : "false"}
                    key={project.id}
                    onMouseEnter={() => setActiveId(project.id)}
                  >
                    <td className={styles.pYear}>
                      <span aria-hidden="true" className={styles.pRowGrain} />
                      {project.year}
                    </td>
                    <td className={styles.pProjectCell}>
                      <button
                        data-i484-press="row"
                        data-i484-focus="ring"
                        className={styles.pRowBtn}
                        onClick={() => setActiveId(project.id)}
                        onFocus={() => setActiveId(project.id)}
                        type="button"
                      >
                        <span className={styles.pRowText}>
                          <span className={styles.pProjectTitle}>{project.title}</span>
                          <span className={styles.pProjectJp}>{project.subtitle}</span>
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className={styles.pArrow}
                          size={14}
                          weight="bold"
                        />
                      </button>
                    </td>
                    <td className={styles.pRole}>{project.role}</td>
                    <td className={styles.pStack}>{project.stack}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <aside aria-label={t("piPreviewAria", "選択中の作品プレビュー")} className={styles.pDock}>
          {activeProject ? (
            <article className={styles.pPreview} key={activeProject.id}>
              <div
                aria-hidden="true"
                className={styles.pPlate}
                data-art={activeProject.art}
                data-tone={activeProject.tone}
              >
                <span className={styles.pArtC} />
                <span className={styles.pArtA} />
                <span className={styles.pArtB} />
                <span className={styles.pPlateIndex}>
                  {String(activeProject.index).padStart(2, "0")}
                </span>
              </div>
              <div className={styles.pPreviewBody}>
                <div className={styles.pPreviewMeta}>
                  <span>{activeProject.category}</span>
                  <span>{activeProject.year}</span>
                </div>
                <h4 className={styles.pPreviewTitle}>{activeProject.title}</h4>
                <p className={styles.pPreviewJp}>{activeProject.subtitle}</p>
                <p className={styles.pPreviewSummary}>{activeProject.summary}</p>
                <div className={styles.pPreviewTags}>
                  {activeProject.tags.map((tag) => (
                    <span className={styles.pTag} key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ) : (
            <p className={styles.pEmpty}>{t("piEmpty", "該当する作品がありません。")}</p>
          )}
        </aside>
      </div>
    </div>
  );
}
