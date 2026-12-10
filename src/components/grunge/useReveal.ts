"use client";

import { useEffect, useRef } from "react";

/**
 * Progressive-enhancement reveal.
 *
 * The server renders the element in its FINAL painted state. Only once this
 * effect runs on the client does it mark the node `data-armed="true"`, which is
 * what lets the CSS hide it ready to animate in. So if JS never runs, hydration
 * fails, or the observer never fires, the content is simply visible rather than
 * invisible — which matters because dark text sits on top of some of these.
 *
 * It writes data attributes straight onto the node instead of using state, so a
 * reveal costs no re-render.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(
  enabled = true,
  options: IntersectionObserverInit = { threshold: 0.25 }
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    const reveal = () => {
      el.dataset.in = "true";
    };

    // arm first: from here the CSS may hide it pending the reveal
    el.dataset.armed = "true";

    let done = false;
    let io: IntersectionObserver | null = null;

    const onScroll = () => check();

    const stop = () => {
      io?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };

    const finish = () => {
      if (done) return;
      done = true;
      reveal();
      stop();
    };

    // Rect check: the dependable path. Some pages (scroll wrappers, blur
    // overlays, content-visibility) stop the observer firing, and a reveal that
    // never fires leaves content hidden, so we never rely on it alone.
    const check = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.top < window.innerHeight * 0.92 && r.bottom > 0) finish();
    };

    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((entries) => {
        for (const entry of entries) if (entry.isIntersecting) finish();
      }, options);
      io.observe(el);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    check();

    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  return ref;
}
