"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import gsap from "gsap";
import { ChevronLeft, ChevronRight, Play, RotateCcw } from "lucide-react";
import { STORIA_ALL_YEARS_MILESTONES } from "../storiaAllYearsData";
import { getMilestoneGallery, StoriaMediaLightboxDialog } from "../StoriaArcLayouts";
import { StoriaRulerScrubber } from "../StoriaControls";
import { StoriaYearBackdropStack } from "../StoriaYearBackdropStack";
import {
  MOSAIC_LAYOUT_PRESETS,
  buildMosaicEnterVars,
  buildMosaicExitVars,
  type MosaicLayoutPreset,
} from "./storiaMosaicLayouts";

const MILESTONES = STORIA_ALL_YEARS_MILESTONES;
const MAX_IDX = MILESTONES.length - 1;

function subscribeReducedMotion(cb: () => void) {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}
const getReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedMotionServer = () => false;

interface Scene {
  key: number;
  milestoneIdx: number;
  layoutIdx: number;
}

interface SceneState {
  current: Scene;
  outgoing: Scene | null;
  dir: 1 | -1;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function MosaicBoard({
  scene,
  role,
  preset,
  onOpenSlot,
}: {
  scene: Scene;
  role: "current" | "outgoing";
  preset: MosaicLayoutPreset;
  onOpenSlot?: (slotIdx: number) => void;
}) {
  const milestone = MILESTONES[scene.milestoneIdx];
  const gallery = getMilestoneGallery(milestone);
  const isCurrent = role === "current";

  return (
    <div
      data-board={role}
      data-scene={scene.key}
      aria-hidden={!isCurrent}
      className={`absolute inset-0 ${isCurrent ? "z-20" : "pointer-events-none z-10"} ${
        preset.needsPerspective ? "perspective-[1200px]" : ""
      }`}
    >
      {preset.slots.map((slot, slotIdx) => {
        const tile = gallery[slotIdx % gallery.length];
        const isFrame = tile.posterSrc.startsWith("/images/media/video-frames/");
        return (
          <button
            key={`${scene.key}-${slotIdx}`}
            type="button"
            data-card
            data-slot={slotIdx}
            tabIndex={isCurrent ? 0 : -1}
            onClick={() => isCurrent && onOpenSlot?.(slotIdx)}
            aria-label={`Open ${milestone.year} ${tile.kind === "video" ? "video" : "photo"}: ${tile.label}`}
            style={
              {
                "--slot-x": slot.x,
                "--slot-y": slot.y,
                "--slot-w": slot.w,
                "--slot-h": slot.h,
                "--slot-z": slot.z ?? 1,
              } as React.CSSProperties
            }
            className="storia-mosaic-slot storia-mosaic-card-drift group cursor-pointer overflow-clip rounded-[var(--radius-box)] bg-purple-950/60 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
          >
            <Image
              src={tile.posterSrc}
              alt={isCurrent ? tile.alt : ""}
              fill
              sizes="(min-width: 1400px) 30vw, 50vw"
              className={`object-cover transition-transform duration-700 ${
                isFrame ? "scale-[1.35] group-hover:scale-[1.42]" : "group-hover:scale-105"
              }`}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"
            />
            {tile.kind === "video" && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 right-2 flex rounded-full bg-black/60 p-2 text-white backdrop-blur-sm"
              >
                <Play className="size-3 fill-current" />
              </span>
            )}
            <span className="pointer-events-none absolute inset-x-0 bottom-0 line-clamp-1 p-2 font-sans text-xs font-semibold uppercase tracking-wider text-white/95">
              {slotIdx === 0 ? `${milestone.year} • ${tile.label}` : tile.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function StoriaMosaicLabClient() {
  const presets = MOSAIC_LAYOUT_PRESETS;
  const title = "Storia Mosaic — Polaroid Deal";
  const layoutCount = presets.length;
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getReducedMotionServer
  );
  const [scenes, setScenes] = useState<SceneState>({
    current: { key: 0, milestoneIdx: 8, layoutIdx: 0 },
    outgoing: null,
    dir: 1,
  });
  const [lightboxSlotIdx, setLightboxSlotIdx] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const keyRef = useRef(0);

  const { current, outgoing, dir } = scenes;
  const preset = presets[current.layoutIdx] ?? presets[0];
  const outgoingPreset = outgoing ? (presets[outgoing.layoutIdx] ?? presets[0]) : null;
  const milestone = MILESTONES[current.milestoneIdx];

  const goTo = useCallback((next: { milestoneIdx?: number; layoutIdx?: number }) => {
    setScenes((prev) => {
      const milestoneIdx = Math.max(
        0,
        Math.min(MAX_IDX, next.milestoneIdx ?? prev.current.milestoneIdx)
      );
      const layoutIdx = (((next.layoutIdx ?? prev.current.layoutIdx) % layoutCount) + layoutCount) % layoutCount;
      const nextDir: 1 | -1 =
        milestoneIdx < prev.current.milestoneIdx ? -1 : 1;
      return {
        current: { key: prev.current.key + 1, milestoneIdx, layoutIdx },
        outgoing: prev.current,
        dir: nextDir,
      };
    });
  }, [layoutCount]);

  const selectYear = useCallback(
    (idx: number) => {
      if (idx === current.milestoneIdx) return;
      goTo({ milestoneIdx: idx });
    },
    [current.milestoneIdx, goTo]
  );

  // Run enter on the current board + exit on the outgoing board whenever the scene changes.
  useIsomorphicLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    keyRef.current = current.key;
    const stageW = stage.clientWidth;
    const stageH = stage.clientHeight;

    const ctx = gsap.context(() => {
      const enterCards = gsap.utils.toArray<HTMLElement>(
        `[data-board="current"][data-scene="${current.key}"] [data-card]`
      );
      const exitCards = outgoing
        ? gsap.utils.toArray<HTMLElement>(
            `[data-board="outgoing"][data-scene="${outgoing.key}"] [data-card]`
          )
        : [];

      const clearOutgoing = () => {
        if (keyRef.current !== current.key) return;
        setScenes((prev) =>
          prev.current.key === current.key ? { ...prev, outgoing: null } : prev
        );
      };

      if (prefersReducedMotion) {
        enterCards.forEach((card, i) => {
          gsap.set(card, { autoAlpha: 1, rotation: preset.slots[i]?.r ?? 0 });
        });
        gsap.to(exitCards, { autoAlpha: 0, duration: 0.2, onComplete: clearOutgoing });
        if (exitCards.length === 0) gsap.from(enterCards, { autoAlpha: 0, duration: 0.3 });
        return;
      }

      enterCards.forEach((card, i) => {
        const slot = preset.slots[i];
        const { from, to } = buildMosaicEnterVars(preset, {
          i,
          dir,
          slot,
          stageW,
          stageH,
          count: enterCards.length,
        });
        gsap.fromTo(
          card,
          from,
          {
            ...to,
            duration: preset.enter.duration,
            ease: preset.enter.ease,
            delay: (outgoing ? 0.12 : 0) + i * preset.enter.stagger,
            overwrite: "auto",
          }
        );
      });

      if (outgoing && outgoingPreset && exitCards.length > 0) {
        const tl = gsap.timeline({ onComplete: clearOutgoing });
        exitCards.forEach((card, i) => {
          const slot = outgoingPreset.slots[i];
          tl.to(
            card,
            {
              ...buildMosaicExitVars(outgoingPreset, {
                i,
                dir,
                slot,
                stageW,
                stageH,
                count: exitCards.length,
              }),
              duration: outgoingPreset.exit.duration,
              ease: outgoingPreset.exit.ease,
              overwrite: "auto",
            },
            i * outgoingPreset.exit.stagger
          );
        });
      } else if (outgoing) {
        clearOutgoing();
      }
    }, stage);

    return () => ctx.kill();
    // Only re-run when the current scene changes; outgoing is captured for that change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current.key, prefersReducedMotion]);

  // Keyboard: ←/→ change layout, ↑/↓ change year.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[role='slider']")) return;
      if (e.key === "ArrowRight") goTo({ layoutIdx: current.layoutIdx + 1 });
      else if (e.key === "ArrowLeft") goTo({ layoutIdx: current.layoutIdx - 1 });
      else if (e.key === "ArrowDown") goTo({ milestoneIdx: current.milestoneIdx + 1 });
      else if (e.key === "ArrowUp") goTo({ milestoneIdx: current.milestoneIdx - 1 });
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current.layoutIdx, current.milestoneIdx, goTo]);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  return (
    <>
      {mounted &&
        createPortal(
          <div
            id="media-bleed-backdrop"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-[5] isolate overflow-hidden bg-black select-none"
          >
            <StoriaYearBackdropStack
              milestones={MILESTONES}
              activeIdx={current.milestoneIdx}
              prevIdx={outgoing?.milestoneIdx ?? null}
            />
          </div>,
          document.body
        )}

      <main className="relative min-h-dvh w-full overflow-hidden bg-transparent text-white">

      <header className="relative z-40 flex flex-col gap-4 px-8 pt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="font-sans text-2xl font-bold uppercase tracking-tight">
              {title}
            </h1>
            <p className="font-sans text-sm text-purple-200/75">
              <span className="font-semibold text-white">
                {String(current.layoutIdx + 1).padStart(2, "0")} · {preset.name}
              </span>{" "}
              — In: {preset.enterLabel} · Out: {preset.exitLabel}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goTo({ layoutIdx: current.layoutIdx - 1 })}
              aria-label="Previous layout"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15 transition-colors hover:bg-white/20"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => goTo({ layoutIdx: current.layoutIdx })}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-4 py-2 font-sans text-xs font-semibold uppercase tracking-wider ring-1 ring-white/15 transition-colors hover:bg-white/20"
            >
              <RotateCcw className="size-3.5" />
              Replay
            </button>
            <button
              type="button"
              onClick={() => goTo({ layoutIdx: current.layoutIdx + 1 })}
              aria-label="Next layout"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15 transition-colors hover:bg-white/20"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
        <nav aria-label="Mosaic layouts" className="flex flex-wrap gap-2">
          {presets.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={idx === current.layoutIdx}
              title={p.name}
              onClick={() => goTo({ layoutIdx: idx })}
              className={`cursor-pointer rounded-full px-3 py-1 font-sans text-xs font-semibold tabular-nums transition-colors ${
                idx === current.layoutIdx
                  ? "bg-white text-black"
                  : "bg-white/10 text-purple-100 ring-1 ring-white/15 hover:bg-white/20"
              }`}
            >
              {String(idx + 1).padStart(2, "0")} {p.name}
            </button>
          ))}
        </nav>
      </header>

      <section
        aria-labelledby="mosaic-lab-heading"
        className="relative z-30 grid grid-cols-12 items-center gap-8 px-8 py-8"
      >
        <div className="col-span-12 flex flex-col gap-4 lg:col-span-4">
          <h2
            id="mosaic-lab-heading"
            className="storia-monumental-h3 max-w-xl uppercase text-white"
          >
            {milestone.title}
          </h2>
          <p className="font-sans text-xs font-light uppercase tracking-widest text-purple-200/75 sm:text-sm">
            {milestone.year} • {milestone.venueMeta}
          </p>
          <p className="max-w-lg font-sans text-sm text-purple-100/85">{milestone.subtitle}</p>
          <p className="font-sans text-xs text-purple-200/55">
            ←/→ switch layout · ↑/↓ change year
          </p>
          <div className="w-full max-w-lg pt-8">
            <StoriaRulerScrubber
              variant="column"
              milestones={MILESTONES}
              activeIdx={current.milestoneIdx}
              onSelectIdx={selectYear}
              onScrubIdx={selectYear}
            />
          </div>
        </div>

        <div
          ref={stageRef}
          className="relative col-span-12 h-[72dvh] min-h-[480px] lg:col-span-8"
        >
          {outgoing && outgoingPreset && (
            <MosaicBoard key={outgoing.key} scene={outgoing} role="outgoing" preset={outgoingPreset} />
          )}
          <MosaicBoard
            key={current.key}
            scene={current}
            role="current"
            preset={preset}
            onOpenSlot={setLightboxSlotIdx}
          />
        </div>
      </section>

      <StoriaMediaLightboxDialog
        milestone={milestone}
        selectedSlotIdx={lightboxSlotIdx}
        prefersReducedMotion={prefersReducedMotion}
        onSelectSlot={setLightboxSlotIdx}
        onClose={() => setLightboxSlotIdx(null)}
      />
      </main>
    </>
  );
}
