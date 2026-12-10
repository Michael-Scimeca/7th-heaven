/* eslint-disable react-doctor/exhaustive-deps, react-doctor/effect-needs-cleanup, react-doctor/effect-observer-needs-disconnect, react-doctor/effect-raf-loop-needs-cancel, react-doctor/html-label-has-single-control, react-doctor/no-unguarded-browser-global-in-render-or-hook-init */
"use client";

/**
 * Home page members section: the band in one row. Clicking a member melts the others away on a WebGL canvas,
 * scales that member up on the left and opens their fact sheet on the right.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { FALLBACK_MEMBERS } from "@/data/bandMembers";
import type { BandMemberFactSheet } from "@/components/MemberFactSheetDrawer";
import { BlurredGradientCanvasText } from "@/components/BlurredGradientCanvasText";
import BandHeroHeadlineSwitcher from "@/components/BandHeroHeadlineSwitcher";
import "./band-members-hero.css";

const MemberFactSheetDrawer = dynamic(
  () => import("@/components/MemberFactSheetDrawer"),
  { ssr: false },
);

const MEMBERS = [
  { name: "Frankie Harchut", image: "/images/members/desktop-frank.webp" },
  { name: "Nick Cox", image: "/images/members/desktop-nick.webp" },
  { name: "Adam Heisler", image: "/images/members/desktop-adam.webp" },
  { name: "Richard Hofherr", image: "/images/members/desktop-richy.webp" },
  { name: "Mark Kennetz", image: "/images/members/desktop-mark.webp" },
];

/**
 * Draws punk-zine Sharpie & chalk face doodles directly onto each 1200x1001
 * member canvas so every doodle stays pixel-locked through zoom/pan/resize,
 * with a 3-frame (~6fps) hand-drawn stop-motion boil matching MemberDoodle.
 */
