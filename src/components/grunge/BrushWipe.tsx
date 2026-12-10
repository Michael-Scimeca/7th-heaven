"use client";

import React, { useEffect, useRef } from "react";
import { BRUSH, maskStyle, pick } from "./assets";

type Stroke = {
  color: string;
  /** Which side the stroke travels from. */
  from: "left" | "right";
  /** 0-1 vertical position of the stroke band. */
  top: number;
  height: number;
  rotate?: number;
  delay: number;
  variant?: number;
};

type Props = {
  /** "in" covers the screen, "out" clears it. */
  play: "in" | "out";
  strokes?: Stroke[];
  duration?: number;
  onDone?: () => void;
  zIndex?: number;
};

const DEFAULT_STROKES: Stroke[] = [
  { color: "var(--sh-yellow)", from: "left",  top: -0.04, height: 0.42, rotate: -2.5, delay: 0,   variant: 0 },
  { color: "var(--sh-purple)", from: "right", top: 0.30,  height: 0.44, rotate: 1.8,  delay: 90,  variant: 1 },
  { color: "var(--sh-white)",  from: "left",  top: 0.62,  height: 0.44, rotate: -1.4, delay: 180, variant: 2 },
];

/**
 * Three-swipe brush wipe covering the viewport, alternating direction.
 *   <BrushWipe play="in" onDone={() => router.push(href)} />
 */
export function BrushWipe({
  play,
  strokes = DEFAULT_STROKES,
  duration = 760,
  onDone,
  zIndex = 9999,
}: Props) {
  const done = useRef(false);

  useEffect(() => {
    done.current = false;
    const last = strokes.reduce((m, s) => Math.max(m, s.delay), 0);
    const t = window.setTimeout(() => {
      if (!done.current) {
        done.current = true;
        onDone?.();
      }
    }, duration + last + 40);
    return () => window.clearTimeout(t);
  }, [play, duration, strokes, onDone]);

  return (
    <div className="sh-wipe" data-play={play} style={{ ["--sh-wipe-z" as string]: zIndex }}>
      {strokes.map((s, i) => (
        <span
          key={i}
          className="sh-wipe__stroke sh-mask"
          style={
            {
              top: `${s.top * 100}%`,
              "--sh-stroke-color": s.color,
              "--sh-stroke-h": `${s.height * 100}%`,
              "--sh-stroke-rot": `${s.rotate ?? 0}deg`,
              "--sh-stroke-dur": `${duration}ms`,
              "--sh-stroke-delay": `${s.delay}ms`,
              "--sh-stroke-from": s.from === "left" ? "-130%" : "130%",
              "--sh-stroke-to": s.from === "left" ? "130%" : "-130%",
              ...maskStyle(pick(BRUSH.paintSolid, s.variant ?? i)),
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
