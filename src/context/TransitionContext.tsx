"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import {
  BRUSH_WIPE_DEFAULTS,
  brushWipeTotal,
  createBrushWipe,
  type BrushWipe,
  type BrushWipeOptions,
} from "@/lib/brushWipeEngine";
import { playActiveTransitionSound } from "@/lib/transition-sounds";

export type TransitionMode = "idle" | "covering" | "covered" | "uncovering";

interface TransitionContextValue {
  mode: TransitionMode;
  setMode: (m: TransitionMode) => void;
  pendingHref: string | null;
  requestTransition: (href: string, force?: boolean) => void;
  clearPendingHref: () => void;
  isTransitioning: boolean;
  isCovered: boolean;
  isPending: boolean;
}

const TransitionContext = createContext<TransitionContextValue>({
  mode: "idle",
  setMode: () => {},
  pendingHref: null,
  requestTransition: () => {},
  clearPendingHref: () => {},
  isTransitioning: false,
  isCovered: false,
  isPending: false,
});

const emptySubscribe = () => () => {};

// Always use the locked site-wide canvas-mask brush wipe (removes content, keeps background)
// so experiments on /brush-wipe-test cannot accidentally overwrite the live page transition.
function readBrushWipeOptions(): BrushWipeOptions {
  return {
    ...BRUSH_WIPE_DEFAULTS,
    paintFillMode: "canvas",
  };
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [mode, setMode] = useState<TransitionMode>("idle");
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [wipeActive, setWipeActive] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wipeRef = useRef<BrushWipe | null>(null);
  const rafRef = useRef<number>(0);
  const runningRef = useRef(false);
  const pathnameRef = useRef(pathname);
  const navResolveRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pathnameRef.current = pathname;
    if (navResolveRef.current) {
      const resolve = navResolveRef.current;
      navResolveRef.current = null;
      resolve();
    }
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      runningRef.current = false;
    };
  }, []);

  const runCanvasPhase = useCallback(
    (wipe: BrushWipe, opts: BrushWipeOptions, phase: "cover" | "reveal"): Promise<void> => {
      const total = Math.max(0.05, brushWipeTotal(opts));
      return new Promise((resolve) => {
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          window.clearTimeout(safetyTimer);
          resolve();
        };
        const safetyTimer = window.setTimeout(finish, Math.round(total * 1000) + 450);
        const start = performance.now();
        const step = (now: number) => {
          if (finished) return;
          const elapsed = (now - start) / 1000;
          const clamped = Math.min(total, elapsed);
          try {
            wipe.draw(opts, clamped, phase);
          } catch {
            finish();
            return;
          }
          if (elapsed < total) {
            rafRef.current = window.requestAnimationFrame(step);
          } else {
            finish();
          }
        };
        rafRef.current = window.requestAnimationFrame(step);
      });
    },
    [],
  );

  const requestTransition = useCallback(
    (href: string, force = false) => {
      const currentPath =
        typeof window !== "undefined" ? window.location.pathname : "";
      if (href.startsWith("/studio") || currentPath.startsWith("/studio")) {
        return;
      }
      const cleanHref = href.split(/[?#]/)[0];
      const cleanPath = currentPath.split(/[?#]/)[0];
      if (!force && cleanHref === cleanPath) {
        if (typeof window !== "undefined" && (window as any).__lenis) {
          (window as any).__lenis.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      const skipAnim =
        typeof window === "undefined" ||
        window.location.search.includes("bypass=true") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (skipAnim) {
        router.push(href);
        return;
      }

      if (runningRef.current) {
        router.push(href);
        return;
      }

      runningRef.current = true;
      setWipeActive(true);
      setPendingHref(href);
      (window as any).__pageTransitionActive = true;

      // Start prefetching target route immediately while the cover brush sweeps
      try {
        router.prefetch(href);
      } catch {
        // ignore prefetch errors
      }

      void (async () => {
        try {
          // Wait one frame for the portal canvas to be visible & measurable
          await new Promise<void>((r) => {
            rafRef.current = window.requestAnimationFrame(() => r());
          });

          const canvas = canvasRef.current;
          if (!canvas) {
            router.push(href);
            return;
          }

          if (!wipeRef.current) {
            wipeRef.current = createBrushWipe(canvas);
          }
          const wipe = wipeRef.current;
          const opts = readBrushWipeOptions();
          wipe.resize();

          // 1) Brush-wipe cover across the current page
          try {
            playActiveTransitionSound("cover");
          } catch {
            // ignore audio errors
          }
          await runCanvasPhase(wipe, opts, "cover");

          // 2) Navigate to the new route and wait for pathname swap (or 1.8s safety timeout)
          let navigated = cleanHref === pathnameRef.current;
          const waitForRoute = new Promise<void>((resolve) => {
            if (navigated) {
              resolve();
              return;
            }
            let settled = false;
            const done = (didNav: boolean) => {
              if (settled) return;
              settled = true;
              if (didNav) navigated = true;
              navResolveRef.current = null;
              window.clearTimeout(timer);
              resolve();
            };
            navResolveRef.current = () => done(true);
            const timer = window.setTimeout(() => done(false), 1800);
          });

          router.push(href);
          if ((window as any).__lenis) {
            (window as any).__lenis.scrollTo(0, { immediate: true });
          } else {
            window.scrollTo(0, 0);
          }

          await waitForRoute;

          // Fallback: if Next.js soft navigation stalled, force a hard navigation so clicks never silently fail
          const currentNow =
            (window.location.pathname || "/").replace(/\/+$/, "") || "/";
          const targetNow = cleanHref.replace(/\/+$/, "") || "/";
          if (!navigated && currentNow !== targetNow) {
            window.location.assign(href);
            return;
          }

          // Brief hold while covered so the new page paints underneath
          const holdMs = Math.max(80, Math.round((opts.hold ?? 0.25) * 1000));
          await new Promise<void>((r) => window.setTimeout(r, holdMs));

          // 3) Brush-wipe reveal to uncover the new page
          wipe.resize();
          try {
            playActiveTransitionSound("reveal");
          } catch {
            // ignore audio errors
          }
          await runCanvasPhase(wipe, opts, "reveal");

          const ctx = canvas.getContext("2d");
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
        } catch {
          // If anything in the canvas wipe fails, always complete navigation
          try {
            router.push(href);
          } catch {
            window.location.assign(href);
          }
        } finally {
          runningRef.current = false;
          setWipeActive(false);
          setPendingHref(null);
          (window as any).__pageTransitionActive = false;
          window.dispatchEvent(new Event("7h:pagetransition:done"));
        }
      })();
    },
    [router, runCanvasPhase],
  );

  const clearPendingHref = useCallback(() => setPendingHref(null), []);

  // Lightweight global internal link interceptor (replaces 3,804-line legacy PageTransition.tsx)
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el || el.tagName === "BUTTON" || el.closest("button")) return;
      const target = el.closest<HTMLAnchorElement>("a[href]");
      if (!target) return;
      if (
        target.target === "_blank" ||
        target.hasAttribute("download") ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      ) {
        return;
      }
      const href = target.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("javascript:")
      ) {
        return;
      }
      const currentPath = window.location.pathname || "/";
      if (currentPath.startsWith("/studio") || href.startsWith("/studio")) return;
      const cleanHref = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
      const cleanCurrent = currentPath.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
      if (cleanHref === cleanCurrent) return;
      e.preventDefault();
      requestTransition(href);
    };

    document.addEventListener("click", handleGlobalClick, true);
    return () => document.removeEventListener("click", handleGlobalClick, true);
  }, [requestTransition]);

  const value = useMemo<TransitionContextValue>(
    () => ({
      mode,
      setMode,
      pendingHref,
      requestTransition,
      clearPendingHref,
      isTransitioning: wipeActive,
      isCovered: false,
      isPending: wipeActive,
    }),
    [mode, pendingHref, requestTransition, clearPendingHref, wipeActive],
  );

  return (
    <TransitionContext.Provider value={value}>
      {children}
      {mounted &&
        createPortal(
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-[2147483645] h-dvh w-screen ${
              wipeActive ? "block" : "hidden"
            }`}
          />,
          document.body,
        )}
    </TransitionContext.Provider>
  );
}

export function useTransition() {
  return useContext(TransitionContext);
}