function drawMemberFaceDoodles(ctx: CanvasRenderingContext2D, idx: number, step = 0) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Authentic 3-frame hand-drawn stop-motion boil offsets (matches CSS doodleJitter)
  const boilX = [0, 3, -2.5][step % 3];
  const boilY = [0, -2.5, 2][step % 3];
  const boilRot = [0, 0.022, -0.02][step % 3];
  const boilScale = [1, 1.02, 0.985][step % 3];
  const pivotX = idx === 2 ? 580 : 600;
  const pivotY = idx === 3 ? 160 : idx === 0 ? 350 : 410;
  ctx.translate(pivotX + boilX, pivotY + boilY);
  ctx.rotate(boilRot);
  ctx.scale(boilScale, boilScale);
  ctx.translate(-pivotX, -pivotY);

  if (idx === 0) {
    // Frankie: Triple soundwaves blasting out both ears (pulsing outer wave per step)
    const earL = 422;
    const earR = 762;
    const eyeY = 315;
    const pulse = [0, 8, 16][step % 3];
    ctx.strokeStyle = "#FFE11A";
    ctx.lineWidth = 10;
    ctx.beginPath();
    // Left ear soundwaves
    ctx.moveTo(earL - 12 - pulse * 0.3, eyeY + 18);
    ctx.quadraticCurveTo(earL - 44 - pulse * 0.4, eyeY + 38, earL - 12 - pulse * 0.3, eyeY + 58);
    ctx.moveTo(earL - 44 - pulse * 0.6, eyeY - 4);
    ctx.quadraticCurveTo(earL - 88 - pulse * 0.7, eyeY + 38, earL - 44 - pulse * 0.6, eyeY + 80);
    ctx.moveTo(earL - 78 - pulse, eyeY - 26);
    ctx.quadraticCurveTo(earL - 134 - pulse * 1.1, eyeY + 38, earL - 78 - pulse, eyeY + 102);
    // Right ear soundwaves
    ctx.moveTo(earR + 12 + pulse * 0.3, eyeY + 18);
    ctx.quadraticCurveTo(earR + 44 + pulse * 0.4, eyeY + 38, earR + 12 + pulse * 0.3, eyeY + 58);
    ctx.moveTo(earR + 44 + pulse * 0.6, eyeY - 4);
    ctx.quadraticCurveTo(earR + 88 + pulse * 0.7, eyeY + 38, earR + 44 + pulse * 0.6, eyeY + 80);
    ctx.moveTo(earR + 78 + pulse, eyeY - 26);
    ctx.quadraticCurveTo(earR + 134 + pulse * 1.1, eyeY + 38, earR + 78 + pulse, eyeY + 102);
    ctx.stroke();
  } else if (idx === 1) {
    // Nick Cox: Blacked-out missing front tooth
    ctx.fillStyle = "#0B0912";
    ctx.beginPath();
    ctx.moveTo(594, 473);
    ctx.lineTo(621, 472);
    ctx.lineTo(619, 496);
    ctx.lineTo(595, 497);
    ctx.closePath();
    ctx.fill();
  } else if (idx === 2) {
    // Adam: S03 Chunky 80s Wayfarers (#FFE11A frames + dark lenses + white shine slashes)
    const cx = 580;
    const eyeY = 414;
    ctx.fillStyle = "rgba(11, 9, 18, 0.92)";
    ctx.strokeStyle = "#FFE11A";
    ctx.lineWidth = 11;
    // Left lens
    ctx.beginPath();
    ctx.moveTo(cx - 162, eyeY - 38);
    ctx.lineTo(cx - 16, eyeY - 38);
    ctx.lineTo(cx - 28, eyeY + 40);
    ctx.lineTo(cx - 138, eyeY + 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right lens
    ctx.beginPath();
    ctx.moveTo(cx + 16, eyeY - 38);
    ctx.lineTo(cx + 162, eyeY - 38);
    ctx.lineTo(cx + 138, eyeY + 40);
    ctx.lineTo(cx + 28, eyeY + 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Bridge
    ctx.beginPath();
    ctx.moveTo(cx - 18, eyeY - 22);
    ctx.lineTo(cx + 18, eyeY - 22);
    ctx.stroke();
    // Diagonal white lens shine slashes
    ctx.strokeStyle = "#F6F3FC";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 126, eyeY + 24);
    ctx.lineTo(cx - 92, eyeY - 20);
    ctx.moveTo(cx + 50, eyeY + 24);
    ctx.lineTo(cx + 84, eyeY - 20);
    ctx.stroke();
  } else if (idx === 3) {
    // Richard: Hand-drawn devil horns sprouting from his upper temples
    ctx.strokeStyle = "#FFE11A";
    ctx.lineWidth = 10;
    ctx.beginPath();
    // Left devil horn
    ctx.moveTo(468, 196);
    ctx.quadraticCurveTo(424, 126, 466, 82);
    ctx.quadraticCurveTo(482, 130, 514, 162);
    // Right devil horn
    ctx.moveTo(732, 196);
    ctx.quadraticCurveTo(776, 126, 734, 82);
    ctx.quadraticCurveTo(718, 130, 686, 162);
    ctx.stroke();
  } else if (idx === 4) {
    // Mark: HA04 — Filled #FFE11A gold grunge broken heart split open + chalk burst lines over his heart (left chest)
    ctx.save();
    ctx.translate(735, 805);
    ctx.rotate(0.12);
    ctx.scale(0.95, 0.95);

    // Left split half
    ctx.save();
    ctx.translate(-9, -2.5);
    ctx.rotate(-0.16);
    ctx.beginPath();
    ctx.moveTo(-2, -20);
    ctx.bezierCurveTo(-18, -54, -62, -42, -58, -6);
    ctx.bezierCurveTo(-54, 24, -22, 44, -2, 62);
    ctx.lineTo(-9, 34);
    ctx.lineTo(8, 15);
    ctx.lineTo(-10, -3);
    ctx.closePath();
    ctx.fillStyle = "#FFE11A";
    ctx.fill();
    ctx.strokeStyle = "#FFE11A";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();

    // Right split half
    ctx.save();
    ctx.translate(9, 2.5);
    ctx.rotate(0.16);
    ctx.beginPath();
    ctx.moveTo(2, -18);
    ctx.bezierCurveTo(16, -52, 64, -46, 56, -8);
    ctx.bezierCurveTo(52, 24, 20, 42, 2, 60);
    ctx.lineTo(-7, 34);
    ctx.lineTo(9, 14);
    ctx.lineTo(-8, -4);
    ctx.closePath();
    ctx.fillStyle = "#FFE11A";
    ctx.fill();
    ctx.strokeStyle = "#FFE11A";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();

    // Radiating chalk-white burst lines
    ctx.strokeStyle = "rgba(246, 243, 252, 0.85)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-14, -78);
    ctx.lineTo(-4, -108);
    ctx.moveTo(38, -64);
    ctx.lineTo(68, -86);
    ctx.moveTo(-60, -62);
    ctx.lineTo(-86, -84);
    ctx.moveTo(64, 20);
    ctx.lineTo(96, 28);
    ctx.stroke();

    // Gold splatter flecks
    ctx.fillStyle = "#FFE11A";
    for (const [fx, fy, fr] of [
      [-70, -18, 4],
      [-80, -8, 2.2],
      [72, -20, 3.6],
      [80, -6, 2.2],
      [-26, 68, 2.8],
      [32, 66, 3],
    ]) {
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}
/* How far along each member's width the next one starts, so shoulders overlap */
const FACT_SHEETS = FALLBACK_MEMBERS as BandMemberFactSheet[];
const STEP = 0.58;
const PHOTO_ASPECT = 1200 / 1001;
/* Middle members are drawn last so they sit in front */
const DRAW_ORDER = [0, 4, 1, 3, 2];
/* Size from the feet up, so the center member stands tallest and the row steps down to the edges */
const MEMBER_SCALE = [1, 1.1, 1.22, 1.1, 1];
/* The layered image is this much taller than a full-size member, to leave room for the taller ones */
const UNDER_SHEET = 0.12; // the most of an open member photo that may sit behind the fact sheet
const HEADROOM = 1.3;
/* Opening and closing are the same move played forward and backward. Matches .lrt and .lrt-sheet in the CSS. */
const MOVE_SECONDS = 0.42;
/* Phones run the whole sequence about twice as fast. Match MeltAvatar and the phone rules in the CSS. */
const AVATAR_OUT_SECONDS = 0.25;
const PHONE_SHEET_SECONDS = 0.4;
const PHONE_SPEED = 2;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* Open member photo: size in %, move in % of the screen. Each screen type has its own set. */
const DEFAULTS = {
  vanish: 0.28,
  wipeAngle: 135, // base offset; each of the 5 band members adds their own unique angle & brush pattern
  wipeBrush: 1, // headline-brush-stroke.png
  wipeCols: 1,
  wipeWave: 0.065,
  wipeBristle: 0.24,
  wipeSoft: 0.005,
  wipeStagger: 0.04,
  sizeDesktop: 100,
  xDesktop: 0,
  yDesktop: 0,
  sizeTablet: 181,
  xTablet: -9,
  yTablet: 0,
  sizePhone: 100,
  xPhone: 0,
  yPhone: 0,
  bgText: "Members",
  bgFont: "godthem" as "godthem" | "magnificient" | "barlow" | "black-range" | "switzer",
  bgColor: "#5B2EE6",
  bgOpacity: 0.22,
  bgBlurPx: 0,
  bgWidthPct: 124,
  bgStretchY: 1.08,
  bgOffsetXPct: 0,
  bgOffsetYPct: -9,
  inactiveOpacity: 0.4,
  inactiveBrightness: 0.27,
};

const BG_FONT_MAP: Record<
  "godthem" | "magnificient" | "barlow" | "black-range" | "switzer",
  { varName: string; fallback: string; label: string }
> = {
  godthem: { varName: "--font-godthem", fallback: '"Godthem", sans-serif', label: "GC Godthem" },
  magnificient: { varName: "--font-magnificient", fallback: '"Magnificient", serif', label: "Magnificient" },
  barlow: { varName: "--font-barlow-condensed", fallback: '"Barlow Condensed", sans-serif', label: "Barlow Cond." },
  "black-range": { varName: "--font-black-range", fallback: '"Black Range", cursive', label: "Black Range" },
  switzer: { varName: "--font-switzer", fallback: '"Switzer", sans-serif', label: "Switzer" },
};

const BG_TEXT_SWATCHES = ["#5B2EE6", "#9B7DFF", "#FFE11A", "#F6F3FC", "#16121F"] as const;
type Layout = "Desktop" | "Tablet" | "Phone";
const layoutFor = (w: number): Layout => (w < 640 ? "Phone" : w <= 1180 ? "Tablet" : "Desktop");
type Params = typeof DEFAULTS;
type NumKey = keyof Params;

const SLIDERS: { key: NumKey; label: string; min: number; max: number; step: number }[] = [
  { key: "wipeAngle", label: "Brush angle (°)", min: 0, max: 360, step: 5 },
  { key: "vanish", label: "Brush wipe time (sec)", min: 0.1, max: 2, step: 0.02 },
  { key: "wipeCols", label: "Brush strokes (1–6)", min: 1, max: 6, step: 1 },
  { key: "wipeWave", label: "Stroke wave sway", min: 0, max: 0.12, step: 0.005 },
  { key: "wipeBristle", label: "Brush bristle depth", min: 0, max: 0.3, step: 0.01 },
  { key: "wipeSoft", label: "Edge softness", min: 0.005, max: 0.12, step: 0.005 },
  { key: "wipeStagger", label: "Stroke stagger", min: 0, max: 0.45, step: 0.02 },
];
const WIPE_DIRS = [
  { val: 0, label: "↑ 0°" },
  { val: 45, label: "↗ 45°" },
  { val: 90, label: "→ 90°" },
  { val: 135, label: "↘ 135°" },
  { val: 180, label: "↓ 180°" },
  { val: 225, label: "↙ 225°" },
  { val: 270, label: "← 270°" },
  { val: 315, label: "↖ 315°" },
];
const BRUSH_MASK_URLS: Record<number, string> = {
  1: "/images/tour/headline-brush-stroke.png",
  2: "/images/tour/headline-brush-stroke-2.png",
  3: "/images/tour/headline-brush-stroke-3.png",
  4: "/images/tour/headline-brush-stroke-4.png",
  5: "/images/tour/headline-brush-stroke-5.png",
  6: "/images/tour/headline-brush-stroke-6.png",
};
const WIPE_PRESETS: { label: string; patch: Partial<Params> }[] = [
  { label: "Rising Wave ↑", patch: { wipeAngle: 0, wipeCols: 4, wipeWave: 0.06, wipeBristle: 0.16, wipeSoft: 0.02, wipeStagger: 0.22, vanish: 0.7 } },
  { label: "Diagonal Slash ↘", patch: { wipeAngle: 135, wipeCols: 2, wipeWave: 0.02, wipeBristle: 0.22, wipeSoft: 0.015, wipeStagger: 0.14, vanish: 0.55 } },
  { label: "Horizontal →", patch: { wipeAngle: 90, wipeCols: 3, wipeWave: 0.04, wipeBristle: 0.18, wipeSoft: 0.02, wipeStagger: 0.18, vanish: 0.6 } },
  { label: "Vertical Drop ↓", patch: { wipeAngle: 180, wipeCols: 5, wipeWave: 0.015, wipeBristle: 0.2, wipeSoft: 0.015, wipeStagger: 0.28, vanish: 0.65 } },
  { label: "Dry Shredder", patch: { wipeAngle: 315, wipeCols: 3, wipeWave: 0.08, wipeBristle: 0.28, wipeSoft: 0.01, wipeStagger: 0.2, vanish: 0.75 } },
  { label: "Fast Whip ←", patch: { wipeAngle: 270, wipeCols: 1, wipeWave: 0.01, wipeBristle: 0.16, wipeSoft: 0.02, wipeStagger: 0, vanish: 0.35 } },
];
const STORE = "lrt-controls-v10";

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.0; a *= 0.5; }
    return v;
  }
