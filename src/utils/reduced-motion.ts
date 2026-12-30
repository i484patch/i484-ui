/**
 * Returns true when reduced motion is requested through the document-level
 * override (`data-i484-reduced-motion="true"`) or the OS media query.
 * Safe to call during SSR.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  if (
    typeof document !== "undefined" &&
    document.documentElement.dataset.i484ReducedMotion === "true"
  ) {
    return true;
  }
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}
