"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  BRUSH_WIPE_DEFAULTS,
  BRUSH_WIPE_PRESETS,
  brushWipeTotal,
  createBrushWipe,
  type BrushWipe,
  type BrushWipeOptions,
} from "./brushWipeEngine";
import styles from "./BrushWipeTest.module.css";

const SITE_BG = "/images/backgrounds/dark-film-texture.webp";
const SITE_OVERLAY = "/images/backgrounds/canvas-overlay.webp";
const SITE_OVERLAY2 = "/images/backgrounds/canvas-overlay-2.webp?v=20261203b";
const STORAGE_KEY = "brush-wipe-test-settings-v6";

const GRADIENT_DIRECTIONS: { label: string; title: string; angle: number }[] = [
  { label: "↑ 0°", title: "Bottom to top", angle: 0 },
  { label: "↗ 45°", title: "Bottom-left to top-right", angle: 45 },
  { label: "→ 90°", title: "Left to right", angle: 90 },
  { label: "↘ 135°", title: "Top-left to bottom-right", angle: 135 },
  { label: "↓ 180°", title: "Top to bottom", angle: 180 },
  { label: "↙ 225°", title: "Top-right to bottom-left", angle: 225 },
  { label: "← 270°", title: "Right to left", angle: 270 },
  { label: "↖ 315°", title: "Bottom-right to top-left", angle: 315 },
];

type PlayMode = "full" | "cover" | "reveal";

type RangeControl = {
  key: keyof BrushWipeOptions;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
};
type SelectControl = {
  key: keyof BrushWipeOptions;
  label: string;
  options: [string, string][];
};
type ColorControl = { key: keyof BrushWipeOptions; label: string; color: true };
type Control = RangeControl | SelectControl | ColorControl;

