import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type I484InputModality = "keyboard" | "pointer";

export interface UseInputModalityOptions {
  /** Modality assumed before any input event (default: "pointer"). */
  initial?: I484InputModality;
  /** Called whenever the active input modality changes. */
  onChange?: (modality: I484InputModality) => void;
}

export interface UseInputModalityResult {
  /** Latest input modality. */
  modality: I484InputModality;
  /** True for keyboard input: transitions should run at 0ms instant. */
  instant: boolean;
  /** True when the latest input was keyboard-driven. */
  isKeyboard: boolean;
  /** Update the modality explicitly. */
  setModality: (modality: I484InputModality) => void;
  /** Mark the current modality as keyboard (0ms instant). */
  markKeyboard: () => void;
  /** Mark the current modality as pointer (すーっ glide). */
  markPointer: () => void;
  /** Read the latest modality synchronously (before React flushes). */
  readModality: () => I484InputModality;
  /** Capture handlers to spread onto a container element. */
  containerProps: {
    onKeyDownCapture: () => void;
    onPointerDownCapture: () => void;
  };
}

/**
 * Tracks keyboard vs pointer input modality across an interactive surface.
 * Keyboard-driven moves settle instantly (0ms) while pointer input glides (すーっ).
 */
export function useInputModality(options: UseInputModalityOptions = {}): UseInputModalityResult {
  const { initial = "pointer", onChange } = options;
  const [modality, setModalityState] = useState<I484InputModality>(initial);
  const modalityRef = useRef<I484InputModality>(initial);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const setModality = useCallback((next: I484InputModality) => {
    if (modalityRef.current === next) {
      return;
    }
    modalityRef.current = next;
    setModalityState(next);
    onChangeRef.current?.(next);
  }, []);

  const markKeyboard = useCallback(() => setModality("keyboard"), [setModality]);
  const markPointer = useCallback(() => setModality("pointer"), [setModality]);
  const readModality = useCallback(() => modalityRef.current, []);

  const containerProps = useMemo(
    () => ({
      onKeyDownCapture: markKeyboard,
      onPointerDownCapture: markPointer,
    }),
    [markKeyboard, markPointer],
  );

  return {
    modality,
    instant: modality === "keyboard",
    isKeyboard: modality === "keyboard",
    setModality,
    markKeyboard,
    markPointer,
    readModality,
    containerProps,
  };
}