`;

const QUAD = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const COMP = /* glsl */ `
  uniform sampler2D uPhoto;
  uniform sampler2D uBgPhoto;
  uniform vec4 uRect;
  uniform vec4 uRowRect;
  uniform float uPhotoFade;
  uniform float uSplit;
  varying vec2 vUv;
  void main() {
    vec4 bg = vec4(0.0);
    if (uSplit > 0.5) {
      vec2 buv = (vUv - uRowRect.xy) / uRowRect.zw;
      if (buv.x > 0.0 && buv.x < 1.0 && buv.y > 0.0 && buv.y < 1.0) {
        bg = texture2D(uBgPhoto, buv) * uPhotoFade;
      }
    }
    vec4 fg = vec4(0.0);
    vec2 tuv = (vUv - uRect.xy) / uRect.zw;
    if (tuv.x > 0.0 && tuv.x < 1.0 && tuv.y > 0.0 && tuv.y < 1.0) {
      fg = texture2D(uPhoto, tuv) * uPhotoFade;
    }
    gl_FragColor = fg + bg * (1.0 - fg.a);
  }
`;

/* Layers the five cutouts into one image, with each member's own opacity */
const COMPOSE = /* glsl */ `
  uniform sampler2D uPeople[5];
  uniform sampler2D uBrushMask;
  uniform float uFades[5];
  uniform float uSats[5];
  uniform float uStart[5];
  uniform float uWidth;
  uniform float uScales[5];
  uniform float uHeadroom;
  uniform int uOrder[5];
  uniform float uTime;
  uniform float uWipeAngle;
  uniform float uWipeCols;
  uniform float uWipeWave;
  uniform float uWipeBristle;
  uniform float uWipeSoft;
  uniform float uWipeStagger;
  uniform float uInactiveOpacity;
  uniform float uInactiveBrightness;
  uniform int uPassMode;
  uniform int uFocusIdx;
  varying vec2 vUv;
  ${NOISE}
  vec4 applySat(vec4 tex, float sat) {
    if (sat >= 0.999) return tex;
    float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 bw = vec3(luma);
    return vec4(mix(bw, tex.rgb, sat), tex.a);
  }
  vec4 sampleBottomBlur(sampler2D map, vec2 uv) {
    float botFade = smoothstep(0.01, 0.24, uv.y);
    float blurAmt = 1.0 - smoothstep(0.0, 0.26, uv.y);
    blurAmt *= blurAmt;
    if (blurAmt < 0.001) {
      return texture2D(map, uv) * botFade;
    }
    vec2 rad = vec2(0.018, 0.024) * blurAmt;
    vec4 sum = texture2D(map, uv) * 0.22;
    sum += texture2D(map, clamp(uv + vec2(-rad.x, 0.0), 0.001, 0.999)) * 0.13;
    sum += texture2D(map, clamp(uv + vec2( rad.x, 0.0), 0.001, 0.999)) * 0.13;
    sum += texture2D(map, clamp(uv + vec2(0.0, -rad.y), 0.001, 0.999)) * 0.13;
    sum += texture2D(map, clamp(uv + vec2(0.0,  rad.y), 0.001, 0.999)) * 0.13;
    sum += texture2D(map, clamp(uv + vec2(-rad.x, -rad.y) * 0.7, 0.001, 0.999)) * 0.065;
    sum += texture2D(map, clamp(uv + vec2( rad.x, -rad.y) * 0.7, 0.001, 0.999)) * 0.065;
    sum += texture2D(map, clamp(uv + vec2(-rad.x,  rad.y) * 0.7, 0.001, 0.999)) * 0.065;
    sum += texture2D(map, clamp(uv + vec2( rad.x,  rad.y) * 0.7, 0.001, 0.999)) * 0.065;
    return sum * botFade;
  }
  vec4 person(sampler2D map, float start, float fade, float size, float sat, float memberAngleOffset, float memberBrushSlice) {
    vec2 q = vec2((vUv.x - start - uWidth * 0.5) / (uWidth * size) + 0.5, vUv.y * uHeadroom / size);
    if (q.x < 0.0 || q.x > 1.0 || q.y > 1.0) return vec4(0.0);
    vec4 raw = sampleBottomBlur(map, q);
    vec4 fullTex = applySat(raw, sat);
    if (fade >= 0.999) return fullTex;
    float grayLuma = dot(raw.rgb, vec3(0.299, 0.587, 0.114));
    vec4 grayTex = vec4(vec3(grayLuma) * uInactiveBrightness * uInactiveOpacity, raw.a * uInactiveOpacity);
    if (fade <= 0.001) return grayTex;

    // Brush-mask wipe transitions non-selected members into their dimmed grayscale version in place
    float seed = start * 37.0 + memberBrushSlice * 19.0;
    float rad = (uWipeAngle + memberAngleOffset) * 0.0174532925;
    vec2 centered = q - 0.5;
    float sA = sin(rad);
    float cA = cos(rad);
    float t = clamp(centered.y * cA + centered.x * sA + 0.5, 0.0, 1.0);
    float p = clamp(centered.x * cA - centered.y * sA + 0.5, 0.0, 1.0);

    float sway = (sin(t * 7.2 + seed) * 0.75 + sin(t * 14.0 + seed * 1.7) * 0.25) * uWipeWave;
    float wp = clamp(p + sway, 0.0, 0.999);
    float cols = max(1.0, uWipeCols);
    float colIdx = floor(wp * cols);
    float colU = fract(wp * cols + memberBrushSlice * 0.37);
    float colDelay = (colIdx / cols) * uWipeStagger + hash(vec2(colIdx, seed)) * (uWipeStagger * 0.45);
    float localFade = clamp((fade - colDelay) / max(0.2, 1.0 - colDelay), 0.0, 1.0);

    // Sample a unique band of the real PNG brush bristle texture per member
    float pngEdge = texture2D(uBrushMask, vec2(colU, clamp(0.12 + memberBrushSlice * 0.17, 0.06, 0.94))).a;
    float bristle = (pngEdge * 0.65 + fbm(vec2(wp * 24.0 + seed, t * 7.0)) * 0.35) * uWipeBristle;
    float front = mix(-uWipeBristle - 0.05, 1.05 + uWipeBristle, 1.0 - localFade) + bristle;
    float maskAlpha = smoothstep(front - uWipeSoft, front + uWipeSoft, t);

    return mix(grayTex, fullTex, maskAlpha);
  }
  void main() {
    vec4 c = vec4(0.0);
    for (int n = 0; n < 5; n++) {
      vec4 src = vec4(0.0);
      int i = uOrder[n];
      if (uPassMode == 1 && i == uFocusIdx) continue;
      if (uPassMode == 2 && i != uFocusIdx) continue;
      if (i == 0) src = person(uPeople[0], uStart[0], uFades[0], uScales[0], uSats[0], 90.0, 0.0);
      else if (i == 1) src = person(uPeople[1], uStart[1], uFades[1], uScales[1], uSats[1], 180.0, 1.0);
      else if (i == 2) src = person(uPeople[2], uStart[2], uFades[2], uScales[2], uSats[2], 0.0, 2.0);
      else if (i == 3) src = person(uPeople[3], uStart[3], uFades[3], uScales[3], uSats[3], 270.0, 3.0);
      else src = person(uPeople[4], uStart[4], uFades[4], uScales[4], uSats[4], 315.0, 4.0);
      c = src + c * (1.0 - src.a);
    }
    gl_FragColor = c;
  }