const CONTROLS: { group: string; hint?: string; open?: boolean; items: Control[] }[] = [
  {
    group: "Background",
    open: true,
    items: [
      {
        key: "background",
        label: "What the stroke leaves behind",
        options: [
          ["paint", "Brush paint"],
          ["image", "Site background image"],
          ["grain", "Colour with grain"],
        ],
      },
      { key: "overlayOpacity", label: "Canvas texture strength", unit: "", min: 0, max: 1, step: 0.01 },
      {
        key: "overlayBlend",
        label: "Canvas texture blend",
        options: [
          ["overlay", "Overlay"],
          ["soft-light", "Soft light"],
          ["screen", "Screen (lighter)"],
          ["multiply", "Multiply (darker)"],
          ["normal", "Normal"],
        ],
      },
      { key: "overlayScale", label: "Canvas texture size (% of screen)", unit: "%", min: 5, max: 500, step: 1 },
      { key: "overlay2Opacity", label: "Second texture strength", unit: "", min: 0, max: 1, step: 0.01 },
      {
        key: "overlay2Blend",
        label: "Second texture blend",
        options: [
          ["normal", "Normal"],
          ["overlay", "Overlay"],
          ["soft-light", "Soft light"],
          ["screen", "Screen (lighter)"],
          ["multiply", "Multiply (darker)"],
        ],
      },
    ],
  },
  {
    group: "Timing",
    items: [
      { key: "duration", label: "Sweep time", unit: "s", min: 0.15, max: 2, step: 0.01 },
      { key: "stagger", label: "Delay between strokes", unit: "s", min: 0, max: 0.6, step: 0.01 },
      { key: "hold", label: "Hold when covered", unit: "s", min: 0, max: 1.5, step: 0.05 },
      {
        key: "easing",
        label: "Easing",
        options: [
          ["easeOut", "Fast then slow"],
          ["easeInOut", "Slow, fast, slow"],
          ["linear", "Steady"],
        ],
      },
    ],
  },
  {
    group: "Stroke path: waves",
    hint: "Makes each stroke sway from side to side, like a hand-painted line.",
    open: true,
    items: [
      { key: "pathWave", label: "How wavy", unit: "px", min: 0, max: 200, step: 1 },
      { key: "pathWaveLength", label: "Length of one wave", unit: "px", min: 100, max: 2400, step: 10 },
      { key: "pathWaveVary", label: "Each stroke different", unit: "", min: 0, max: 1, step: 0.01 },
    ],
  },
  {
    group: "Edge: side streaks",
    hint: "Fine bristle lines dragged along the long side of each stroke, like dry-brush streaks.",
    open: true,
    items: [
      { key: "sideStreaks", label: "How many", unit: "", min: 0, max: 4, step: 0.05 },
      { key: "sideStreakLength", label: "Longest streak", unit: "px", min: 20, max: 1200, step: 5 },
      { key: "sideStreakThick", label: "Thickest streak", unit: "px", min: 0.8, max: 20, step: 0.1 },
      { key: "sideStreakReach", label: "How far from the edge", unit: "px", min: 0, max: 200, step: 1 },
      { key: "sideStreakCut", label: "Cut into the paint (vs dragged out)", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "sideStreakAngle", label: "Angle", unit: "°", min: -45, max: 45, step: 1 },
      {
        key: "sideStreakDir",
        label: "Pointed end",
        options: [
          ["with", "Points the way the brush goes"],
          ["against", "Points back the way it came"],
        ],
      },
      { key: "sideRough", label: "Edge wobble", unit: "px", min: 0, max: 120, step: 1 },
      { key: "sideRoughStep", label: "Wobble width", unit: "px", min: 2, max: 40, step: 1 },
    ],
  },
  {
    group: "Stroke layout",
    items: [
      { key: "columns", label: "Strokes", unit: "", min: 1, max: 8, step: 1 },
      {
        key: "direction",
        label: "Direction",
        options: [
          ["down", "Down"],
          ["up", "Up"],
          ["right", "Left to right"],
          ["left", "Right to left"],
        ],
      },
      {
        key: "order",
        label: "Which stroke goes first",
        options: [
          ["center", "Middle, then outwards"],
          ["ltr", "First to last"],
          ["rtl", "Last to first"],
        ],
      },
      {
        key: "alternate",
        label: "Stroke direction",
        options: [
          ["same", "All the same way"],
          ["alternate", "Back and forth"],
        ],
      },
      { key: "skew", label: "Stroke slant", unit: "", min: -0.8, max: 0.8, step: 0.01 },
      { key: "tilt", label: "Edge tilt", unit: "", min: -0.3, max: 0.3, step: 0.01 },
      { key: "thickness", label: "Leading band thickness", unit: "%", min: 2, max: 90, step: 0.5 },
    ],
  },
  {
    group: "Edge: spikes",
    hint: "The jagged teeth along the edge of the stroke.",
    open: true,
    items: [
      { key: "spike", label: "Spike length", unit: "", min: 0, max: 0.95, step: 0.01 },
      { key: "frontSpike", label: "Front edge spikes", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "spikeWidth", label: "Spike width", unit: "px", min: 4, max: 80, step: 1 },
      { key: "spikeSharp", label: "Spike shape (blunt to needle)", unit: "", min: 0.2, max: 3, step: 0.05 },
      { key: "spikeVary", label: "Uneven heights", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "spikeFine", label: "Small in-between spikes", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "spikeClump", label: "Bristle clumps", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "clumpLength", label: "Clump width", unit: "px", min: 10, max: 400, step: 5 },
      { key: "spikeLean", label: "Spike lean", unit: "", min: 0, max: 0.8, step: 0.01 },
      { key: "seed", label: "Pattern (shuffle)", unit: "", min: 1, max: 50, step: 1 },
    ],
  },
  {
    group: "Edge: waviness",
    hint: "A slow in-and-out wobble of the whole edge.",
    items: [
      { key: "edgeWave", label: "Wave size", unit: "px", min: 0, max: 80, step: 1 },
      { key: "waveLength", label: "Wave length", unit: "px", min: 20, max: 500, step: 5 },
    ],
  },
  {
    group: "Edge: flecks",
    hint: "Smeared dashes and specks just past the edge.",
    open: true,
    items: [
      { key: "flecks", label: "How many", unit: "", min: 0, max: 3, step: 0.05 },
      { key: "fleckReach", label: "How far out", unit: "px", min: 0, max: 150, step: 1 },
      { key: "fleckLength", label: "Longest fleck", unit: "px", min: 2, max: 200, step: 1 },
      { key: "fleckThick", label: "Thickest fleck", unit: "px", min: 0.5, max: 14, step: 0.1 },
      { key: "fleckAngle", label: "Angle", unit: "°", min: -90, max: 90, step: 1 },
      {
        key: "fleckDir",
        label: "Smear direction",
        options: [
          ["edge", "Along the edge"],
          ["travel", "Along the stroke"],
        ],
      },
    ],
  },
  {
    group: "Edge: dry gaps",
    hint: "Slivers missing from the stroke near its edge.",
    items: [
      { key: "gaps", label: "How many", unit: "", min: 0, max: 8, step: 0.05 },
      { key: "gapDepth", label: "How deep into the edge", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "gapStay", label: "Left behind", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "gapStayAngle", label: "Left behind: angle", unit: "°", min: -90, max: 90, step: 1 },
      { key: "gapStayAngleVary", label: "Left behind: angle variety", unit: "°", min: 0, max: 90, step: 1 },
      { key: "gapReach", label: "How far back", unit: "px", min: 0, max: 1500, step: 5 },
      { key: "gapLength", label: "Longest gap", unit: "px", min: 2, max: 400, step: 1 },
      { key: "gapThick", label: "Thickest gap", unit: "px", min: 0.8, max: 30, step: 0.1 },
      {
        key: "gapFill",
        label: "What the gaps show",
        options: [
          ["cut", "The page showing through"],
          ["colour", "A colour"],
        ],
      },
      { key: "gapColor", label: "Gap colour", color: true },
      { key: "gapAngle", label: "Angle", unit: "°", min: -90, max: 90, step: 1 },
      { key: "gapAngleVary", label: "Angle variety", unit: "°", min: 0, max: 90, step: 1 },
    ],
  },
  {
    group: "Brush body: paint",
    hint: "The solid paint behind the edge (Brush paint background only).",
    open: true,
    items: [
      { key: "paintColor", label: "Paint colour", color: true },
      { key: "paintOpacity", label: "Paint opacity", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "paintColor2", label: "Second paint colour", color: true },
      { key: "paintMix", label: "Second colour amount", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "paintMixWidth", label: "Second colour band width", unit: "px", min: 10, max: 400, step: 5 },
      { key: "paintMixOpacity", label: "Second colour opacity", unit: "", min: 0, max: 1, step: 0.01 },
    ],
  },
  {
    group: "Brush body: bristle marks",
    hint: "Streaks left in the paint by the bristles.",
    open: true,
    items: [
      { key: "bristleAmount", label: "How many", unit: "", min: 0, max: 3, step: 0.05 },
      { key: "bristleStrength", label: "Overall strength", unit: "", min: 0, max: 3, step: 0.05 },
      { key: "bristleDarkColor", label: "Dark mark colour", color: true },
      { key: "bristleDarkOpacity", label: "Dark mark opacity", unit: "", min: 0, max: 3, step: 0.05 },
      { key: "bristleLightColor", label: "Light mark colour", color: true },
      { key: "bristleLightOpacity", label: "Light mark opacity", unit: "", min: 0, max: 3, step: 0.05 },
      { key: "bristleLight", label: "Light marks vs dark", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "bristleMinWidth", label: "Thinnest mark", unit: "px", min: 0.2, max: 20, step: 0.1 },
      { key: "bristleWidth", label: "Thickest mark", unit: "px", min: 0.5, max: 60, step: 0.1 },
      { key: "bristleLength", label: "Mark length", unit: "x", min: 0.1, max: 2, step: 0.05 },
      { key: "bristleTaper", label: "Pointed ends", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "bristleWander", label: "Drift off straight", unit: "px", min: 0, max: 80, step: 1 },
      { key: "bristleGaps", label: "Marks with gaps", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "bristleGapEvery", label: "Paint between gaps", unit: "px", min: 10, max: 800, step: 5 },
      { key: "bristleGapLength", label: "Longest gap", unit: "px", min: 2, max: 400, step: 1 },
    ],
  },
  {
    group: "Brush body: bare streaks",
    hint: "Where the brush ran dry and the page shows through.",
    open: true,
    items: [
      { key: "dryStreaks", label: "How many", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "dryWidth", label: "Widest bare streak", unit: "px", min: 0.5, max: 60, step: 0.1 },
      { key: "dryOpacity", label: "How bare", unit: "", min: 0, max: 1, step: 0.01 },
    ],
  },
  {
    group: "Brush body: grain",
    hint: "Speckled paper texture on the paint.",
    items: [
      { key: "texture", label: "Paper grain", unit: "", min: 0, max: 1, step: 0.01 },
      { key: "grainSize", label: "Grain size", unit: "x", min: 0.4, max: 3, step: 0.05 },
    ],
  },
  {
    group: "Streaks between strokes",
    hint: "Thin hairlines where one stroke is ahead of its neighbour.",
    items: [
      { key: "streaks", label: "How many", unit: "", min: 0, max: 20, step: 1 },
      { key: "streakSpread", label: "Spread", unit: "px", min: 0, max: 30, step: 0.5 },
      { key: "streakWidth", label: "Thickest streak", unit: "px", min: 0.5, max: 8, step: 0.1 },
    ],
  },
];

