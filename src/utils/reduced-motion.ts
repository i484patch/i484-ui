/**
 * Returns true when reduced motion is requested through the document-level
 * override (`data-i484-reduced-motion="true"`), an ancestor provider root
 * (`data-i484-reduced-motion`), or the OS media query.
 * Safe to call during SSR.
 */
export function prefersReducedMotion(el?: Element | null): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  const ancestor = el?.closest("[data-i484-reduced-motion]");
  if (ancestor && ancestor.getAttribute("data-i484-reduced-motion") !== "false") {
    return true;
  }
  if (
    typeof document !== "undefined" &&
    document.documentElement.dataset.i484ReducedMotion === "true"
  ) {
    return true;
  }
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}
