"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  createHalftonePattern,
  drawBrushLayer,
  easeInOutQuad,
  type BrushTransitionStyleId,
} from "./brushTransitionEngines";

const STYLE_STORAGE_KEY = "7h_brush_transition_style_v1";

interface CanvasBrushTransitionContextValue {
  isTransitioning: boolean;
  activeStyle: BrushTransitionStyleId;
  setActiveStyle: (style: BrushTransitionStyleId) => void;
  navigateWithTransition: (
    href: string,
    styleOverride?: BrushTransitionStyleId,
  ) => Promise<void>;
  triggerPreview: (styleOverride?: BrushTransitionStyleId) => void;
}

const CanvasBrushTransitionContext =
  createContext<CanvasBrushTransitionContextValue | null>(null);

export function useOptionalCanvasBrushTransition() {
  return useContext(CanvasBrushTransitionContext);
}

function readStoredStyle(): BrushTransitionStyleId {
  if (typeof window === "undefined") return "zigzag-sweep";
  try {
    const val = localStorage.getItem(STYLE_STORAGE_KEY) as BrushTransitionStyleId | null;
    return val || "zigzag-sweep";
  } catch {
    return "zigzag-sweep";
  }
}

export function CanvasBrushTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);
  const activeRef = useRef(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activeStyle, setActiveStyleState] =
    useState<BrushTransitionStyleId>(readStoredStyle);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const setActiveStyle = useCallback((style: BrushTransitionStyleId) => {
    setActiveStyleState(style);
    try {
      localStorage.setItem(STYLE_STORAGE_KEY, style);
    } catch {
      // ignore storage errors
    }
  }, []);

  const runBrushTransition = useCallback(
    async (href: string | null, styleOverride?: BrushTransitionStyleId) => {
      if (typeof window === "undefined") return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        if (href) router.push(href);
        return;
      }

      if (activeRef.current) return;
      activeRef.current = true;
      setIsTransitioning(true);

      const styleToRun = styleOverride || activeStyle;

      await new Promise<void>((r) => requestAnimationFrame(() => r()));

      const canvas = canvasRef.current;
      if (!canvas) {
        activeRef.current = false;
        setIsTransitioning(false);
        if (href) router.push(href);
        return;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        activeRef.current = false;
        setIsTransitioning(false);
        if (href) router.push(href);
        return;
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const goldPattern =
        createHalftonePattern(ctx, "#ffe11a", "rgba(11, 9, 18, 0.12)") || "#ffe11a";
      const violetPattern =
        createHalftonePattern(ctx, "#5b2ee6", "rgba(11, 9, 18, 0.22)") || "#5b2ee6";

      const rootStyle = getComputedStyle(document.documentElement);
      const kaishouFamily =
        rootStyle.getPropertyValue("--font-kaishou").trim() || '"Kaishou", cursive, sans-serif';

      const COVER_MS = 640;
      const UNCOVER_MS = 560;

      // Phase 1: Two-tone brush cover
      await new Promise<void>((resolve) => {
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / COVER_MS);
          ctx.clearRect(0, 0, w, h);

          // Leading Gold pass ahead of main Royal Violet halftone pass
          const leadT = Math.min(1, t * 1.12);
          const mainT = Math.max(0, (t - 0.1) / 0.9);

          drawBrushLayer(ctx, w, h, leadT, styleToRun, goldPattern, 11);
          if (mainT > 0) {
            drawBrushLayer(ctx, w, h, mainT, styleToRun, violetPattern, 57);
          }

          const wordAlpha = easeInOutQuad((t - 0.34) / 0.38);
          if (wordAlpha > 0.01) {
            ctx.save();
            ctx.globalAlpha = wordAlpha;
            const fontSize = Math.min(h * 0.28, w * 0.16);
            ctx.font = `400 ${fontSize}px ${kaishouFamily}`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#f6f3fc";
            ctx.fillText("7th Heaven", w * 0.5, h * 0.5);
            ctx.restore();
          }

          if (t < 1) {
            rafRef.current = requestAnimationFrame(step);
          } else {
            resolve();
          }
        };
        rafRef.current = requestAnimationFrame(step);
      });

      // Route swap at 100% coverage
      if (href) {
        const prevPath = pathnameRef.current;
        router.push(href);
        await new Promise<void>((resolve) => {
          const deadline = performance.now() + 420;
          const check = () => {
            if (pathnameRef.current !== prevPath || performance.now() >= deadline) {
              resolve();
            } else {
              rafRef.current = requestAnimationFrame(check);
            }
          };
          rafRef.current = requestAnimationFrame(check);
        });
      } else {
        await new Promise<void>((r) => window.setTimeout(r, 140));
      }

      // Phase 2: Two-tone brush uncover (erases paint off screen to reveal next page)
      await new Promise<void>((resolve) => {
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / UNCOVER_MS);
          ctx.globalCompositeOperation = "source-over";
          ctx.clearRect(0, 0, w, h);
          ctx.fillStyle = violetPattern;
          ctx.fillRect(0, 0, w, h);

          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - t * 1.45);
          const fontSize = Math.min(h * 0.28, w * 0.16);
          ctx.font = `400 ${fontSize}px ${kaishouFamily}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#f6f3fc";
          ctx.fillText("7th Heaven", w * 0.5, h * 0.5);
          ctx.restore();

          const leadT = Math.min(1, t * 1.1);
          const eraseT = Math.max(0, (t - 0.08) / 0.92);
          drawBrushLayer(ctx, w, h, leadT, styleToRun, goldPattern, 211);

          if (eraseT > 0) {
            ctx.globalCompositeOperation = "destination-out";
            drawBrushLayer(ctx, w, h, eraseT, styleToRun, "#000000", 257);
            ctx.globalCompositeOperation = "source-over";
          }

          if (t < 1) {
            rafRef.current = requestAnimationFrame(step);
          } else {
            ctx.clearRect(0, 0, w, h);
            resolve();
          }
        };
        rafRef.current = requestAnimationFrame(step);
      });

      activeRef.current = false;
      setIsTransitioning(false);
    },
    [activeStyle, router],
  );

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const navigateWithTransition = useCallback(
    (href: string, styleOverride?: BrushTransitionStyleId) =>
      runBrushTransition(href, styleOverride),
    [runBrushTransition],
  );

  const triggerPreview = useCallback(
    (styleOverride?: BrushTransitionStyleId) => {
      void runBrushTransition(null, styleOverride);
    },
    [runBrushTransition],
  );

  const value = useMemo(
    () => ({
      isTransitioning,
      activeStyle,
      setActiveStyle,
      navigateWithTransition,
      triggerPreview,
    }),
    [isTransitioning, activeStyle, setActiveStyle, navigateWithTransition, triggerPreview],
  );

  return (
    <CanvasBrushTransitionContext.Provider value={value}>
      {children}
      {isTransitioning && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[99999] block h-full w-full"
        />
      )}
    </CanvasBrushTransitionContext.Provider>
  );
}