/** One plain-English line under every control. */
const HELP: Partial<Record<keyof BrushWipeOptions, string>> = {
  paintColor: "The colour of the paint the stroke leaves behind.",
  paintOpacity: "How see-through the whole stroke is. 1 is solid; lower lets the page show through everywhere.",
  paintColor2: "A second colour streaked into the paint for a two-tone look.",
  paintMix: "How much of the second colour is streaked in. 0 is off.",
  paintMixWidth: "How wide the bands of the second colour can be.",
  paintMixOpacity: "How solid the second colour is where it appears.",
  bristleDarkColor: "The colour of the darker streaks. Black by default; try a deep orange or purple.",
  bristleDarkOpacity: "How visible the darker streaks are. 0 hides them.",
  bristleLightColor: "The colour of the lighter streaks. White by default.",
  bristleLightOpacity: "How visible the lighter streaks are. 0 hides them.",
  bristleMinWidth: "The narrowest a streak can be.",
  bristleTaper: "1 makes each streak fade to a point at both ends. 0 makes even, ruler-straight lines.",
  bristleWander: "Lets streaks drift off parallel so they look hand-made. 0 keeps them dead straight.",
  bristleGaps: "How many bristle marks are broken up along their length, like a brush skipping. 0 is off. It only shows on marks you can see: raise Overall strength, or turn up How many under Brush body: dry streaks so bare streaks break into dashes.",
  bristleGapEvery: "How long each run of paint is before the next gap. Short gives a dashed, scratchy look.",
  bristleGapLength: "The longest a gap in a mark can be.",
  dryWidth: "The widest a bare streak can be.",
  dryOpacity: "1 cuts bare streaks right through to the page. Lower leaves a thin film of paint.",
  background: "What fills the screen behind the moving edge. Brush paint makes the whole stroke solid colour.",
  overlayOpacity: "How visible the woven canvas texture is over the page background. 0 hides it.",
  overlayBlend: "How the canvas texture mixes with the dark background. Screen makes it easiest to see.",
  overlay2Opacity: "How visible the second texture (the halftone shading) is, on top of the canvas weave. 0 hides it.",
  overlay2Blend: "How the second texture mixes with the layers under it.",
  overlayScale: "How big the canvas weave is. 100% means one copy spans the screen; lower repeats it smaller.",
  duration: "How long one stroke takes to cross the screen. Lower is snappier.",
  stagger: "The wait before the next stroke starts. 0 makes them all move together.",
  hold: "How long the screen stays fully covered before the new page wipes in.",
  easing: "How the speed changes during a stroke.",
  columns: "How many strokes the screen is split into.",
  direction: "Which way the strokes travel across the screen.",
  order: "Which stroke starts moving first.",
  alternate: "Whether all strokes go the same way or every other one goes the opposite way.",
  skew: "How far the strokes lean over. 0 is perfectly straight.",
  tilt: "Tilts the leading edge of each stroke so it isn't dead level.",
  thickness: "How deep the ragged leading band is. Bigger gives the spikes more room to be long.",
  spike: "How long the jagged teeth on the edge are. 0 gives a clean straight edge.",
  frontSpike: "How long the teeth on the front edge are compared with the back. 1 is the same, 0 is a smooth front.",
  spikeWidth: "How wide each tooth is. Small gives fine bristles, large gives chunky ones.",
  spikeSharp: "Low makes fat, blunt teeth. High makes thin needle points.",
  spikeVary: "0 makes every tooth the same height. 1 makes them very uneven.",
  spikeFine: "Adds a second layer of tiny teeth between the big ones.",
  spikeClump: "Bunches the teeth into long and short groups, like real bristles.",
  clumpLength: "How wide each bunch of long or short teeth is.",
  spikeLean: "Leans the teeth sideways. 0 keeps them pointing straight along the stroke.",
  seed: "Shuffles the random pattern of teeth, flecks and bristle marks. Try a few.",
  edgeWave: "How far the whole edge wobbles in and out. 0 is off.",
  waveLength: "How long each wobble is. Small is jittery, large is a slow roll.",
  flecks: "How many loose specks and dashes sit just past the edge. 0 is off.",
  fleckReach: "How far from the edge the specks can land.",
  fleckLength: "The longest a speck can be. Small gives dots, large gives dashes.",
  fleckThick: "The fattest a speck can be.",
  fleckDir: "Whether specks are stretched along the edge or along the direction of the stroke.",
  pathWave: "How far the strokes sway away from a straight line. 0 is straight.",
  pathWaveLength: "How long one sway is. Long = a slow curve, short = a wobble.",
  sideRough: "A small wobble along the long side edge so it isn't ruler-straight. 0 is smooth.",
  sideRoughStep: "How wide each step of that wobble is.",
  sideStreaks: "How many fine bristle streaks run along the long sides. 0 turns them off.",
  sideStreakLength: "How long the longest streak can be. Most are shorter.",
  sideStreakThick: "How thick the thickest streak can be.",
  sideStreakReach: "How far out from the edge streaks can sit.",
  sideStreakCut: "0 = all streaks are paint dragged out past the edge. 1 = all are lines cut into the paint. In between mixes both, like your reference.",
  sideStreakAngle: "Leans the streaks away from the edge direction.",
  sideStreakDir: "Which end of each streak is sharp: the end toward where the brush is heading, or the end behind it.",
  pathWaveVary: "0 = all strokes sway together. 1 = each one sways its own way, so strokes get fatter and thinner.",
  gaps: "How many slivers are missing from the paint near the edge. 0 is off.",
  gapDepth: "How far into the paint the missing slivers reach.",
  gapLength: "The longest a missing sliver can be.",
  gapStay: "How many of the gaps stay where the brush passed instead of moving with it. 0 keeps them all on the brush edge; 1 leaves them all behind.",
  gapStayAngle: "Tilts the left-behind gaps together, -90° to 90°.",
  gapStayAngleVary: "How much each left-behind gap's angle differs from the rest. 0 keeps them parallel; 90 points them every which way.",
  gapReach: "How far behind the edge the slivers are scattered into the paint. 0 keeps them at the edge.",
  gapThick: "The fattest a missing sliver can be.",
  gapFill: "Cut leaves a hole so the page behind shows through (black here). Colour fills the slivers with the colour below instead.",
  gapColor: "The colour of the slivers when \"What the gaps show\" is set to a colour.",
  gapAngleVary: "How much each sliver's angle differs from the rest. 0 keeps them all parallel.",
  gapAngle: "Turns the missing slivers. 0 keeps them lined up with the smear direction.",
  fleckAngle: "Turns the specks and dashes. 0 keeps them lined up with the smear direction.",
  bristleAmount: "How many bristle marks run through the paint. 0 gives flat colour.",
  bristleStrength: "How dark or light the bristle marks are against the paint.",
  bristleWidth: "The widest a bristle mark can be. Large gives soft bands, small gives fine lines.",
  bristleLength: "How long each bristle mark runs. 1 is about one screen.",
  bristleLight: "0 makes all marks darker than the paint, 1 makes them all lighter.",
  dryStreaks: "How many bristle marks are bare, letting the page show through the paint.",
  texture: "How strong the paper grain on the paint is. 0 is smooth.",
  grainSize: "How coarse the paper grain is.",
  streaks: "How many thin hairlines are drawn between two neighbouring strokes. 0 is off.",
  streakSpread: "How far those hairlines fan out from the edge.",
  streakWidth: "The thickest a hairline can be.",
};

