type ScrollTarget = number | HTMLElement | string;

type LenisScroller = (
  target: ScrollTarget,
  options?: { offset?: number; immediate?: boolean }
) => void;

declare global {
  interface Window {
    __freshbeesScrollTo?: LenisScroller;
  }
}

export function scrollToTarget(
  target: ScrollTarget,
  options?: { offset?: number; immediate?: boolean }
) {
  if (typeof window === "undefined") return;

  if (window.__freshbeesScrollTo) {
    window.__freshbeesScrollTo(target, options);
    return;
  }

  const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const behavior: ScrollBehavior =
    options?.immediate || reduced ? "auto" : "smooth";

  if (typeof target === "number") {
    window.scrollTo({ top: target + (options?.offset ?? 0), behavior });
    return;
  }

  const el =
    typeof target === "string" ? document.querySelector(target) : target;
  if (el instanceof HTMLElement) {
    const top =
      el.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0);
    window.scrollTo({ top, behavior });
  }
}
