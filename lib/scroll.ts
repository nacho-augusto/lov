// Small helper to scroll to a section, preferring the active Lenis instance
// (exposed on window by SmoothScroll) and falling back to native behaviour.

type LenisLike = {
  scrollTo: (
    target: string | number | HTMLElement,
    opts?: { offset?: number; duration?: number; onComplete?: () => void },
  ) => void;
};

declare global {
  interface Window {
    __lenis?: LenisLike;
  }
}

export function scrollToId(id: string, offset = -72) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = window.__lenis;
  if (lenis) {
    // Sections further down render lazily (content-visibility), so their real height can
    // differ a little from the estimate used on the way: correct on arrival if needed.
    lenis.scrollTo(el, {
      offset,
      duration: 1.2,
      onComplete: () => {
        if (Math.abs(el.getBoundingClientRect().top + offset) > 4) lenis.scrollTo(el, { offset, duration: 0.5 });
      },
    });
  } else {
    const y = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
}