function loadSaved(): BrushWipeOptions {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Record<string, unknown>;
      delete saved.connector; // the joining line was removed
      return { ...BRUSH_WIPE_DEFAULTS, ...(saved as Partial<BrushWipeOptions>) };
    }
  } catch {
    // ignore: storage can be unavailable
  }
  return { ...BRUSH_WIPE_DEFAULTS };
}

export default function BrushWipeTestClient() {
  const [o, setO] = useState<BrushWipeOptions>({ ...BRUSH_WIPE_DEFAULTS });
  const [mode, setMode] = useState<PlayMode>("full");
  const [loop, setLoop] = useState(false);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [grain, setGrain] = useState("");
  const [mounted, setMounted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pageARef = useRef<HTMLElement | null>(null);
  const pageBRef = useRef<HTMLElement | null>(null);
  const scrubRef = useRef<HTMLInputElement | null>(null);
  const engineRef = useRef<BrushWipe | null>(null);
  const oRef = useRef(o);
  const modeRef = useRef(mode);
  const loopRef = useRef(loop);
  const flipRef = useRef(false); // true once a full transition has left page two on screen
  const posRef = useRef(0); // 0 to 1 through the current mode's timeline
  const rafRef = useRef(0);
  const timerRef = useRef(0);

  const timelineLength = (opts: BrushWipeOptions, m: PlayMode) => {
    const total = brushWipeTotal(opts);
    return m === "full" ? total * 2 + opts.hold : total;
  };

  /** Show the page we start from (false) or the page we land on (true). */
  const showTarget = (target: boolean) => {
    const first = flipRef.current ? pageBRef.current : pageARef.current;
    const second = flipRef.current ? pageARef.current : pageBRef.current;
    if (first) first.hidden = target;
    if (second) second.hidden = !target;
  };

  const renderAt = useCallback((pos: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    const opts = oRef.current;
    const m = modeRef.current;
    const total = brushWipeTotal(opts);
    const T = pos * timelineLength(opts, m);
    posRef.current = pos;
    if (m === "cover") {
      showTarget(false);
      engine.draw(opts, T, "cover");
    } else if (m === "reveal") {
      showTarget(true);
      engine.draw(opts, T, "reveal");
    } else if (T < total) {
      showTarget(false);
      engine.draw(opts, T, "cover");
    } else if (T < total + opts.hold) {
      showTarget(true);
      engine.draw(opts, total, "cover");
    } else {
      showTarget(true);
      engine.draw(opts, T - total - opts.hold, "reveal");
    }
  }, []);

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    window.clearTimeout(timerRef.current);
  }, []);

  const play = useCallback(() => {
    stop();
    const start = performance.now();
    const tick = (now: number) => {
      const len = timelineLength(oRef.current, modeRef.current);
      const pos = Math.min(1, (now - start) / 1000 / len);
      renderAt(pos);
      if (scrubRef.current) scrubRef.current.value = String(pos);
      if (pos < 1) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      if (modeRef.current === "full") {
        // the transition finished on the other page, so the next one starts from it
        flipRef.current = !flipRef.current;
        renderAt(0);
        if (scrubRef.current) scrubRef.current.value = "0";
      }
      if (loopRef.current) timerRef.current = window.setTimeout(play, 500);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [renderAt, stop]);

  // The site wraps pages in a transformed element, which would trap a fixed
  // overlay, so the test page is rendered straight into <body>.
  useEffect(() => setMounted(true), []);

  // set up the engine once the overlay is in the page
  useEffect(() => {
    if (!mounted) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = createBrushWipe(canvas);
    engineRef.current = engine;
    setGrain(engine.grainURL());
    engine.setImage(SITE_BG, () => renderAt(posRef.current));
    const saved = loadSaved();
    oRef.current = saved;
    setO(saved);
    renderAt(0);
    const onResize = () => {
      engine.resize();
      renderAt(posRef.current);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      stop();
      engineRef.current = null;
    };
  }, [mounted, renderAt, stop]);

  // redraw and remember whenever a setting changes
  useEffect(() => {
    oRef.current = o;
    modeRef.current = mode;
    loopRef.current = loop;
    if (!engineRef.current) return; // nothing loaded yet, so nothing to save
    renderAt(posRef.current);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(o));
    } catch {
      // ignore: storage can be unavailable
    }
  }, [o, mode, loop, renderAt]);

  const set = <K extends keyof BrushWipeOptions>(key: K, value: BrushWipeOptions[K]) =>
    setO((prev) => {
      const next = { ...prev, [key]: value };
      // bristle-mark controls do nothing while "How many" is 0, so switch it on
      if (
        (key === "bristleGaps" || key === "bristleGapEvery" || key === "bristleGapLength" || key === "bristleWander") &&
        prev.bristleAmount <= 0
      ) {
        next.bristleAmount = 1;
      }
      return next;
    });

  /** Change how many strokes there are and play it straight away. */
  const applyColumns = (n: number) => {
    const next = { ...oRef.current, columns: n };
    oRef.current = next;
    setO(next);
    play();
  };

  /** Change which way the strokes travel and play it straight away. */
  const applyDirection = (d: BrushWipeOptions["direction"]) => {
    const next = { ...oRef.current, direction: d };
    oRef.current = next;
    setO(next);
    play();
  };

  const pickMode = (m: PlayMode) => {
    stop();
    modeRef.current = m;
    setMode(m);
    if (scrubRef.current) scrubRef.current.value = "0";
    renderAt(0);
  };

  const json = JSON.stringify(o, null, 1);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked: the text box can still be selected by hand
    }
  };

  const stageStyle = {
    "--bw-grain": grain ? `url(${grain})` : "none",
    "--bw-grain-size": `${768 * (o.grainSize || 1)}px`,
    "--bw-grain-opacity": String(o.texture),
    "--bw-site-bg": `url(${SITE_BG})`,
    "--bw-overlay": `url(${SITE_OVERLAY})`,
    "--bw-overlay-opacity": String(o.overlayOpacity),
    "--bw-overlay-blend": o.overlayBlend,
    "--bw-overlay-size": `${o.overlayScale}%`,
    "--bw-overlay2": `url(${SITE_OVERLAY2})`,
    "--bw-overlay2-opacity": String(o.overlay2Opacity),
    "--bw-overlay2-blend": o.overlay2Blend,
  } as React.CSSProperties;

  if (!mounted) return null;

  return createPortal(
    <div className={styles.root}>
      <div className={styles.stage} data-bg={o.background} style={stageStyle}>
        <section className={`${styles.page} ${styles.pageA}`} ref={pageARef}>
          <div className={styles.overlay} aria-hidden="true" />
          <div className={styles.overlay2} aria-hidden="true" />
          <div className={styles.eyebrow}>Example page one</div>
          <h2 className={styles.headline}>
            7th <span>Heaven</span>
          </h2>
          <div className={styles.eyebrow}>Live this Friday</div>
          <p className={styles.body}>
            Loud guitars, big choruses and a room full of people singing every word back. Doors open at seven and the
            band is on at eight, so get there early, grab a spot near the front and stay for the encore.
          </p>
        </section>
        <section className={`${styles.page} ${styles.pageB}`} ref={pageBRef} hidden>
          <div className={styles.overlay} aria-hidden="true" />
          <div className={styles.overlay2} aria-hidden="true" />
          <div className={styles.eyebrow}>Example page two</div>
          <h2 className={styles.headline}>Shows</h2>
          <p className={styles.body}>
            Three nights, three rooms. Pick the one closest to you, bring a friend and we will see you down the front.
          </p>
          <ul className={styles.list}>
            <li>
              <b>Fri</b>Example venue, 8pm
            </li>
            <li>
              <b>Sat</b>Example venue, 9pm
            </li>
            <li>
              <b>Sun</b>Example venue, 6pm
            </li>
          </ul>
        </section>
        <canvas className={styles.canvas} ref={canvasRef} style={{ opacity: o.paintOpacity }} />
      </div>

      <button
        type="button"
        className={`${styles.btn} ${styles.ghost} ${styles.toggle}`}
        aria-expanded={open}
        aria-controls="brush-wipe-panel"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Close" : "Settings"}
      </button>

      <aside className={styles.panel} id="brush-wipe-panel" hidden={!open}>
        <div className={styles.group}>
          <h3>How to use this</h3>
          <p className={styles.note}>
            Press Play to watch the wipe, or drag the long slider at the bottom to step through it
            slowly. Change anything here and the picture updates straight away. Your settings are
            remembered in this browser. When you like it, press Copy settings at the bottom of this
            panel and send them over.
          </p>
        </div>

        <div className={styles.group}>
          <h3>Colours</h3>
          <div className={styles.colorModeBar}>
            <div className={styles.seg} role="group" aria-label="Fill type">
              <button
                type="button"
                aria-pressed={o.paintFillMode !== "gradient"}
                onClick={() => set("paintFillMode", "solid")}
              >
                Solid
              </button>
              <button
                type="button"
                aria-pressed={o.paintFillMode === "gradient"}
                onClick={() => set("paintFillMode", "gradient")}
              >
                Gradient
              </button>
            </div>
            {o.paintFillMode === "gradient" && (
              <button
                type="button"
                className={`${styles.btn} ${styles.ghost}`}
                onClick={() =>
                  setO((prev) => ({
                    ...prev,
                    paintColor: prev.paintGradColor,
                    tipColor: prev.paintGradColor,
                    paintGradColor: prev.paintColor,
                  }))
                }
              >
                Swap
              </button>
            )}
          </div>

          <div
            className={styles.colorPreview}
            aria-hidden="true"
            style={
              {
                "--bw-preview-fill":
                  o.paintFillMode === "gradient"
                    ? `linear-gradient(${o.paintGradAngle ?? 135}deg, ${o.paintColor}, ${o.paintGradColor})`
                    : o.paintColor,
              } as React.CSSProperties
            }
          />

          <div className={styles.colors}>
            {o.paintFillMode === "gradient" ? (
              <>
                <label>
                  Start
                  <input
                    type="color"
                    value={o.paintColor}
                    onChange={(e) => {
                      const val = e.target.value;
                      setO((prev) => ({ ...prev, paintColor: val, tipColor: val }));
                    }}
                  />
                </label>
                <label>
                  End
                  <input
                    type="color"
                    value={o.paintGradColor}
                    onChange={(e) => set("paintGradColor", e.target.value)}
                  />
                </label>
              </>
            ) : (
              <>
                <label>
                  Edge
                  <input type="color" value={o.tipColor} onChange={(e) => set("tipColor", e.target.value)} />
                </label>
                <label>
                  Paint
                  <input
                    type="color"
                    value={o.paintColor}
                    onChange={(e) => set("paintColor", e.target.value)}
                  />
                </label>
              </>
            )}
            <label>
              Trail
              <input
                type="color"
                value={o.trailColor}
                onChange={(e) => set("trailColor", e.target.value)}
              />
            </label>
          </div>

          {o.paintFillMode === "gradient" && (
            <>
              <div className={styles.row}>
                <label htmlFor="bw-paintGradAngle">Gradient direction</label>
                <output htmlFor="bw-paintGradAngle">{Math.round(o.paintGradAngle ?? 135)}°</output>
                <input
                  id="bw-paintGradAngle"
                  type="range"
                  min={0}
                  max={360}
                  step={1}
                  value={o.paintGradAngle ?? 135}
                  onChange={(e) => set("paintGradAngle", Number(e.target.value))}
                />
              </div>
              <div className={styles.dirGrid} role="group" aria-label="Quick gradient directions">
                {GRADIENT_DIRECTIONS.map((dir) => (
                  <button
                    key={dir.angle}
                    type="button"
                    title={dir.title}
                    className={styles.dirBtn}
                    aria-pressed={Math.round(o.paintGradAngle ?? 135) % 360 === dir.angle}
                    onClick={() => set("paintGradAngle", dir.angle)}
                  >
                    {dir.label}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className={styles.presets}>
            {Object.entries(BRUSH_WIPE_PRESETS).map(([name, preset]) => (
              <button
                key={name}
                type="button"
                className={`${styles.btn} ${styles.ghost}`}
                onClick={() =>
                  setO((prev) => ({
                    ...prev,
                    ...preset,
                    paintColor: preset.paintColor ?? preset.tipColor,
                    paintFillMode: preset.paintFillMode ?? "solid",
                  }))
                }
              >
                {name}
              </button>
            ))}
          </div>
          <p className={styles.note}>
            {o.paintFillMode === "gradient"
              ? "Gradient fills the brush and paint across the screen at any angle (0°–360°). Pick any quick direction or drag the angle slider."
              : 'Edge is the leading band and its flecks. Paint is what it leaves behind. Trail only shows when the background is "Colour with grain".'}
          </p>
        </div>

        {CONTROLS.map((group) => (
          <details className={styles.group} key={group.group} open={group.open}>
            <summary>{group.group}</summary>
            {group.hint && <p className={styles.note}>{group.hint}</p>}
            {group.items.map((item) => {
              const id = `bw-${item.key}`;
              if ("options" in item) {
                return (
                  <div className={styles.row} key={item.key}>
                    <label htmlFor={id}>{item.label}</label>
                    <select
                      id={id}
                      value={String(o[item.key])}
                      onChange={(e) => set(item.key, e.target.value as never)}
                    >
                      {item.options.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    {HELP[item.key] && <p className={styles.help}>{HELP[item.key]}</p>}
                  </div>
                );
              }
              if ("color" in item) {
                return (
                  <div className={styles.row} key={item.key}>
                    <label htmlFor={id}>{item.label}</label>
                    <output htmlFor={id}>{String(o[item.key])}</output>
                    <input
                      id={id}
                      type="color"
                      value={String(o[item.key])}
                      onChange={(e) => set(item.key, e.target.value as never)}
                    />
                    {HELP[item.key] && <p className={styles.help}>{HELP[item.key]}</p>}
                  </div>
                );
              }
              const value = o[item.key] as number;
              return (
                <div className={styles.row} key={item.key}>
                  <label htmlFor={id}>{item.label}</label>
                  <output htmlFor={id}>
                    {item.step < 1 ? value.toFixed(2) : value}
                    {item.unit}
                  </output>
                  <input
                    id={id}
                    type="range"
                    min={item.min}
                    max={item.max}
                    step={item.step}
                    value={value}
                    onChange={(e) => set(item.key, Number(e.target.value) as never)}
                  />
                  {HELP[item.key] && <p className={styles.help}>{HELP[item.key]}</p>}
                </div>
              );
            })}
          </details>
        ))}

        <div className={styles.group}>
          <h3>Settings</h3>
          <textarea readOnly aria-label="Current settings" value={json} />
          <div className={styles.presets}>
            <button type="button" className={`${styles.btn} ${styles.ghost}`} onClick={copy}>
              {copied ? "Copied" : "Copy settings"}
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.ghost}`}
              onClick={() => setO({ ...BRUSH_WIPE_DEFAULTS })}
            >
              Reset
            </button>
          </div>
          <p className={styles.note}>
            This is every setting as text. Copy it and send it over and it&rsquo;ll be used for the real
            page transition. Reset goes back to the saved starting look.
          </p>
        </div>
      </aside>

      <div className={styles.bar}>
        <div className={styles.seg} role="group" aria-label="What to play">
          {(
            [
              ["full", "Full transition"],
              ["cover", "Wipe out"],
              ["reveal", "Wipe in"],
            ] as [PlayMode, string][]
          ).map(([m, label]) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => pickMode(m)}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" className={styles.btn} onClick={play}>
          Play
        </button>
        <div className={styles.seg} role="group" aria-label="Direction">
          {(
            [
              ["right", "Left to right"],
              ["left", "Right to left"],
              ["down", "Down"],
              ["up", "Up"],
            ] as [BrushWipeOptions["direction"], string][]
          ).map(([d, label]) => (
            <button key={d} type="button" aria-pressed={o.direction === d} onClick={() => applyDirection(d)}>
              {label}
            </button>
          ))}
        </div>
        <div className={styles.seg} role="group" aria-label="Number of strokes">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              type="button"
              title={`${n} ${n === 1 ? "stroke" : "strokes"}`}
              aria-label={`${n} ${n === 1 ? "stroke" : "strokes"}`}
              aria-pressed={Math.round(o.columns) === n}
              onClick={() => applyColumns(n)}
            >
              {n}
            </button>
          ))}
        </div>
        <span className={styles.check}>strokes</span>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={loop}
            onChange={(e) => {
              loopRef.current = e.target.checked;
              setLoop(e.target.checked);
              if (!e.target.checked) window.clearTimeout(timerRef.current);
            }}
          />{" "}
          Loop
        </label>
        <input
          ref={scrubRef}
          className={styles.scrub}
          type="range"
          min={0}
          max={1}
          step={0.001}
          defaultValue={0}
          aria-label="Scrub through the wipe"
          onInput={(e) => {
            stop();
            renderAt(Number((e.target as HTMLInputElement).value));
          }}
        />
      </div>
    </div>,
    document.body,
  );
}
