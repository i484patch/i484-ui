import { Check, Copy, Warning } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";

import type { ExampleDef } from "./types.ts";
import { highlightCode } from "./ui.tsx";

export function ExampleBlock({
  pageSlug,
  example,
  index,
  previewDir,
  wrapPreview,
}: {
  pageSlug: string;
  example: ExampleDef;
  index: number;
  previewDir: "ltr" | "rtl";
  wrapPreview: (content: ReactNode) => ReactNode;
}) {
  const titleId = `${pageSlug}-example-${index + 1}-title`;
  const preId = useId();
  const trimmed = example.code.replace(/^\n+|\n+$/gu, "");
  const fileLabel = "example.tsx";
  const [codeOpen, setCodeOpen] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  async function copy() {
    let succeeded = false;
    try {
      await navigator.clipboard.writeText(trimmed);
      succeeded = true;
    } catch {
      // Clipboard can be unavailable or denied (permissions, insecure context, sandboxed frames).
      succeeded = false;
    }
    setCopyState(succeeded ? "copied" : "error");
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopyState("idle");
    }, 1600);
  }

  const copyLabel =
    copyState === "copied" ? "コピー済み" : copyState === "error" ? "コピー失敗" : "コピー";
  const copyStatus =
    copyState === "copied"
      ? `${fileLabel} をコピーしました`
      : copyState === "error"
        ? `${fileLabel} のコピーに失敗しました`
        : "";

  return (
    <section aria-labelledby={titleId} className="docs-example" id={`example-${index + 1}`}>
      <div className="docs-exampleHead">
        <h2 className="docs-exampleTitle" id={titleId}>
          {example.title}
        </h2>
        <div className="docs-exampleMeta">
          <button
            aria-controls={preId}
            aria-expanded={codeOpen}
            className="docs-codeBtn docs-codeToggle"
            data-i484-focus="ring"
            data-i484-press="row"
            data-i484-surface="grain"
            onClick={() => setCodeOpen((previous) => !previous)}
            type="button"
          >
            <span>{codeOpen ? "コードを隠す" : "コードを表示"}</span>
            <span className="docs-visuallyHidden">{fileLabel}</span>
          </button>
          <button
            className="docs-codeBtn docs-copyCodeBtn"
            data-copied={copyState === "copied" ? "true" : undefined}
            data-error={copyState === "error" ? "true" : undefined}
            data-i484-focus="ring"
            data-i484-press="row"
            data-i484-surface="grain"
            onClick={() => void copy()}
            type="button"
          >
            {copyState === "copied" ? (
              <Check aria-hidden="true" size={13} weight="bold" />
            ) : copyState === "error" ? (
              <Warning aria-hidden="true" size={13} weight="bold" />
            ) : (
              <Copy aria-hidden="true" size={13} weight="bold" />
            )}
            <span>{copyLabel}</span>
            <span className="docs-visuallyHidden">{fileLabel}</span>
          </button>
        </div>
      </div>
      <div className="docs-preview" dir={previewDir}>
        {wrapPreview(example.render())}
      </div>
      <div className="docs-codeBlock docs-exampleCodeBlock">
        <pre
          className="docs-codePre"
          hidden={!codeOpen}
          id={preId}
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- horizontally scrollable code blocks need keyboard access
          tabIndex={0}
        >
          <code>{highlightCode(trimmed)}</code>
        </pre>
        <output aria-live="polite" className="docs-visuallyHidden">
          {copyStatus}
        </output>
      </div>
    </section>
  );
}
