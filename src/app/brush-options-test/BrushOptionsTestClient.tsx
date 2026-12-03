"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Play, Repeat } from "lucide-react";
import { createWipeEngine, type WipeEngine } from "./brushOptionEngines";
import { BRUSHY_VARIANTS, type BrushyVariantMeta } from "./brushyVariants";

type RunKind = "preloader" | "transition";

const SPEEDS = [
  { label: "Fast", ms: 650 },
  { label: "Medium", ms: 950 },
  { label: "Slow", ms: 1500 },
] as const;

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export default function BrushOptionsTestClient() {
  const [scene, setScene] = useState<"A" | "B">("A");
  const [duration, setDuration] = useState<number>(950);
  const [busy, setBusy] = useState<string | null>(null);
  const [lastRun, setLastRun] = useState<{ version: BrushyVariantMeta; kind: RunKind } | null>(
    null,
  );
  const [showLoader, setShowLoader] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const engineRef = useRef<WipeEngine | null>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, []);

  const run = async (version: BrushyVariantMeta, kind: RunKind) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(version.id);
    setLastRun({ version, kind });
    setError(null);
    try {
      const engine = createWipeEngine("canvas-layered-brushy", {
        color: "#0b0912",
        accent: "#5b2ee6",
        duration,
        variant: version.variant,
      });
      engineRef.current = engine;
      await engine.prepare();
      if (kind === "preloader") {
        engine.setCovered();
        setShowLoader(true);
        await wait(1200);
        setShowLoader(false);
        await wait(240);
        await engine.uncover();
      } else {
        await engine.cover();
        setScene((s) => (s === "A" ? "B" : "A"));
        window.scrollTo({ top: 0 });
        await wait(180);
        await engine.uncover();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "That version failed to run.");
    } finally {
      engineRef.current?.destroy();
      engineRef.current = null;
      setShowLoader(false);
      busyRef.current = false;
      setBusy(null);
    }
  };

  return (
    <main className="site-container flex flex-col gap-10 pt-28 pb-28">
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-4xl font-extrabold tracking-tight text-[#f6f3fc] uppercase md:text-5xl">
          Three-Swipe Brush Transition
        </h1>
        <p className="max-w-2xl text-base text-[#f6f3fc]/75">
          Three brush swipes cover the whole page: yellow left to right, purple right to left, black
          left to right. <strong>Preloader Swipe</strong> starts covered and brushes the cover off.{" "}
          <strong>Page Transition</strong> brushes it on, swaps Scene A and B, then brushes it off.
        </p>
      </header>

      <section
        aria-label="Test settings"
        className="flex flex-wrap items-end gap-x-10 gap-y-5 border border-[#f6f3fc]/12 bg-[#16121f]/85 p-5"
      >
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold text-[#f6f3fc]/60 uppercase">Speed</span>
          <div className="flex flex-wrap gap-2">
            {SPEEDS.map((s) => (
              <button
                key={s.ms}
                type="button"
                aria-pressed={duration === s.ms}
                onClick={() => setDuration(s.ms)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-bold uppercase transition-colors ${
                  duration === s.ms
                    ? "border-[#ffe11a] text-[#ffe11a]"
                    : "border-[#f6f3fc]/20 text-[#f6f3fc]/80 hover:border-[#9b7dff]"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={!lastRun || busy !== null}
          onClick={() => lastRun && void run(lastRun.version, lastRun.kind)}
          className="flex cursor-pointer items-center gap-2 rounded-full bg-[#ffe11a] px-6 py-3 text-sm font-bold text-[#0b0912] uppercase transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-40"
        >
          <Repeat className="h-4 w-4" />
          <span>{lastRun ? `Replay ${lastRun.version.name}` : "Replay last"}</span>
        </button>
      </section>

      {error && (
        <p role="alert" className="border border-[#ffe11a]/60 bg-[#16121f] p-4 text-sm text-[#ffe11a]">
          {error}
        </p>
      )}

      <section
        aria-label="Scene being transitioned"
        className={`flex min-h-[260px] flex-col items-center justify-center gap-3 border p-8 text-center ${
          scene === "A" ? "border-[#9b7dff]/40 bg-[#0b0912]" : "border-[#ffe11a]/50 bg-[#2a1670]"
        }`}
      >
        <p className="text-xs font-bold text-[#ffe11a] uppercase">Scene {scene}</p>
        <p className="font-heading text-4xl font-extrabold text-[#f6f3fc] uppercase md:text-6xl">
          {scene === "A" ? "Live Tour Dates" : "80s Mixtape"}
        </p>
        <p className="max-w-md text-sm text-[#f6f3fc]/70">
          {scene === "A"
            ? "Stand-in for the page you are leaving."
            : "Stand-in for the page you are arriving on."}
        </p>
      </section>

      <section aria-labelledby="versions-heading" className="flex flex-col gap-4">
        <h2
          id="versions-heading"
          className="font-heading text-2xl font-bold text-[#f6f3fc] uppercase"
        >
          {BRUSHY_VARIANTS.length} Versions
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {BRUSHY_VARIANTS.map((version, index) => {
            const isBusy = busy === version.id;
            return (
              <article
                key={version.id}
                className={`flex flex-col justify-between gap-5 border p-5 transition-colors ${
                  isBusy
                    ? "border-[#ffe11a] bg-[#16121f]"
                    : "border-[#f6f3fc]/12 bg-[#16121f]/75 hover:border-[#9b7dff]/60"
                }`}
              >
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-xs font-bold text-[#ffe11a]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-heading text-xl font-bold text-[#f6f3fc] uppercase">
                    {version.name}
                  </h3>
                  <p className="text-sm text-[#f6f3fc]/80">{version.look}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void run(version, "preloader")}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#ffe11a] px-4 py-2.5 text-xs font-bold whitespace-nowrap text-[#0b0912] uppercase transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-40"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Preloader Swipe</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void run(version, "transition")}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#5b2ee6] px-4 py-2.5 text-xs font-bold whitespace-nowrap text-[#f6f3fc] uppercase transition-colors hover:bg-[#9b7dff] hover:text-[#0b0912] disabled:cursor-default disabled:opacity-40"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Page Transition</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {typeof document !== "undefined" &&
        busy !== null &&
        createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center gap-3 text-[#f6f3fc] transition-opacity duration-200"
            style={{ zIndex: 2147483647, opacity: showLoader ? 1 : 0 }}
          >
            <span className="text-6xl md:text-8xl" style={{ fontFamily: "var(--font-kaishou)" }}>
              7th Heaven
            </span>
            <span className="text-xs font-bold tracking-[0.3em] uppercase">Loading</span>
          </div>,
          document.body,
        )}
    </main>
  );
}