`;

function loadParams(): Params {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    // storage unavailable: use defaults
  }
  return { ...DEFAULTS };
}

export default function BandMembersHero({
  showControls = false,
  backdropFontVar,
  backdropFontFallback,
  bwUntilHover = false,
  faceDoodles = false,
}: {
  showControls?: boolean;
  backdropFontVar?: string;
  backdropFontFallback?: string;
  bwUntilHover?: boolean;
  faceDoodles?: boolean;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const buttonHoverRef = useRef<number>(-1);
  const paramsRef = useRef<Params>(DEFAULTS);
  const [params, setParams] = useState<Params>(DEFAULTS);
  const [active, setActive] = useState(-1);
  const [selected, setSelected] = useState<number | null>(null);
  const [sheetMember, setSheetMember] = useState<number | null>(null);
  const [sheetClosing, setSheetClosing] = useState(false);
  const [avatarLeaving, setAvatarLeaving] = useState(false);
  const [returning, setReturning] = useState(false);
  const selectRef = useRef<(i: number | null) => void>(() => { });
  const [panelOpen, setPanelOpen] = useState(showControls);
  const [scrubPct, setScrubPct] = useState(0);
  const scrubRef = useRef(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!showControls) return; // the home page always uses the defaults
    const loaded = loadParams();
    paramsRef.current = loaded;
    setParams(loaded);
  }, []);

  const change = useCallback((next: Partial<Params>) => {
    const merged = { ...DEFAULTS, ...paramsRef.current, ...next };
    paramsRef.current = merged;
    setParams(merged);
    try {
      localStorage.setItem(STORE, JSON.stringify(merged));
    } catch {
      // storage unavailable: settings last for this visit
    }
  }, []);

  const copyValues = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(paramsRef.current, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  useEffect(() => {
    const hero = heroRef.current;
    const host = hostRef.current;
    const row = rowRef.current;
    if (!hero || !host || !row) return;
    let cancelled = false;
    let cleanup = () => { };

    (async () => {
      const THREE = await import("three");
      if (cancelled) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
      host.appendChild(renderer.domElement);

      const camera = new THREE.Camera();
      const geometry = new THREE.PlaneGeometry(2, 2);
      const compMat = new THREE.ShaderMaterial({
        vertexShader: QUAD,
        fragmentShader: COMP,
        blending: THREE.NoBlending,
        uniforms: {
          uPhoto: { value: null },
          uBgPhoto: { value: null },
          uRect: { value: new THREE.Vector4(0, 0, 1, 1) },
          uRowRect: { value: new THREE.Vector4(0, 0, 1, 1) },
          uPhotoFade: { value: 0 },
          uSplit: { value: 0 },
        },
      });
      const compScene = new THREE.Scene();
      compScene.add(new THREE.Mesh(geometry, compMat));

      let W = 1;
      let H = 1;
      const rowAspect = (1 + (MEMBERS.length - 1) * STEP) * PHOTO_ASPECT;
      /* All sizes are in pixels with one height and a width derived from it, so the photos always
         keep their true shape, even while the section changes height. */
      const widthOf = (h: number) => (h / HEADROOM) * rowAspect;
      const rowRect = { x: 0, y: 0, h: 1 };
      const view = { x: 0, y: 0, h: 0 };
      let moveT = 0; // 0 = whole band in its row, 1 = chosen member fully open
      let focus: { x: number; y: number; h: number } | null = null;
      let focusMember: number | null = null;
      let awaitingRow = false;
      let heroStart = 0; // where the section sat on screen when it was clicked
      let sheetClosingNow = false;
      let sheetGoneAt = 0;
      let phoneCloseTimer = 0;
      let redraw = () => { };
      const placePhoto = () => {
        // The whole band in one row across the bottom
        // Phones: the row runs wider than the screen, so the outer members are slightly cut off at both ends
        const wFrac = W < 640 ? 1.25 : W / H < 1 ? 1 : 0.96;
        const memberH = Math.min((wFrac * W) / rowAspect, window.innerHeight * 0.62);
        rowRect.h = memberH * HEADROOM;
        const fitted = widthOf(rowRect.h);
        rowRect.x = (W - fitted) / 2;
        if (focusMember !== null && focus) {
          focus = zoomGoal(focusMember);
        }
        const eased = easeInOut(moveT);
        view.x = rowRect.x + ((focus?.x ?? rowRect.x) - rowRect.x) * eased;
        view.y = (focus?.y ?? 0) * eased;
        view.h = rowRect.h + ((focus?.h ?? rowRect.h) - rowRect.h) * eased;
        row.style.setProperty("--row-width", `${(fitted / W) * ((MEMBERS.length * STEP * PHOTO_ASPECT) / rowAspect) * 100}%`);
      };
      /* With a member chosen, the whole row zooms so that person fills the space left of the fact sheet */
      const zoomGoal = (i: number) => {
        // Sheet widths match .lrt-sheet. Beside a sheet, the photo centers in the free space when it
        // fits. On narrower screens its left side stays whole and its right tucks under the sheet.
        const tablet = W >= 640 && W <= 1180;
        const sheet = tablet ? W * 0.48 : W >= 640 ? W / 3 : 0;
        const free = W - sheet;
        const beside = sheet > 0;
        const shown = beside
          ? Math.min(0.92 * H, free / ((1 - UNDER_SHEET) * PHOTO_ASPECT))
          : Math.min(0.92 * H, (free * 0.94) / PHOTO_ASPECT);
        const photoW = shown * PHOTO_ASPECT;
        const layout = layoutFor(W);
        const tune = paramsRef.current;
        const center = (beside ? Math.max(0, (free - photoW) / 2) + photoW / 2 : free / 2) + (tune[`x${layout}`] / 100) * W;
        const h = (shown * HEADROOM * (tune[`size${layout}`] / 100)) / MEMBER_SCALE[i];
        const start = (i * STEP * PHOTO_ASPECT) / rowAspect;
        const width = PHOTO_ASPECT / rowAspect;
        return { x: center - (start + width / 2) * widthOf(h), y: (tune[`y${layout}`] / 100) * H, h };
      };
      const resize = () => {
        W = host.clientWidth;
        H = host.clientHeight;
        renderer.setSize(W, H);
        placePhoto();
        // Resizing clears the canvas, so draw again now or it flashes empty while the section changes height
        redraw();
      };
      resize();
      // The section changes height when a fact sheet opens, not only when the window resizes
      const sizeWatch = new ResizeObserver(resize);
      sizeWatch.observe(host);

      const people: import("three").Texture[] = [];
      const doodleCanvases: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; img: HTMLImageElement }[] = [];
      const lastClean = [false, false, false, false, false];
      let lastDoodleStep = 0;
      let composed: import("three").WebGLRenderTarget | null = null;
      let composedBg: import("three").WebGLRenderTarget | null = null;
      let lastFocusForCompose: number | null = null;
      let composeMat: import("three").ShaderMaterial | null = null;
      let composeScene: import("three").Scene | null = null;
      let activeBrushId = paramsRef.current.wipeBrush;
      let swapBrushTex: ((id: number) => void) | null = null;
      let masks: { data: Uint8ClampedArray; w: number; h: number }[] = [];
      let targetFade = 0;
      const fades = MEMBERS.map(() => 1);
      const sats: number[] = MEMBERS.map(() => (bwUntilHover ? 0 : 1));
      let picked: number | null = null;
      let needsCompose = true;
      const memberW = PHOTO_ASPECT / rowAspect;
      const memberStart = MEMBERS.map((_, i) => i * STEP * memberW);

      Promise.all(
        MEMBERS.map(
          (m) =>
            new Promise<HTMLImageElement>((resolve, reject) => {
              const img = new Image();
              img.onload = () => resolve(img);
              img.onerror = reject;
              img.src = m.image;
            }),
        ),
      ).then((imgs) => {
        if (cancelled) return;
        // Low-res alpha maps, so a click only counts on the person and not the air around them
        masks = imgs.map((img) => {
          const c = document.createElement("canvas");
          c.width = 72;
          c.height = 60;
          const ctx = c.getContext("2d");
          ctx?.drawImage(img, 0, 0, c.width, c.height);
          return { data: ctx ? ctx.getImageData(0, 0, c.width, c.height).data : new Uint8ClampedArray(0), w: c.width, h: c.height };
        });
        imgs.forEach((img, idx) => {
          let source: HTMLImageElement | HTMLCanvasElement = img;
          if (faceDoodles) {
            const c = document.createElement("canvas");
            c.width = img.naturalWidth || 1200;
            c.height = img.naturalHeight || 1001;
            const ctx = c.getContext("2d");
            if (ctx) {
              ctx.drawImage(img, 0, 0, c.width, c.height);
              drawMemberFaceDoodles(ctx, idx, 0);
              doodleCanvases.push({ canvas: c, ctx, img });
              source = c;
            }
          }
          const tex = new THREE.Texture(source);
          tex.colorSpace = THREE.NoColorSpace;
          tex.premultiplyAlpha = true;
          tex.generateMipmaps = false;
          tex.minFilter = THREE.LinearFilter;
          tex.needsUpdate = true;
          people.push(tex);
        });
        const ch = 1001;
        const cw = Math.min(4096, Math.round(ch * rowAspect));
        const rtH = Math.round((cw / rowAspect) * HEADROOM);
        composed = new THREE.WebGLRenderTarget(cw, rtH, {
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          depthBuffer: false,
        });
        const loader = new THREE.TextureLoader();
        const brushTexCache: Record<number, import("three").Texture> = {};
        const loadBrushTex = (id: number) => {
          if (brushTexCache[id]) return brushTexCache[id];
          const url = BRUSH_MASK_URLS[id] ?? BRUSH_MASK_URLS[2];
          const t = loader.load(url, () => {
            needsCompose = true;
          });
          t.generateMipmaps = false;
          t.minFilter = THREE.LinearFilter;
          brushTexCache[id] = t;
          return t;
        };
        swapBrushTex = (id: number) => {
          if (!composeMat) return;
          activeBrushId = id;
          composeMat.uniforms.uBrushMask.value = loadBrushTex(id);
          needsCompose = true;
        };
        const brushTex = loadBrushTex(activeBrushId);
        composeMat = new THREE.ShaderMaterial({
          vertexShader: QUAD,
          fragmentShader: COMPOSE,
          blending: THREE.NoBlending,
          uniforms: {
            uPeople: { value: people },
            uBrushMask: { value: brushTex },
            uFades: { value: fades },
            uSats: { value: sats },
            uStart: { value: memberStart },
            uWidth: { value: memberW },
            uScales: { value: MEMBER_SCALE },
            uHeadroom: { value: HEADROOM },
            uOrder: { value: DRAW_ORDER },
            uTime: { value: 0 },
            uWipeAngle: { value: paramsRef.current.wipeAngle },
            uWipeCols: { value: paramsRef.current.wipeCols },
            uWipeWave: { value: paramsRef.current.wipeWave },
            uWipeBristle: { value: paramsRef.current.wipeBristle },
            uWipeSoft: { value: paramsRef.current.wipeSoft },
            uWipeStagger: { value: paramsRef.current.wipeStagger },
            uInactiveOpacity: { value: paramsRef.current.inactiveOpacity ?? DEFAULTS.inactiveOpacity },
            uInactiveBrightness: { value: paramsRef.current.inactiveBrightness ?? DEFAULTS.inactiveBrightness },
            uPassMode: { value: 0 },
            uFocusIdx: { value: -1 },
          },
        });
        composeScene = new THREE.Scene();
        composeScene.add(new THREE.Mesh(geometry, composeMat));
        compMat.uniforms.uPhoto.value = composed.texture;
        needsCompose = true;
        targetFade = 1;
        compMat.uniforms.uPhotoFade.value = 1;
      });

      const hitAt = (nx: number, ny: number) => {
        if (!masks.length) return -1;
        const testMember = (i: number, r: { x: number; y: number; z: number; w: number }) => {
          const u = (nx - r.x) / r.z;
          const v = (ny - r.y) / r.w;
          if (u < 0 || u > 1 || v < 0 || v > 1) return false;
          const size = MEMBER_SCALE[i];
          const lu = (u - memberStart[i] - memberW / 2) / (memberW * size) + 0.5;
          const lv = (v * HEADROOM) / size;
          if (lu < 0 || lu >= 1 || lv > 1) return false;
          const m = masks[i];
          const px = Math.floor(lu * m.w);
          const py = Math.min(m.h - 1, Math.floor((1 - lv) * m.h));
          return m.data[(py * m.w + px) * 4 + 3] > 128;
        };
        const rect = compMat.uniforms.uRect.value;
        const rowR = compMat.uniforms.uRowRect.value;
        if (focusMember !== null && testMember(focusMember, rect)) return focusMember;
        for (let n = DRAW_ORDER.length - 1; n >= 0; n--) {
          const i = DRAW_ORDER[n];
          if (focusMember !== null && i === focusMember) continue;
          if (testMember(i, focusMember !== null ? rowR : rect)) return i;
        }
        return -1;
      };
      // Members go one after another, spreading outward from the chosen person
      const delays = MEMBERS.map(() => 0);
      let changedAt = 0;
      let revealAt = 0;
      let sheetShown = false;
      const select = (i: number | null) => {
        const center = i ?? picked ?? 2;
        const opening = picked === null && i !== null;
        const tablet = W >= 640 && W <= 1180;
        // Phones: the sheet slides in over the band, then its small photo melts in. Closing plays it backward.
        const phone = W < 640;
        if (opening && phone) heroStart = hero.getBoundingClientRect().top;
        picked = i;
        changedAt = performance.now();
        const spread = Math.abs(MEMBERS.length - 1 - center) > center ? MEMBERS.length - 1 - center : center;
        delays.forEach((_, m) => {
          const away = (Math.abs(m - center) * 0.1) / (phone ? PHONE_SPEED : 1);
          // Closing plays the melt backward: whoever left last comes back first.
          // On tablets the zoom came after the melt, so going back it comes first.
          delays[m] = i === null
            ? (spread * 0.1) / (phone ? PHONE_SPEED : 1) - away + (tablet ? MOVE_SECONDS : phone ? AVATAR_OUT_SECONDS : 0)
            : away;
        });
        // On tablets the sheet would hide the row, so the others melt away in full view first
        const melt = Math.max(...delays) + paramsRef.current.vanish / (phone ? PHONE_SPEED : 1);
        revealAt = opening && tablet && !reduced ? changedAt + melt * 1000 : changedAt;
        setSelected(i);
        awaitingRow = i === null;
        setReturning(i === null);
        if (i === null) {
          // Let the sheet slide away before it is removed
          sheetShown = false;
          sheetClosingNow = true;
          window.clearTimeout(phoneCloseTimer);
          if (phone && !reduced) {
            setAvatarLeaving(true);
            sheetGoneAt = performance.now() + (AVATAR_OUT_SECONDS + PHONE_SHEET_SECONDS) * 1000;
            phoneCloseTimer = window.setTimeout(() => setSheetClosing(true), AVATAR_OUT_SECONDS * 1000);
          } else {
            sheetGoneAt = 0;
            setSheetClosing(true);
          }
        } else {
          sheetClosingNow = false;
          window.clearTimeout(phoneCloseTimer);
          setAvatarLeaving(false);
          setSheetClosing(false);
          if (sheetShown) setSheetMember(i);
        }
      };
      selectRef.current = select;
      const onClick = (e: MouseEvent) => {
        if ((e.target as HTMLElement).closest?.("a, button, input, select, label, .lrt-panel")) return;
        const r = host.getBoundingClientRect();
        const hit = hitAt((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
        if (picked !== null) select(null);
        else if (hit >= 0) select(hit);
      };
      const onEsc = (e: KeyboardEvent) => {
        if (e.key === "Escape") select(null);
      };
      hero.addEventListener("click", onClick);
      window.addEventListener("keydown", onEsc);

      const pointer = { x: 0.5, y: 0.5, inside: false };
      const onMove = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        pointer.x = (e.clientX - r.left) / r.width;
        pointer.y = 1 - (e.clientY - r.top) / r.height;
        pointer.inside = pointer.x >= 0 && pointer.x <= 1 && pointer.y >= 0 && pointer.y <= 1;
      };
      const onLeave = () => { pointer.inside = false; };
      // On window, because the open fact sheet sits in a layer above the hero
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerdown", onMove);
      document.documentElement.addEventListener("pointerleave", onLeave);

      let visible = false;
      let raf = 0;
      let shownOver = -1;
      let lastFrame = performance.now();
      let transitioning = false;
      let startedAt = -1;
      let lastScrubKey = "";

      const stopLoop = () => {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      };

      const startLoop = () => {
        if (!raf && visible && !document.hidden) {
          lastFrame = performance.now();
          raf = requestAnimationFrame(frame);
        }
      };

      const io = new IntersectionObserver(
        ([en]) => {
          visible = Boolean(en?.isIntersecting);
          if (visible) startLoop();
          else stopLoop();
        },
        { threshold: 0 },
      );
      io.observe(hero);

      const onVisibility = () => {
        if (document.hidden) stopLoop();
        else startLoop();
      };
      document.addEventListener("visibilitychange", onVisibility);

      const frame = (now: number) => {
        raf = 0;
        if (!visible || document.hidden) return;
        raf = requestAnimationFrame(frame);
        if (startedAt < 0) startedAt = now; // the rise-in intro waits until the section is on screen
        const p = paramsRef.current;
        const time = (now - startedAt) / 1000;

        const rect = compMat.uniforms.uRect.value;
        if (picked !== null && !sheetShown && now >= revealAt) {
          sheetShown = true;
          setSheetMember(picked);
        }
        const dt = Math.min(0.05, (now - lastFrame) / 1000);
        lastFrame = now;

        // One timeline drives the zoom: forward to open, backward to close
        const opening = picked !== null && sheetShown && W >= 640;
        if (opening && moveT === 0) heroStart = hero.getBoundingClientRect().top;
        moveT = reduced ? (opening ? 1 : 0) : Math.min(1, Math.max(0, moveT + ((opening ? 1 : -1) * dt) / MOVE_SECONDS));
        if (picked !== null) focusMember = picked;
        if (focusMember !== null) {
          const z = zoomGoal(focusMember);
          if (!focus || moveT === 0) focus = z;
          else {
            // Paging to another member while open glides across
            focus = {
              x: focus.x + (z.x - focus.x) * 0.075,
              y: focus.y + (z.y - focus.y) * 0.075,
              h: focus.h + (z.h - focus.h) * 0.075,
            };
          }
        }
        const eased = easeInOut(moveT);
        view.x = rowRect.x + ((focus?.x ?? rowRect.x) - rowRect.x) * eased;
        view.y = (focus?.y ?? 0) * eased;
        view.h = rowRect.h + ((focus?.h ?? rowRect.h) - rowRect.h) * eased;
        rect.set(view.x / W, view.y / H, widthOf(view.h) / W, view.h / H);
        compMat.uniforms.uRowRect.value.set(rowRect.x / W, 0, widthOf(rowRect.h) / W, rowRect.h / H);
        compMat.uniforms.uSplit.value = focusMember !== null ? 1 : 0;
        if (focusMember !== lastFocusForCompose) {
          lastFocusForCompose = focusMember;
          needsCompose = true;
        }
        // The sheet leaves the page only when the move has fully played back, so the scroll lock
        // lets go with the page exactly where it started
        if (sheetClosingNow && moveT === 0 && now >= sheetGoneAt) {
          sheetClosingNow = false;
          setSheetMember(null);
          setSheetClosing(false);
          setAvatarLeaving(false);
        }
        // Highlight the name of whoever the cursor is over
        const over = pointer.inside ? hitAt(pointer.x, pointer.y) : -1;
        const hoveredIdx = over >= 0 ? over : buttonHoverRef.current;
        if (over !== shownOver) {
          shownOver = over;
          setActive(over);
          hero.style.cursor = over >= 0 ? "pointer" : "";
        }

        // Smooth B&W -> full-color hover transition per member when bwUntilHover is active
        if (bwUntilHover) {
          let satChanged = false;
          sats.forEach((s, i) => {
            const goal = picked === i || hoveredIdx === i ? 1 : 0;
            if (Math.abs(s - goal) < 0.002) {
              if (s !== goal) {
                sats[i] = goal;
                satChanged = true;
              }
              return;
            }
            const next = reduced ? goal : s + (goal - s) * Math.min(1, dt * 8);
            sats[i] = next;
            satChanged = true;
          });
          if (satChanged) needsCompose = true;
        }

        // Fade members in and out, or freeze at manual Progress Scrub when scrubbing > 0%
        const manualScrub = scrubRef.current;
        if (manualScrub > 0 && picked === null) {
          const target = Math.max(0, Math.min(1, 1 - manualScrub / 100));
          fades.forEach((_, i) => {
            fades[i] = i === 2 ? 1 : target;
          });
          const sKey = `${manualScrub}|${p.wipeAngle}|${p.wipeBrush}|${p.wipeCols}|${p.wipeWave}|${p.wipeBristle}|${p.wipeSoft}|${p.wipeStagger}`;
          if (sKey !== lastScrubKey) {
            lastScrubKey = sKey;
            needsCompose = true;
          }
        } else {
          if (lastScrubKey !== "") {
            lastScrubKey = "";
            needsCompose = true;
          }
          fades.forEach((f, i) => {
            // Phones keep the whole band in place; the sheet simply slides over it
            const goal = W < 640 || picked === null || picked === i ? 1 : 0;
            if (f === goal) return;
            if (!reduced && (now - changedAt) / 1000 < delays[i]) return;
            const step = dt / Math.max(0.05, p.vanish / (W < 640 ? PHONE_SPEED : 1));
            const next = goal > f ? Math.min(1, f + step) : Math.max(0, f - step);
            fades[i] = reduced ? goal : next;
          });
        }
        if (fades.some((f) => f > 0 && f < 1) || transitioning) needsCompose = true;
        transitioning = fades.some((f) => f > 0 && f < 1);
        if (composeMat) {
          if (p.wipeBrush !== activeBrushId && swapBrushTex) {
            swapBrushTex(p.wipeBrush);
          }
          composeMat.uniforms.uTime.value = time;
          composeMat.uniforms.uWipeAngle.value = p.wipeAngle;
          composeMat.uniforms.uWipeCols.value = p.wipeCols;
          composeMat.uniforms.uWipeWave.value = p.wipeWave;
          composeMat.uniforms.uWipeBristle.value = p.wipeBristle;
          composeMat.uniforms.uWipeSoft.value = p.wipeSoft;
          composeMat.uniforms.uWipeStagger.value = p.wipeStagger;
          const nextInOp = p.inactiveOpacity ?? DEFAULTS.inactiveOpacity;
          const nextInBr = p.inactiveBrightness ?? DEFAULTS.inactiveBrightness;
          if (
            composeMat.uniforms.uInactiveOpacity.value !== nextInOp ||
            composeMat.uniforms.uInactiveBrightness.value !== nextInBr
          ) {
            composeMat.uniforms.uInactiveOpacity.value = nextInOp;
            composeMat.uniforms.uInactiveBrightness.value = nextInBr;
            needsCompose = true;
          }
          if (
            composeMat.uniforms.uInactiveOpacity.value !== nextInOp ||
            composeMat.uniforms.uInactiveBrightness.value !== nextInBr
          ) {
            composeMat.uniforms.uInactiveOpacity.value = nextInOp;
            composeMat.uniforms.uInactiveBrightness.value = nextInBr;
            needsCompose = true;
          }
        }
        // 6fps stop-motion hand-drawn boil on idle B&W portraits; remove doodles on hover & active
        if (faceDoodles && doodleCanvases.length === 5) {
          const step = reduced ? 0 : Math.floor(now / 165) % 3;
          const stepChanged = step !== lastDoodleStep;
          if (stepChanged) lastDoodleStep = step;
          let anyUpdated = false;
          doodleCanvases.forEach((dc, idx) => {
            const isClean = picked !== null || hoveredIdx === idx;
            const cleanChanged = isClean !== lastClean[idx];
            if (!cleanChanged && (!stepChanged || isClean)) return;
            lastClean[idx] = isClean;
            dc.ctx.clearRect(0, 0, dc.canvas.width, dc.canvas.height);
            dc.ctx.drawImage(dc.img, 0, 0, dc.canvas.width, dc.canvas.height);
            if (!isClean) {
              drawMemberFaceDoodles(dc.ctx, idx, step);
            }
            if (people[idx]) people[idx].needsUpdate = true;
            anyUpdated = true;
          });
          if (anyUpdated) needsCompose = true;
        }
        if (awaitingRow && moveT === 0 && fades.every((f) => f >= 1)) {
          awaitingRow = false;
          focusMember = null;
          focus = null;
          setReturning(false);
        }
        // The section glides from where it was clicked up to the top of the screen, and back.
        // This also holds it in place if page content above loads in while the sheet is open.
        if (focusMember !== null && document.body.style.position === "fixed") {
          const offset = hero.getBoundingClientRect().top - heroStart * (1 - eased);
          if (Math.abs(offset) > 0.5) document.body.style.top = `${(parseFloat(document.body.style.top) || 0) - offset}px`;
        }
        if (needsCompose && composed && composeScene && composeMat) {
          needsCompose = false;
          if (focusMember !== null) {
            if (!composedBg) {
              composedBg = new THREE.WebGLRenderTarget(composed.width, composed.height, {
                minFilter: THREE.LinearFilter,
                magFilter: THREE.LinearFilter,
                depthBuffer: false,
              });
              compMat.uniforms.uBgPhoto.value = composedBg.texture;
            }
            composeMat.uniforms.uFocusIdx.value = focusMember;
            composeMat.uniforms.uPassMode.value = 1;
            renderer.setRenderTarget(composedBg);
            renderer.render(composeScene, camera);
            composeMat.uniforms.uPassMode.value = 2;
            renderer.setRenderTarget(composed);
            renderer.render(composeScene, camera);
            renderer.setRenderTarget(null);
          } else {
            composeMat.uniforms.uFocusIdx.value = -1;
            composeMat.uniforms.uPassMode.value = 0;
            renderer.setRenderTarget(composed);
            renderer.render(composeScene, camera);
            renderer.setRenderTarget(null);
          }
        }
        const c = compMat.uniforms;
        c.uPhotoFade.value = targetFade;
        renderer.render(compScene, camera);
      };
      redraw = () => {
        compMat.uniforms.uRect.value.set(view.x / W, view.y / H, widthOf(view.h) / W, view.h / H);
        compMat.uniforms.uRowRect.value.set(rowRect.x / W, 0, widthOf(rowRect.h) / W, rowRect.h / H);
        renderer.render(compScene, camera);
      };
      startLoop();

      cleanup = () => {
        stopLoop();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        sizeWatch.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        selectRef.current = () => { };
        hero.removeEventListener("click", onClick);
        window.removeEventListener("keydown", onEsc);
        people.forEach((t) => t.dispose());
        composed?.dispose();
        composedBg?.dispose();
        composeMat?.dispose();
        compMat.dispose();
        geometry.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <section
      ref={heroRef}
      id="band"
      className="lrt"
      data-open={sheetMember !== null && !sheetClosing}
      data-transitioning={selected !== null || returning}
      data-no-text-anim
      aria-labelledby="lrt-title"
    >
      {/* Cosmic starfield + central cobalt-indigo aura spotlight behind the band */}
      <div className="lrt-stars" aria-hidden="true" />
      <div className="lrt-aura" aria-hidden="true" />

      <h2 className="sr-only" id="lrt-title">
        Members
      </h2>
      <BlurredGradientCanvasText
        text={params.bgText}
        hidden={selected !== null}
        className="lrt-giant-canvas"
        fontVar={backdropFontVar ?? BG_FONT_MAP[params.bgFont]?.varName}
        fontFallback={backdropFontFallback ?? BG_FONT_MAP[params.bgFont]?.fallback}
        colorHex={params.bgColor}
        opacity={params.bgOpacity}
        blurPx={params.bgBlurPx}
        widthPct={params.bgWidthPct}
        verticalStretch={params.bgStretchY}
        offsetXPct={params.bgOffsetXPct}
        offsetYPct={params.bgOffsetYPct}
      />

      <div ref={hostRef} className="lrt-canvas" aria-hidden="true" />

      <div className="lrt-copy" data-hidden={selected !== null || returning}>
        <BandHeroHeadlineSwitcher />
      </div>

      <ul ref={rowRef} className="lrt-names" aria-label="The band" data-hidden={selected !== null || returning}>
        {MEMBERS.map((m, i) => (
          <li key={m.name} data-active={i === active || i === selected}>
            <button
              type="button"
              aria-pressed={i === selected}
              onMouseEnter={() => {
                buttonHoverRef.current = i;
              }}
              onMouseLeave={() => {
                if (buttonHoverRef.current === i) buttonHoverRef.current = -1;
              }}
              onFocus={() => {
                buttonHoverRef.current = i;
              }}
              onBlur={() => {
                if (buttonHoverRef.current === i) buttonHoverRef.current = -1;
              }}
              onClick={() => selectRef.current(i === selected ? null : i)}
            >
              {m.name}
            </button>
          </li>
        ))}
      </ul>

      {showControls && (
        <aside className="lrt-panel" aria-label="Controls">
          <button type="button" className="lrt-panel-toggle" aria-expanded={panelOpen} onClick={() => setPanelOpen((o) => !o)}>
            Brush Wipe Controls <span aria-hidden="true">{panelOpen ? "−" : "+"}</span>
          </button>
          {panelOpen && (
            <div className="lrt-panel-body">
              <div className="mb-3 flex flex-col gap-1 border-b border-white/10 pb-2.5">
                <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase">
                  <span className="text-[#FFE11A]">Wipe Progress Scrub</span>
                  <span className="text-[#F6F3FC]">{scrubPct}%</span>
                </div>
                <input
                  type="range"
                  aria-label="Wipe Progress Scrub"
                  min={0}
                  max={100}
                  step={1}
                  value={scrubPct}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    scrubRef.current = v;
                    setScrubPct(v);
                  }}
                  className="w-full accent-[#FFE11A]"
                />
                {scrubPct > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      scrubRef.current = 0;
                      setScrubPct(0);
                    }}
                    className="mt-1 cursor-pointer bg-[#5B2EE6] py-1 font-mono text-[10px] font-bold text-[#F6F3FC] uppercase"
                  >
                    Release Scrub (0%)
                  </button>
                )}
              </div>

              <div className="mb-2 flex flex-col gap-1.5">
                <span className="font-mono text-[10px] font-bold text-[#9B7DFF] uppercase">
                  Direction (8-Way)
                </span>
                <div className="grid grid-cols-4 gap-1">
                  {WIPE_DIRS.map((d) => (
                    <button
                      key={d.val}
                      type="button"
                      onClick={() => change({ wipeAngle: d.val })}
                      className={`cursor-pointer py-1 font-mono text-[10px] font-bold uppercase ${
                        params.wipeAngle === d.val
                          ? "bg-[#FFE11A] text-[#0B0912]"
                          : "bg-[#16121F] text-[#F6F3FC]/80 hover:bg-[#5B2EE6]"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-2 flex flex-col gap-1.5">
                <span className="font-mono text-[10px] font-bold text-[#9B7DFF] uppercase">
                  Brush Presets
                </span>
                <div className="grid grid-cols-2 gap-1">
                  {WIPE_PRESETS.map((pr) => (
                    <button
                      key={pr.label}
                      type="button"
                      onClick={() => change(pr.patch)}
                      className="cursor-pointer bg-[#16121F] px-2 py-1 font-mono text-[10px] font-bold text-[#F6F3FC]/85 uppercase hover:bg-[#5B2EE6]"
                    >
                      {pr.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-2 flex flex-col gap-1.5">
                <span className="font-mono text-[10px] font-bold text-[#9B7DFF] uppercase">
                  Brush Texture (1–6)
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {[1, 2, 3, 4, 5, 6].map((bId) => (
                    <button
                      key={`bm-${bId}`}
                      type="button"
                      onClick={() => change({ wipeBrush: bId })}
                      className={`cursor-pointer py-1 font-mono text-[10px] font-bold uppercase ${
                        params.wipeBrush === bId
                          ? "bg-[#5B2EE6] text-[#F6F3FC]"
                          : "bg-[#16121F] text-[#F6F3FC]/75 hover:bg-[#5B2EE6]/60"
                      }`}
                    >
                      Brush {bId}
                    </button>
                  ))}
                </div>
              </div>

              {SLIDERS.map((s) => (
                <label key={s.key} className="lrt-slider">
                  <span>
                    {s.label}
                    <output>{params[s.key]}</output>
                  </span>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={params[s.key]}
                    onChange={(e) => change({ [s.key]: Number(e.target.value) } as Partial<Params>)}
                  />
                </label>
              ))}

              {/* Background Text Controls */}
              <div className="mt-3 flex flex-col gap-2 border-t border-white/15 pt-3">
                <span className="font-mono text-[10px] font-bold tracking-wider text-[#FFE11A] uppercase">
                  Background Text
                </span>
                <input
                  type="text"
                  aria-label="Background text word"
                  value={params.bgText}
                  onChange={(e) => change({ bgText: e.target.value })}
                  className="w-full border border-white/15 bg-[#0B0912] px-2 py-1 font-mono text-xs text-[#F6F3FC] focus:border-[#FFE11A] focus:outline-none"
                />
                <div className="flex flex-wrap gap-1">
                  {(Object.keys(BG_FONT_MAP) as Array<keyof typeof BG_FONT_MAP>).map((fKey) => (
                    <button
                      key={`bgf-${fKey}`}
                      type="button"
                      onClick={() => change({ bgFont: fKey })}
                      className={`cursor-pointer px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        params.bgFont === fKey
                          ? "bg-[#FFE11A] text-[#0B0912]"
                          : "bg-[#16121F] text-[#F6F3FC]/80 hover:bg-[#5B2EE6]"
                      }`}
                    >
                      {BG_FONT_MAP[fKey].label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-[#F6F3FC]/70 uppercase">Color:</span>
                  {BG_TEXT_SWATCHES.map((hex) => (
                    <button
                      key={`bgc-${hex}`}
                      type="button"
                      aria-label={`Background text color ${hex}`}
                      onClick={() => change({ bgColor: hex })}
                      style={{ "--swatch-bg": hex } as React.CSSProperties}
                      className={`h-4 w-4 cursor-pointer rounded-full border bg-[var(--swatch-bg)] ${
                        params.bgColor === hex ? "border-[#FFE11A] ring-2 ring-[#FFE11A]/60" : "border-white/25"
                      }`}
                    />
                  ))}
                </div>
                <label className="lrt-slider">
                  <span>
                    BG Opacity
                    <output>{Math.round(params.bgOpacity * 100)}%</output>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={params.bgOpacity}
                    onChange={(e) => change({ bgOpacity: Number(e.target.value) })}
                  />
                </label>
                <label className="lrt-slider">
                  <span>
                    BG Blur (px)
                    <output>{params.bgBlurPx}px</output>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={36}
                    step={1}
                    value={params.bgBlurPx}
                    onChange={(e) => change({ bgBlurPx: Number(e.target.value) })}
                  />
                </label>
                <label className="lrt-slider">
                  <span>
                    BG Width (%)
                    <output>{params.bgWidthPct}%</output>
                  </span>
                  <input
                    type="range"
                    min={40}
                    max={150}
                    step={2}
                    value={params.bgWidthPct}
                    onChange={(e) => change({ bgWidthPct: Number(e.target.value) })}
                  />
                </label>
                <label className="lrt-slider">
                  <span>
                    BG Vertical Stretch
                    <output>{params.bgStretchY.toFixed(2)}×</output>
                  </span>
                  <input
                    type="range"
                    min={0.6}
                    max={1.8}
                    step={0.02}
                    value={params.bgStretchY}
                    onChange={(e) => change({ bgStretchY: Number(e.target.value) })}
                  />
                </label>
                <label className="lrt-slider">
                  <span>
                    BG Position X (%)
                    <output>{params.bgOffsetXPct}%</output>
                  </span>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    step={1}
                    value={params.bgOffsetXPct}
                    onChange={(e) => change({ bgOffsetXPct: Number(e.target.value) })}
                  />
                </label>
                <label className="lrt-slider">
                  <span>
                    BG Position Y (%)
                    <output>{params.bgOffsetYPct}%</output>
                  </span>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    step={1}
                    value={params.bgOffsetYPct}
                    onChange={(e) => change({ bgOffsetYPct: Number(e.target.value) })}
                  />
                </label>
              </div>
              <div className="lrt-panel-actions">
                <button type="button" onClick={() => change({ ...DEFAULTS })}>
                  Reset
                </button>
                <button type="button" onClick={copyValues}>
                  {copied ? "Copied" : "Copy values"}
                </button>
              </div>
            </div>
          )}
        </aside>
      )}

      {sheetMember !== null && (
        <MemberFactSheetDrawer
          isOpen={sheetMember !== null}
          member={FACT_SHEETS[sheetMember]}
          allMembers={FACT_SHEETS}
          panelClassName={`lrt-sheet${sheetClosing ? " lrt-sheet--closing" : ""}`}
          avatarLeaving={avatarLeaving}
          onClose={() => selectRef.current(null)}
          onSelectMember={(m) => {
            const i = FACT_SHEETS.findIndex((x) => x.name === m.name);
            if (i >= 0) selectRef.current(i);
          }}
        />
      )}
    </section>
  );
}
