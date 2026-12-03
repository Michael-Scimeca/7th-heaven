"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Palette,
  Sparkles,
  Layers,
  Blend,
  Copy,
  Check,
  Play,
  Pause,
} from "lucide-react";
import Toggle from "@/components/Toggle";
import { Button } from "@/components/Button";
import styles from "./FiddleGradient.module.css";

/* ============================================================================
   1. EXACT EXP.FIDDLE.DIGITAL WEBGL2 PIPELINE + OVERLAY COLOR GRADIENT SHADER
      Combines:
      - Stage 1: Base Vertical Gradient (vl) + Elliptical Horizon Oval Glow (yl)
                 + Architectural 14x7 Grid & Corner Markers (Ye)
      - Stage 2: Configurable Multi-Stop Overlay Color Gradient (5 geometries,
                 3 color stops with per-stop alpha, angle, midpoint, softness,
                 center/scale, animated drift, film grain, 8 blend modes, and
                 selectable Under-Lens vs Over-Canvas placement)
      - Stage 3: LiquidGlassShader Border Lens Refraction & R/G/B Dispersion (eB)
      - Stage 4: PrismaticFramePass 4-Color Rotating Rim + Aura Carve Log-Sum-Exp
                 Orbital Blob Field (oB) + Interleaved Gradient Dither (ditherNoise)
   ============================================================================ */

const VERTEX_SHADER_SOURCE = `#version 300 es
precision highp float;

layout(location = 0) in vec2 a_position;
out vec2 vUv;

void main() {
  vUv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const FRAGMENT_SHADER_SOURCE = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uPixelRatio;
uniform float uTime;
uniform vec2 uPointer;
uniform float uEffectEnergy;

// Stage 1: Base Background + Oval Glow + Grid (exact vl + yl + Ye)
uniform vec3 uColorTop;
uniform vec3 uColorBottom;
uniform vec3 uColorOval;
uniform float uOvalCenterX;
uniform float uOvalCenterY;
uniform float uOvalRadiusX;
uniform float uOvalRadiusY;
uniform float uOvalFalloff;
uniform float uOvalOpacity;
uniform float uGridOpacity;
uniform float uGridCols;
uniform float uGridRows;

// Stage 2: Overlay Color Gradient Layer
uniform float uOvEnabled;
uniform float uOvPlacement; // 0 = Under Lens & Frame, 1 = Over Entire Canvas
uniform float uOvType;      // 1..15 Band & Stage Canvas Geometries
uniform float uOvBlendMode; // 0 = Normal, 1 = Multiply, 2 = Screen, 3 = Overlay, 4 = ColorDodge, 5 = SoftLight, 6 = HardLight, 7 = Difference
uniform vec3 uOvColor1;
uniform vec3 uOvColor2;
uniform vec3 uOvColor3;
uniform float uOvAlpha1;
uniform float uOvAlpha2;
uniform float uOvAlpha3;
uniform float uOvOpacity;
uniform float uOvAngle;
uniform float uOvMidpoint;
uniform float uOvSoftness;
uniform float uOvCenterX;
uniform float uOvCenterY;
uniform float uOvScaleX;
uniform float uOvScaleY;
uniform float uOvAnimSpeed;
uniform float uOvGrain;

// Stage 3: Liquid Glass Lens Border Pass (exact eB / LiquidGlassShader)
uniform float uLensEnabled;
uniform float uGlassRadius;
uniform float uRefraction;
uniform float uDispersion;
uniform float uNoise;
uniform float uDistortion;
uniform float uEdgeOffset;

// Stage 4: Prismatic Frame & Aura Carve Orbital Blob Pass (exact oB)
uniform float uAuraEnabled;
uniform float uSolo;
uniform float uLevel;
uniform float uIntensity;
uniform float uSpread;
uniform float uInnerCornerRadius;
uniform float uRotationSpeed;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uColorD;
uniform float uBlobDepth;
uniform float uBlobBite;
uniform float uBlobCount;
uniform float uBlobScale;
uniform float uBlobSpeed;
uniform float uBlobSpeedSpread;
uniform float uBlobWander;
uniform float uBlobWanderSpeed;
uniform float uBlobPulse;
uniform float uBlobPulseSpeed;
uniform float uBlobSoftness;

const float TAU = 6.28318530718;
const float PI = 3.141592653589793;

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}

float ditherNoise(vec2 fragCoord) {
  const vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(fragCoord, magic.xy)));
}

float roundedEdgeDistance(vec2 uv, vec2 resolution, float cornerRadius) {
  vec2 halfSize = max(resolution * 0.5, vec2(1.0));
  vec2 pixel = (uv - 0.5) * resolution;
  float radius = clamp(cornerRadius, 0.0, min(halfSize.x, halfSize.y));
  vec2 q = abs(pixel) - halfSize + radius;
  float signedDistance = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  return max(-signedDistance, 0.0);
}

vec4 sampleOverlayRamp(float t) {
  float mid = clamp(uOvMidpoint, 0.05, 0.95);
  float soft = max(uOvSoftness, 0.1);
  float tClamped = clamp(t, 0.0, 1.0);
  float seg1 = clamp(tClamped / mid, 0.0, 1.0);
  float seg2 = clamp((tClamped - mid) / (1.0 - mid), 0.0, 1.0);

  seg1 = pow(smoothstep(0.0, 1.0, seg1), soft);
  seg2 = pow(smoothstep(0.0, 1.0, seg2), soft);

  vec4 c1 = vec4(uOvColor1, uOvAlpha1);
  vec4 c2 = vec4(uOvColor2, uOvAlpha2);
  vec4 c3 = vec4(uOvColor3, uOvAlpha3);

  vec4 firstMix = mix(c1, c2, seg1);
  return tClamped < mid ? firstMix : mix(c2, c3, seg2);
}

vec3 applyBlendMode(vec3 base, vec3 blend, float mode) {
  if (mode < 0.5) {
    // 0: Normal
    return blend;
  } else if (mode < 1.5) {
    // 1: Multiply
    return base * blend;
  } else if (mode < 2.5) {
    // 2: Screen
    return 1.0 - (1.0 - base) * (1.0 - blend);
  } else if (mode < 3.5) {
    // 3: Overlay
    return mix(
      2.0 * base * blend,
      1.0 - 2.0 * (1.0 - base) * (1.0 - blend),
      step(0.5, base)
    );
  } else if (mode < 4.5) {
    // 4: Color Dodge
    return min(vec3(1.0), base / max(1.0 - blend, vec3(0.001)));
  } else if (mode < 5.5) {
    // 5: Soft Light
    return (1.0 - 2.0 * blend) * base * base + 2.0 * blend * base;
  } else if (mode < 6.5) {
    // 6: Hard Light
    return mix(
      2.0 * base * blend,
      1.0 - 2.0 * (1.0 - base) * (1.0 - blend),
      step(0.5, blend)
    );
  } else {
    // 7: Difference
    return abs(base - blend);
  }
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbmStage(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.02 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

vec3 compositeOverlayGradient(vec2 uv, vec3 baseCol) {
  if (uOvEnabled < 0.5 || uOvOpacity <= 0.001) {
    return baseCol;
  }

  float animPhase = uTime * uOvAnimSpeed;
  float angleRad = (uOvAngle * PI / 180.0) + animPhase * 0.45;
  vec2 orbitOffset = vec2(
    sin(animPhase * 1.15) * 0.22 + cos(animPhase * 0.55) * 0.08,
    cos(animPhase * 0.92) * 0.18 + sin(animPhase * 0.68) * 0.07
  ) * min(uOvAnimSpeed, 1.5);
  vec2 center = vec2(uOvCenterX, uOvCenterY) + orbitOffset + uPointer * vec2(0.06, 0.05);
  vec2 staticCenter = vec2(uOvCenterX, uOvCenterY) + uPointer * vec2(0.05, 0.04);
  vec2 scale = vec2(max(uOvScaleX, 0.05), max(uOvScaleY, 0.05));
  vec2 p = (uv - center) / scale;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  float t = 0.0;
  vec4 ovSample = vec4(0.0);

  if (uOvType < 1.5) {
    // 1: Linear Gradient Wash
    vec2 dir = vec2(cos(angleRad), sin(angleRad));
    t = dot(p, dir) + 0.5;
    ovSample = sampleOverlayRamp(t);
  } else if (uOvType < 2.5) {
    // 2: Radial Stage Spotlight
    t = length(p);
    ovSample = sampleOverlayRamp(t);
  } else if (uOvType < 3.5) {
    // 3: Dual-Corner Mesh Pools
    vec2 c1 = center;
    vec2 c2 = vec2(1.0 - uOvCenterX, 1.0 - uOvCenterY) - orbitOffset * 0.9 - uPointer * vec2(0.05, 0.04);
    vec2 p1 = (uv - c1) / scale;
    vec2 p2 = (uv - c2) / scale;
    float w1 = exp(-dot(p1, p1) * 2.2 * max(uOvSoftness, 0.2));
    float w2 = exp(-dot(p2, p2) * 2.2 * max(uOvSoftness, 0.2));
    vec4 col = vec4(uOvColor3, uOvAlpha3);
    col = mix(col, vec4(uOvColor1, uOvAlpha1), clamp(w1, 0.0, 1.0));
    col = mix(col, vec4(uOvColor2, uOvAlpha2), clamp(w2, 0.0, 1.0));
    ovSample = col;
  } else if (uOvType < 4.5) {
    // 4: Conic Prism Sweep
    float a = atan(p.y, p.x) - angleRad;
    t = fract(a / TAU + 0.5);
    ovSample = sampleOverlayRamp(t);
  } else if (uOvType < 5.5) {
    // 5: Dark Stage Perimeter Vignette
    vec2 q = abs(uv - staticCenter) / (scale * 0.5);
    t = clamp(length(max(q - 0.22, 0.0)), 0.0, 1.0);
    ovSample = sampleOverlayRamp(t);
  } else if (uOvType < 6.5) {
    // 6: Arena Truss Par-Can Beams (Volumetric overhead concert light cones)
    float beamAccum1 = 0.0;
    float beamAccum2 = 0.0;
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float xAnchor = 0.14 + fi * 0.18;
      float sway = sin(animPhase * (0.85 + fi * 0.18) + fi * 1.4) * 0.24 + uPointer.x * 0.12;
      vec2 d = uv - vec2(xAnchor, 1.06);
      float coneWidth = (1.12 - uv.y) * (0.11 + 0.03 * uOvScaleX);
      float axisDist = abs(d.x + d.y * sway);
      float cone = exp(-(axisDist * axisDist) / max(coneWidth * coneWidth, 0.0002));
      cone *= smoothstep(-0.05, 0.95, uv.y);
      if (mod(fi, 2.0) < 0.5) beamAccum1 += cone;
      else beamAccum2 += cone;
    }
    vec4 col = vec4(uOvColor3, uOvAlpha3);
    col = mix(col, vec4(uOvColor1, uOvAlpha1), clamp(beamAccum1 * 0.72, 0.0, 1.0));
    col = mix(col, vec4(uOvColor2, uOvAlpha2), clamp(beamAccum2 * 0.78, 0.0, 1.0));
    ovSample = col;
  } else if (uOvType < 7.5) {
    // 7: 5-Member Stage Risers (5 vertical band columns for Frankie, Nick, Adam, Richard, Mark)
    float m1 = 0.0;
    float m2 = 0.0;
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float mx = 0.15 + fi * 0.175 + sin(animPhase * 0.7 + fi) * 0.018;
      float isCenter = 1.0 - min(abs(fi - 2.0), 1.0);
      float colW = (0.075 + isCenter * 0.03) * uOvScaleX;
      float colH = 0.55 + isCenter * 0.2 + sin(animPhase * 1.2 + fi * 1.5) * 0.06;
      float dx = (uv.x - mx) / max(colW, 0.01);
      float dy = uv.y / max(colH * uOvScaleY, 0.05);
      float pillar = exp(-dx * dx * 1.6) * exp(-dy * dy * 1.4);
      if (isCenter > 0.5 || mod(fi, 2.0) < 0.5) m1 += pillar * (0.75 + isCenter * 0.35);
      else m2 += pillar * 0.85;
    }
    vec4 col = vec4(uOvColor3, uOvAlpha3);
    col = mix(col, vec4(uOvColor2, uOvAlpha2), clamp(m2, 0.0, 1.0));
    col = mix(col, vec4(uOvColor1, uOvAlpha1), clamp(m1, 0.0, 1.0));
    ovSample = col;
  } else if (uOvType < 8.5) {
    // 8:Subwoofer Bass Pulse Rings (Thumping concentric acoustic shockwaves)
    vec2 q = (uv - staticCenter) * vec2(aspect, 1.0) / scale;
    float r = length(q);
    float ringWave = 0.5 + 0.5 * sin(r * 22.0 - animPhase * 5.2);
    ringWave = pow(ringWave, max(uOvSoftness * 2.2, 0.5));
    float env = exp(-r * 1.35);
    t = clamp(ringWave * env + (1.0 - env) * 0.25, 0.0, 1.0);
    ovSample = sampleOverlayRamp(t);
  } else if (uOvType < 9.5) {
    // 9: Dry-Ice Stage Fog & Haze ( turbulent FBM concert floor smoke)
    vec2 q = uv * vec2(2.6 / max(uOvScaleX, 0.2), 1.8 / max(uOvScaleY, 0.2));
    float n1 = fbmStage(q + vec2(animPhase * 0.28, -animPhase * 0.12));
    float n2 = fbmStage(q * 1.7 - vec2(animPhase * 0.22, animPhase * 0.16) + n1 * 1.4);
    float floorMask = smoothstep(0.98, 0.05, uv.y);
    t = clamp(n2 * floorMask * 1.25, 0.0, 1.0);
    ovSample = sampleOverlayRamp(t);
  } else if (uOvType < 10.5) {
    // 10: Laser Fan Matrix (Sharp concert laser sheets fanning from stage horizon)
    vec2 origin = vec2(staticCenter.x, -0.08);
    vec2 d = (uv - origin) * vec2(aspect, 1.0);
    float ang = atan(d.x, max(d.y, 0.001));
    float dist = length(d);
    float fan1 = pow(0.5 + 0.5 * cos(ang * 14.0 + sin(animPhase * 1.3) * 2.5), 8.0);
    float fan2 = pow(0.5 + 0.5 * cos(ang * 9.0 - animPhase * 1.7), 6.0);
    float fade = exp(-dist * 0.65) * smoothstep(0.0, 0.18, uv.y);
    vec4 col = vec4(uOvColor3, uOvAlpha3);
    col = mix(col, vec4(uOvColor1, uOvAlpha1), clamp(fan1 * fade * 1.2, 0.0, 1.0));
    col = mix(col, vec4(uOvColor2, uOvAlpha2), clamp(fan2 * fade * 1.1, 0.0, 1.0));
    ovSample = col;
  } else if (uOvType < 11.5) {
    // 11: Guitar Amp Tube Glow & Harmonic Sine Strings
    float stringGlow = 0.0;
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float yBase = 0.2 + fi * 0.11;
      float wave = sin(uv.x * (6.0 + fi * 1.5) + animPhase * (2.2 + fi * 0.35) + fi) * 0.055 * uOvScaleY;
      float d = abs(uv.y - (yBase + wave));
      stringGlow += exp(-d * 34.0 / max(uOvScaleX, 0.25)) * (0.45 + 0.1 * fi);
    }
    float tubeCore = exp(-length((uv - staticCenter) * vec2(1.2, 1.6)) * 1.8);
    t = clamp(stringGlow * 0.65 + tubeCore * 0.55, 0.0, 1.0);
    ovSample = sampleOverlayRamp(t);
  } else if (uOvType < 12.5) {
    // 12: 30-Songs Medley Equalizer Bars (Live spectrum analyzer columns)
    float barsCount = 24.0;
    float colIdx = floor(uv.x * barsCount);
    float cellX = fract(uv.x * barsCount);
    float barMask = smoothstep(0.08, 0.18, cellX) * smoothstep(0.92, 0.82, cellX);
    float h = 0.18
      + 0.32 * (0.5 + 0.5 * sin(colIdx * 0.65 + animPhase * 3.4))
      + 0.22 * (0.5 + 0.5 * cos(colIdx * 1.35 - animPhase * 4.8));
    h *= uOvScaleY;
    float vGlow = smoothstep(h + 0.18, h - 0.08, uv.y) * barMask;
    vec4 barCol = mix(vec4(uOvColor1, uOvAlpha1), vec4(uOvColor2, uOvAlpha2), clamp(uv.y / max(h, 0.1), 0.0, 1.0));
    ovSample = mix(vec4(uOvColor3, uOvAlpha3), barCol, clamp(vGlow, 0.0, 1.0));
  } else if (uOvType < 13.5) {
    // 13: Vinyl LP Grooves & Iridescent Sheen
    vec2 q = (uv - staticCenter) * vec2(aspect, 1.0) / scale;
    float r = length(q);
    float ang = atan(q.y, q.x);
    float grooves = 0.5 + 0.5 * sin(r * 90.0 - animPhase * 2.0);
    float sheen = pow(0.5 + 0.5 * cos(ang * 2.0 - angleRad), 3.0) * smoothstep(0.06, 0.35, r) * exp(-r * 1.1);
    t = clamp(sheen * 0.82 + grooves * 0.18 * exp(-r * 1.5), 0.0, 1.0);
    ovSample = sampleOverlayRamp(t);
  } else if (uOvType < 14.5) {
    // 14: Dual Follow-Spot Crossbeams (Two sweeping concert follow-spots crossing center stage)
    vec2 srcL = vec2(0.08, 1.05);
    vec2 srcR = vec2(0.92, 1.05);
    vec2 targetL = vec2(0.58 + sin(animPhase * 0.95) * 0.22, 0.15 + cos(animPhase * 0.7) * 0.1);
    vec2 targetR = vec2(0.42 - sin(animPhase * 0.85) * 0.22, 0.15 + sin(animPhase * 0.65) * 0.1);
    vec2 dirL = normalize(targetL - srcL);
    vec2 dirR = normalize(targetR - srcR);
    vec2 pL = uv - srcL;
    vec2 pR = uv - srcR;
    float projL = max(dot(pL, dirL), 0.0);
    float projR = max(dot(pR, dirR), 0.0);
    float perpL = length(pL - dirL * projL);
    float perpR = length(pR - dirR * projR);
    float spotL = exp(-(perpL * perpL) / max(pow(0.04 + projL * 0.18 * uOvScaleX, 2.0), 0.0002));
    float spotR = exp(-(perpR * perpR) / max(pow(0.04 + projR * 0.18 * uOvScaleY, 2.0), 0.0002));
    vec4 col = vec4(uOvColor3, uOvAlpha3);
    col = mix(col, vec4(uOvColor1, uOvAlpha1), clamp(spotL * 0.9, 0.0, 1.0));
    col = mix(col, vec4(uOvColor2, uOvAlpha2), clamp(spotR * 0.9, 0.0, 1.0));
    ovSample = col;
  } else {
    // 15:Encore Pyro & Stage Footlight Uplight
    vec2 q = uv * vec2(3.5, 2.0);
    float flameNoise = fbmStage(vec2(q.x + sin(uv.y * 4.0 + animPhase) * 0.35, q.y - animPhase * 1.4));
    float footlight = exp(-pow(uv.y / max(0.38 * uOvScaleY, 0.05), 1.65));
    float centerBoost = 0.65 + 0.35 * exp(-pow((uv.x - staticCenter.x) * 2.2, 2.0));
    t = clamp((footlight * centerBoost * 0.78) + (flameNoise * footlight * 0.55), 0.0, 1.0);
    ovSample = sampleOverlayRamp(t);
  }

  if (uOvGrain > 0.001) {
    float g = (hash(gl_FragCoord.xy + fract(uTime * 37.0) * 100.0) - 0.5) * uOvGrain;
    ovSample.rgb = clamp(ovSample.rgb + g, 0.0, 1.0);
  }

  vec3 blended = applyBlendMode(baseCol, clamp(ovSample.rgb, 0.0, 1.0), uOvBlendMode);
  float finalAlpha = clamp(ovSample.a * uOvOpacity, 0.0, 1.0);
  return mix(baseCol, blended, finalAlpha);
}

// Evaluates the base scene (vl + yl + architectural grid + under-lens overlay) at any UV
vec3 evalBaseScene(vec2 uv) {
  vec3 bg = mix(uColorBottom, uColorTop, clamp(uv.y, 0.0, 1.0));

  vec2 ovalDrift = vec2(
    sin(uTime * 0.42) * 0.14 + cos(uTime * 0.27) * 0.06,
    sin(uTime * 0.35) * 0.06
  );
  vec2 center = vec2(uOvalCenterX, uOvalCenterY) + ovalDrift + uPointer * vec2(0.08, 0.05);
  vec2 radius = vec2(max(uOvalRadiusX, 0.001), max(uOvalRadiusY, 0.001));
  float dist = length((uv - center) / radius);
  float factor = pow(clamp(1.0 - dist, 0.0, 1.0), max(uOvalFalloff, 0.001))
    * clamp(uOvalOpacity, 0.0, 1.0);

  vec3 col = mix(bg, uColorOval, factor);

  if (uOvPlacement < 0.5) {
    col = compositeOverlayGradient(uv, col);
  }

  return col;
}

vec3 sampleDispersion(vec2 uv, vec2 normalOffset, float mask) {
  vec2 dispersionOffset = normalOffset * uDispersion * (0.35 + mask * 0.65);
  float r = evalBaseScene(uv + dispersionOffset).r;
  float g = evalBaseScene(uv).g;
  float b = evalBaseScene(uv - dispersionOffset).b;
  return vec3(r, g, b);
}

// Stage 1 + Stage 2: Base Scene through Liquid Glass Lens Pass (eB)
vec3 evalLiquidGlassScene(vec2 uv) {
  vec3 baseColor = evalBaseScene(uv);
  if (uLensEnabled < 0.5) {
    return baseColor;
  }

  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float radiusX = uGlassRadius * 1.6;
  float radiusY = uGlassRadius;

  float dx1 = uv.x * aspect;
  float dx2 = (1.0 - uv.x) * aspect;
  float dy1 = uv.y;
  float dy2 = 1.0 - uv.y;

  float offset = uEdgeOffset;
  float vx1 = smoothstep(-offset, radiusX, dx1);
  float vx2 = smoothstep(-offset, radiusX, dx2);
  float vy1 = smoothstep(-offset, radiusY, dy1);
  float vy2 = smoothstep(-offset, radiusY, dy2);

  float centerClean = vx1 * vx2 * vy1 * vy2;
  float mask = 1.0 - centerClean;

  if (mask < 0.0001) {
    return baseColor;
  }

  float m1 = 1.0 - vx1;
  float m2 = 1.0 - vx2;
  float m3 = 1.0 - vy1;
  float m4 = 1.0 - vy2;

  vec2 norm = m1 * vec2(1.0, 0.0) + m2 * vec2(-1.0, 0.0) + m3 * vec2(0.0, 1.0) + m4 * vec2(0.0, -1.0);
  float len = length(norm);
  vec2 n = len > 0.0001 ? norm / len : vec2(0.0);

  vec2 texel = 1.0 / max(uResolution, vec2(1.0));
  float t = mask;
  vec2 flow = -n * sin(t * PI) * uRefraction * 0.015;
  vec2 toCenter = uv - vec2(0.5);
  float r2 = dot(toCenter, toCenter);
  float activeDistortion = uDistortion + uEffectEnergy * 0.2;
  vec2 stretch = toCenter * r2 * activeDistortion;
  vec2 sampleUv = clamp(uv + (flow - stretch) * mask, texel * 2.0, 1.0 - texel * 2.0);

  float dispRadiusX = max(radiusX * 0.5, 0.001);
  float dispRadiusY = max(radiusY * 0.5, 0.001);
  float dispOffset = offset * 0.5;

  float vx1_d = smoothstep(-dispOffset, dispRadiusX, dx1);
  float vx2_d = smoothstep(-dispOffset, dispRadiusX, dx2);
  float vy1_d = smoothstep(-dispOffset, dispRadiusY, dy1);
  float vy2_d = smoothstep(-dispOffset, dispRadiusY, dy2);

  float m1_d = 1.0 - vx1_d;
  float m2_d = 1.0 - vx2_d;
  float m3_d = 1.0 - vy1_d;
  float m4_d = 1.0 - vy2_d;

  float dispersionMask = 1.0 - (vx1_d * vx2_d * vy1_d * vy2_d);

  vec2 dispersionNormalOffset = vec2(
    (1.0 * sin(clamp(dx1 / dispRadiusX, 0.0, 1.0) * PI) * m1_d) + (-1.0 * sin(clamp(dx2 / dispRadiusX, 0.0, 1.0) * PI) * m2_d),
    (1.0 * sin(clamp(dy1 / dispRadiusY, 0.0, 1.0) * PI) * m3_d) + (-1.0 * sin(clamp(dy2 / dispRadiusY, 0.0, 1.0) * PI) * m4_d)
  );

  vec3 refracted = sampleDispersion(sampleUv, dispersionNormalOffset, dispersionMask);
  float sparkle = (hash(gl_FragCoord.xy + 47.0) - 0.5) * uNoise * mask;
  return refracted + sparkle;
}

// Stage 4: Aura Carve Log-Sum-Exp Orbital Blob Field (exact blobField from oB)
float blobField(float phase, float time) {
  const int MAX_BLOBS = 12;
  float count = max(uBlobCount, 1.0);

  float sharpness = mix(6.0, 40.0, clamp(max(uBlobSoftness, 0.05) / 2.0, 0.0, 1.0));
  float maxSample = 0.0;
  float samples[MAX_BLOBS];

  for (int i = 0; i < MAX_BLOBS; i++) {
    float fi = float(i);
    if (fi >= count) {
      samples[i] = 0.0;
      continue;
    }

    float seed = fi * 1.7 + 0.3;
    float drift = time * (1.0 + fi * uBlobSpeedSpread);
    float wander = uBlobWander * sin(time * uBlobWanderSpeed * (1.0 + fi * 0.26) + seed);
    float center = fi / count + drift + wander;
    float d = phase - center;
    d -= floor(d + 0.5);

    float pulse = 1.0 + uBlobPulse * sin(time * uBlobPulseSpeed * (1.0 + fi * 0.24) + seed * 2.3);
    float width = max(uBlobScale * pulse, 0.005);
    float falloff = (d * d) / (width * width);
    float blobSample = exp(-falloff * max(uBlobSoftness, 0.05));

    samples[i] = blobSample;
    maxSample = max(maxSample, blobSample);
  }

  float sumExp = 0.0;
  for (int i = 0; i < MAX_BLOBS; i++) {
    float fi = float(i);
    if (fi >= count) continue;
    sumExp += exp(sharpness * (samples[i] - maxSample));
  }

  float softMax = maxSample + log(sumExp) / sharpness;
  return clamp(softMax, 0.0, 1.0);
}

vec3 palette(float phase) {
  float x = fract(phase) * 4.0;
  float t = fract(x);
  t = t * t * (3.0 - 2.0 * t);

  if (x < 1.0) return mix(uColorA, uColorB, t);
  if (x < 2.0) return mix(uColorB, uColorC, t);
  if (x < 3.0) return mix(uColorC, uColorD, t);
  return mix(uColorD, uColorA, t);
}

void main() {
  vec3 base = evalLiquidGlassScene(vUv);
  if (uSolo > 0.5) {
    base = vec3(0.0);
    if (uOvPlacement < 0.5) {
      base = compositeOverlayGradient(vUv, base);
    }
  }

  vec3 color = base;

  if (uAuraEnabled > 0.5) {
    float pixelRatio = max(uPixelRatio, 0.5);
    float cornerRadius = uInnerCornerRadius * pixelRatio;
    float distanceToFrame = roundedEdgeDistance(vUv, uResolution, cornerRadius);

    float spread = max(uSpread * pixelRatio, 1.0);
    float uncarvedNear = distanceToFrame / spread;
    float uncarvedFar = distanceToFrame / (spread * 1.9);
    float maxProfile = exp(-0.5 * uncarvedNear * uncarvedNear) * 0.72 + exp(-0.5 * uncarvedFar * uncarvedFar) * 0.28;
    vec3 maxTint = max(max(max(uColorA, uColorB), max(uColorC, uColorD)), vec3(0.0));
    float maxLight = max(maxTint.r, max(maxTint.g, maxTint.b)) * maxProfile * 1.04 * max(uIntensity, 0.0) * uLevel;

    if (maxLight > 0.0002) {
      vec2 centered = vUv - 0.5;
      centered.x *= uResolution.x / max(uResolution.y, 1.0);

      float phase = atan(centered.y, centered.x) / TAU + 0.5;
      float drift = uTime * uRotationSpeed;

      float carve = blobField(phase, uTime * uBlobSpeed * TAU) * clamp(uBlobDepth, 0.0, 1.0);
      float carveOffset = carve * clamp(uBlobBite, 0.0, 1.0) * spread * 2.2;
      float carvedDistance = distanceToFrame + carveOffset;
      float nearDistance = carvedDistance / spread;
      float farDistance = carvedDistance / (spread * 1.9);

      float nearGlow = exp(-0.5 * nearDistance * nearDistance);
      float atmosphere = exp(-0.5 * farDistance * farDistance);
      float profile = nearGlow * 0.72 + atmosphere * 0.28;

      float broadWave = sin((phase - drift * 0.35) * TAU * 2.0);
      float shimmer = 0.96 + broadWave * 0.04;

      vec3 tint = palette(phase + drift);
      vec3 light = max(tint, 0.0) * profile * shimmer;
      light = 1.0 - exp(-light * max(uIntensity, 0.0) * uLevel);

      color = 1.0 - (1.0 - clamp(base, 0.0, 1.0)) * (1.0 - light);
    }
  }

  // If overlay is set to Over-Canvas placement (uOvPlacement >= 0.5), composite it on top of everything
  if (uOvPlacement >= 0.5) {
    color = compositeOverlayGradient(vUv, color);
  }

  vec2 ditherCoord = gl_FragCoord.xy + fract(uTime * 60.0) * vec2(37.0, 71.0);
  float dither = (ditherNoise(ditherCoord) - 0.5) / 255.0;

  fragColor = vec4(clamp(color + dither, 0.0, 1.0), 1.0);
}`;

/* ============================================================================
   2. CONFIGURATION TYPES & OFFICIAL EXP.FIDDLE.DIGITAL + OVERLAY PRESETS
   ============================================================================ */

export interface FiddleCanvasConfig {
  // Base Background + Oval Glow + Grid (ot + Ye)
  colorTop: string;
  colorBottom: string;
  colorOval: string;
  ovalCenterX: number;
  ovalCenterY: number;
  ovalRadiusX: number;
  ovalRadiusY: number;
  ovalFalloff: number;
  ovalOpacity: number;
  gridOpacity: number;
  gridCols: number;
  gridRows: number;

  // Overlay Color Gradient Layer
  ovEnabled: boolean;
  ovPlacement: 0 | 1; // 0 = Under Lens & Frame, 1 = Over Entire Canvas
  ovType: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;
  ovBlendMode: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  ovColor1: string;
  ovColor2: string;
  ovColor3: string;
  ovAlpha1: number;
  ovAlpha2: number;
  ovAlpha3: number;
  ovOpacity: number;
  ovAngle: number;
  ovMidpoint: number;
  ovSoftness: number;
  ovCenterX: number;
  ovCenterY: number;
  ovScaleX: number;
  ovScaleY: number;
  ovAnimSpeed: number;
  ovGrain: number;
  ovBlurPx: number;

  // Liquid Glass Lens Pass (Fi)
  lensEnabled: boolean;
  glassRadius: number;
  refraction: number;
  dispersion: number;
  noise: number;
  distortion: number;
  edgeOffset: number;

  // Prismatic Frame & Aura Carve Orbital Blob Pass (ir)
  auraEnabled: boolean;
  solo: boolean;
  intensity: number;
  spread: number;
  innerCornerRadius: number;
  rotationSpeed: number;
  colorA: string;
  colorB: string;
  colorC: string;
  colorD: string;
  blobDepth: number;
  blobBite: number;
  blobCount: number;
  blobScale: number;
  blobSpeed: number;
  blobSpeedSpread: number;
  blobWander: number;
  blobWanderSpeed: number;
  blobPulse: number;
  blobPulseSpeed: number;
  blobSoftness: number;
}

export interface FiddlePresetItem {
  id: string;
  name: string;
  subtitle: string;
  isDarkUi: boolean;
  config: FiddleCanvasConfig;
}

export interface OverlayThemePreset {
  id: string;
  name: string;
  ovType: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;
  ovBlendMode: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  ovColor1: string;
  ovColor2: string;
  ovColor3: string;
  ovAlpha1: number;
  ovAlpha2: number;
  ovAlpha3: number;
  ovOpacity: number;
  ovAngle: number;
}

export const OVERLAY_GRADIENT_PRESETS: readonly OverlayThemePreset[] = [
  {
    id: "jjettas-royal-gold",
    name: "JJettas Royal & Gold",
    ovType: 3,
    ovBlendMode: 5, // Soft Light
    ovColor1: "#4f2bab",
    ovColor2: "#f2c766",
    ovColor3: "#2c1352",
    ovAlpha1: 0.85,
    ovAlpha2: 0.75,
    ovAlpha3: 0.4,
    ovOpacity: 0.68,
    ovAngle: 135,
  },
  {
    id: "violet-nocturne-wash",
    name: "Violet Nocturne",
    ovType: 1,
    ovBlendMode: 3, // Overlay
    ovColor1: "#531161",
    ovColor2: "#394dfe",
    ovColor3: "#ff4f36",
    ovAlpha1: 0.85,
    ovAlpha2: 0.55,
    ovAlpha3: 0.75,
    ovOpacity: 0.65,
    ovAngle: 135,
  },
  {
    id: "cyber-dodge-mesh",
    name: "Cyber Dual Mesh",
    ovType: 3,
    ovBlendMode: 4, // Color Dodge
    ovColor1: "#00f5d4",
    ovColor2: "#ff007f",
    ovColor3: "#1e1b4b",
    ovAlpha1: 0.9,
    ovAlpha2: 0.9,
    ovAlpha3: 0.15,
    ovOpacity: 0.55,
    ovAngle: 45,
  },
  {
    id: "solar-gold-spotlight",
    name: "Solar Gold Spot",
    ovType: 2,
    ovBlendMode: 2, // Screen
    ovColor1: "#f5b942",
    ovColor2: "#ea580c",
    ovColor3: "#090214",
    ovAlpha1: 0.9,
    ovAlpha2: 0.5,
    ovAlpha3: 0.0,
    ovOpacity: 0.7,
    ovAngle: 90,
  },
  {
    id: "conic-prism-wheel",
    name: "Conic Prism Sweep",
    ovType: 4,
    ovBlendMode: 5, // Soft Light
    ovColor1: "#e14435",
    ovColor2: "#00e090",
    ovColor3: "#4526ff",
    ovAlpha1: 0.85,
    ovAlpha2: 0.85,
    ovAlpha3: 0.85,
    ovOpacity: 0.75,
    ovAngle: 0,
  },
  {
    id: "cinematic-vignette",
    name: "Dark Stage Vignette",
    ovType: 5,
    ovBlendMode: 1, // Multiply
    ovColor1: "#ffffff",
    ovColor2: "#3b0764",
    ovColor3: "#05010a",
    ovAlpha1: 0.0,
    ovAlpha2: 0.65,
    ovAlpha3: 0.95,
    ovOpacity: 0.85,
    ovAngle: 0,
  },
  {
    id: "infrared-hardlight",
    name: "Infrared Duotone",
    ovType: 1,
    ovBlendMode: 6, // Hard Light
    ovColor1: "#ff1e56",
    ovColor2: "#7c3aed",
    ovColor3: "#00bbf9",
    ovAlpha1: 0.8,
    ovAlpha2: 0.6,
    ovAlpha3: 0.8,
    ovOpacity: 0.5,
    ovAngle: 160,
  },
];

const DEFAULT_FIDDLE_CONFIG: FiddleCanvasConfig = {
  // Exact ot constants from exp.fiddle.digital
  colorTop: "#c6c1d0",
  colorBottom: "#c6c1d0",
  colorOval: "#394dfe",
  ovalCenterX: 0.5,
  ovalCenterY: 0.02,
  ovalRadiusX: 0.98,
  ovalRadiusY: 0.17,
  ovalFalloff: 1.85,
  ovalOpacity: 0.5,
  gridOpacity: 0,
  gridCols: 14,
  gridRows: 7,

  // Overlay Color Gradient defaults (Animated Dual Mesh so the moving canvas gradient & perimeter Aura Carve are immediately active)
  ovEnabled: true,
  ovPlacement: 0, // Under Lens & Frame so the LiquidGlass lens refracts it & Prismatic Frame glows on top
  ovType: 3,      // Dual-Corner Mesh Pools (roaming animated gradient lobes)
  ovBlendMode: 5, // Soft Light blend mode
  ovColor1: "#394dfe",
  ovColor2: "#ff4f36",
  ovColor3: "#c6c1d0",
  ovAlpha1: 0.55,
  ovAlpha2: 0.45,
  ovAlpha3: 0.0,
  ovOpacity: 0.48,
  ovAngle: 135,
  ovMidpoint: 0.5,
  ovSoftness: 0.85,
  ovCenterX: 0.34,
  ovCenterY: 0.42,
  ovScaleX: 0.72,
  ovScaleY: 0.68,
  ovAnimSpeed: 0.75,
  ovGrain: 0.025,
  ovBlurPx: 0,

  // Exact Fi constants from exp.fiddle.digital LiquidGlassShader (disabled by default so no perimeter border lens surrounds the screen)
  lensEnabled: false,
  glassRadius: 0.35,
  refraction: 1.3,
  dispersion: 0.004,
  noise: 0.005,
  distortion: 0.32,
  edgeOffset: 0.09,

  // Exact ir constants from exp.fiddle.digital PrismaticFramePass (disabled by default so no perimeter border frame surrounds the screen)
  auraEnabled: false,
  solo: false,
  intensity: 2.05,
  spread: 68,
  innerCornerRadius: 220,
  rotationSpeed: 0.14,
  colorA: "#e14435", // 14763093
  colorB: "#00e090", // 57488
  colorC: "#0059e0", // 23008
  colorD: "#4526ff", // 4531967
  blobDepth: 0.88,
  blobBite: 0.65,
  blobCount: 6,
  blobScale: 0.09,
  blobSpeed: 0.045,
  blobSpeedSpread: 0.35,
  blobWander: 0.16,
  blobWanderSpeed: 0.14,
  blobPulse: 0.55,
  blobPulseSpeed: 0.12,
  blobSoftness: 1.0,
};

export const FIDDLE_PRESETS: readonly FiddlePresetItem[] = [
  {
    id: "01-arena-par-truss",
    name: "01 • Arena Par-Can Truss",
    subtitle:
      "5 swaying overhead concert truss beams in royal purple & warm action gold over the Violet Nocturne stage",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#13071d",
      colorBottom: "#210e2a",
      colorOval: "#4f2bab",
      ovalCenterY: 0.08,
      ovalRadiusX: 1.15,
      ovalRadiusY: 0.35,
      ovalOpacity: 0.72,
      ovEnabled: true,
      ovType: 6,
      ovBlendMode: 2, // Screen
      ovColor1: "#f5b942",
      ovColor2: "#9e6de9",
      ovColor3: "#13071d",
      ovAlpha1: 0.85,
      ovAlpha2: 0.8,
      ovAlpha3: 0.0,
      ovOpacity: 0.76,
      ovScaleX: 1.0,
      ovScaleY: 1.0,
      ovAnimSpeed: 0.85,
      ovGrain: 0.03,
    },
  },
  {
    id: "02-five-member-risers",
    name: "02 • 5-Member Stage Risers",
    subtitle:
      "5 vertical band member stage pillars (Frankie, Nick, Adam, Richard, Mark) with a taller lead-vocal center column",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#1a0e30",
      colorBottom: "#2c1352",
      colorOval: "#4f2bab",
      ovalCenterY: 0.05,
      ovalRadiusX: 1.2,
      ovalRadiusY: 0.28,
      ovalOpacity: 0.7,
      ovEnabled: true,
      ovType: 7,
      ovBlendMode: 2, // Screen
      ovColor1: "#f2c766",
      ovColor2: "#9e6de9",
      ovColor3: "#1a0e30",
      ovAlpha1: 0.9,
      ovAlpha2: 0.78,
      ovAlpha3: 0.0,
      ovOpacity: 0.8,
      ovScaleX: 1.05,
      ovScaleY: 1.1,
      ovAnimSpeed: 0.7,
      ovGrain: 0.025,
    },
  },
  {
    id: "03-thirty-songs-medley-eq",
    name: "03 • 30 Songs in 30 Min EQ",
    subtitle:
      "24 live concert spectrum analyzer bars pulsing to 7th Heaven's signature 30-Songs medley",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#12061c",
      colorBottom: "#240d38",
      colorOval: "#531161",
      ovalCenterY: 0.04,
      ovalRadiusX: 1.1,
      ovalRadiusY: 0.3,
      ovalOpacity: 0.65,
      ovEnabled: true,
      ovType: 12,
      ovBlendMode: 2, // Screen
      ovColor1: "#f5b942",
      ovColor2: "#ec4899",
      ovColor3: "#12061c",
      ovAlpha1: 0.92,
      ovAlpha2: 0.85,
      ovAlpha3: 0.0,
      ovOpacity: 0.72,
      ovScaleX: 1.0,
      ovScaleY: 0.95,
      ovAnimSpeed: 0.95,
      ovGrain: 0.03,
    },
  },
  {
    id: "04-subwoofer-bass-drop",
    name: "04 • Subwoofer Bass Drop",
    subtitle:
      "Concentric acoustic shockwave rings radiating from the kick drum & bass rig at center stage",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#140824",
      colorBottom: "#291047",
      colorOval: "#7c3aed",
      ovalCenterY: 0.35,
      ovalRadiusX: 0.85,
      ovalRadiusY: 0.55,
      ovalOpacity: 0.6,
      ovEnabled: true,
      ovType: 8,
      ovBlendMode: 4, // Color Dodge
      ovColor1: "#f5b942",
      ovColor2: "#a855f7",
      ovColor3: "#140824",
      ovAlpha1: 0.85,
      ovAlpha2: 0.7,
      ovAlpha3: 0.1,
      ovOpacity: 0.64,
      ovCenterX: 0.5,
      ovCenterY: 0.42,
      ovScaleX: 0.95,
      ovScaleY: 0.95,
      ovSoftness: 1.25,
      ovAnimSpeed: 0.85,
    },
  },
  {
    id: "05-dry-ice-stage-haze",
    name: "05 • Dry-Ice Stage Fog",
    subtitle:
      "Turbulent FBM dry-ice smoke rolling across the stage floor through purple & warm amber backlights",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#180b26",
      colorBottom: "#391b50",
      colorOval: "#f5b76b",
      ovalCenterY: 0.08,
      ovalRadiusX: 1.15,
      ovalRadiusY: 0.32,
      ovalOpacity: 0.52,
      ovEnabled: true,
      ovType: 9,
      ovBlendMode: 5, // Soft Light
      ovColor1: "#eeeae7",
      ovColor2: "#9e6de9",
      ovColor3: "#391b50",
      ovAlpha1: 0.85,
      ovAlpha2: 0.7,
      ovAlpha3: 0.25,
      ovOpacity: 0.78,
      ovScaleX: 0.85,
      ovScaleY: 0.9,
      ovAnimSpeed: 0.65,
      ovGrain: 0.04,
    },
  },
  {
    id: "06-laser-fan-matrix",
    name: "06 • Tour Laser Fan Matrix",
    subtitle:
      "High-energy concert laser sheets fanning upward from the mainstage horizon",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#0e061a",
      colorBottom: "#1e0c3a",
      colorOval: "#394dfe",
      ovalCenterY: 0.02,
      ovalRadiusX: 1.1,
      ovalRadiusY: 0.26,
      ovalOpacity: 0.68,
      ovEnabled: true,
      ovType: 10,
      ovBlendMode: 2, // Screen
      ovColor1: "#00f5d4",
      ovColor2: "#ff498b",
      ovColor3: "#0e061a",
      ovAlpha1: 0.9,
      ovAlpha2: 0.85,
      ovAlpha3: 0.0,
      ovOpacity: 0.75,
      ovCenterX: 0.5,
      ovAnimSpeed: 0.8,
      ovGrain: 0.025,
    },
  },
  {
    id: "07-tube-amp-overdrive",
    name: "07 • Tube Amp & Guitar Strings",
    subtitle:
      "Warm vacuum-tube amber glow with 6 vibrating harmonic guitar string sine waves",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#1f0d1d",
      colorBottom: "#38132e",
      colorOval: "#ea580c",
      ovalCenterY: 0.22,
      ovalRadiusX: 0.95,
      ovalRadiusY: 0.42,
      ovalOpacity: 0.58,
      ovEnabled: true,
      ovType: 11,
      ovBlendMode: 2, // Screen
      ovColor1: "#ffd27a",
      ovColor2: "#f97316",
      ovColor3: "#1f0d1d",
      ovAlpha1: 0.92,
      ovAlpha2: 0.75,
      ovAlpha3: 0.05,
      ovOpacity: 0.74,
      ovScaleX: 0.9,
      ovScaleY: 1.0,
      ovAnimSpeed: 0.9,
      ovGrain: 0.035,
    },
  },
  {
    id: "08-follow-spot-crossbeams",
    name: "08 • Dual Follow-Spot Crossbeams",
    subtitle:
      "Two arena follow-spotlights sweeping down from the left & right balconies and crossing center stage",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#150924",
      colorBottom: "#2c1352",
      colorOval: "#4f2bab",
      ovalCenterY: 0.12,
      ovalRadiusX: 1.05,
      ovalRadiusY: 0.28,
      ovalOpacity: 0.65,
      ovEnabled: true,
      ovType: 14,
      ovBlendMode: 2, // Screen
      ovColor1: "#f2c766",
      ovColor2: "#a855f7",
      ovColor3: "#150924",
      ovAlpha1: 0.88,
      ovAlpha2: 0.85,
      ovAlpha3: 0.0,
      ovOpacity: 0.78,
      ovScaleX: 1.0,
      ovScaleY: 1.0,
      ovAnimSpeed: 0.75,
    },
  },
  {
    id: "09-encore-pyro-footlights",
    name: "09 • Encore Pyro & Footlights",
    subtitle:
      "Blazing gold & crimson stage-edge pyro flames rising into the nocturnal purple arena sky",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#1c0a24",
      colorBottom: "#3b1031",
      colorOval: "#ff4f36",
      ovalCenterY: 0.04,
      ovalRadiusX: 1.25,
      ovalRadiusY: 0.34,
      ovalOpacity: 0.72,
      ovEnabled: true,
      ovType: 15,
      ovBlendMode: 2, // Screen
      ovColor1: "#fff3b0",
      ovColor2: "#ff4f36",
      ovColor3: "#2c1352",
      ovAlpha1: 0.95,
      ovAlpha2: 0.8,
      ovAlpha3: 0.0,
      ovOpacity: 0.8,
      ovScaleY: 1.15,
      ovAnimSpeed: 0.9,
      ovGrain: 0.03,
    },
  },
  {
    id: "10-vinyl-lp-pressing",
    name: "10 • Vinyl LP Stage Sheen",
    subtitle:
      "Rotating micro-groove vinyl LP record reflection with gold & violet iridescent light bands",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#171220",
      colorBottom: "#251c34",
      colorOval: "#4f2bab",
      ovalCenterY: 0.5,
      ovalRadiusX: 0.8,
      ovalRadiusY: 0.8,
      ovalOpacity: 0.5,
      ovEnabled: true,
      ovType: 13,
      ovBlendMode: 2, // Screen
      ovColor1: "#f2c766",
      ovColor2: "#9e6de9",
      ovColor3: "#171220",
      ovAlpha1: 0.88,
      ovAlpha2: 0.75,
      ovAlpha3: 0.1,
      ovOpacity: 0.74,
      ovCenterX: 0.5,
      ovCenterY: 0.5,
      ovScaleX: 0.95,
      ovScaleY: 0.95,
      ovAnimSpeed: 0.65,
    },
  },
  {
    id: "11-midwest-summer-amphitheater",
    name: "11 • Midwest Summer Fest Sunset",
    subtitle:
      "Midwest Girls in the Summertime twilight sky — warm festival horizon fading into electric violet dusk",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#231145",
      colorBottom: "#6b1d5c",
      colorOval: "#f5b942",
      ovalCenterY: 0.06,
      ovalRadiusX: 1.3,
      ovalRadiusY: 0.38,
      ovalOpacity: 0.76,
      ovEnabled: true,
      ovType: 3, // Dual Mesh
      ovBlendMode: 5, // Soft Light
      ovColor1: "#ff6b4a",
      ovColor2: "#a855f7",
      ovColor3: "#231145",
      ovAlpha1: 0.78,
      ovAlpha2: 0.72,
      ovAlpha3: 0.2,
      ovOpacity: 0.68,
      ovAnimSpeed: 0.6,
    },
  },
  {
    id: "12-chicago-music-cruise",
    name: "12 • Caribbean Rock Cruise Deck",
    subtitle:
      "Open-air night concert on the Caribbean deck — bioluminescent turquoise water & warm stage amber",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#0c1938",
      colorBottom: "#0e3b5e",
      colorOval: "#00e090",
      ovalCenterY: 0.08,
      ovalRadiusX: 1.2,
      ovalRadiusY: 0.32,
      ovalOpacity: 0.62,
      ovEnabled: true,
      ovType: 6, // Arena Truss Beams
      ovBlendMode: 2, // Screen
      ovColor1: "#f5b942",
      ovColor2: "#38bdf8",
      ovColor3: "#0c1938",
      ovAlpha1: 0.82,
      ovAlpha2: 0.78,
      ovAlpha3: 0.0,
      ovOpacity: 0.7,
      ovAnimSpeed: 0.7,
    },
  },
  {
    id: "13-jjettas-royal-stage",
    name: "13 • JJettas Royal Purple & Gold",
    subtitle:
      "Official jjettas.com palette (#2c1352 purple-deep, #4f2bab purple-rich, #9e6de9 lavender & #f2c766 gold)",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#2c1352",
      colorBottom: "#391b50",
      colorOval: "#4f2bab",
      ovalCenterY: 0.14,
      ovalRadiusX: 1.15,
      ovalRadiusY: 0.38,
      ovalOpacity: 0.8,
      ovEnabled: true,
      ovType: 3, // Dual Mesh
      ovBlendMode: 5, // Soft Light
      ovColor1: "#f2c766",
      ovColor2: "#9e6de9",
      ovColor3: "#2c1352",
      ovAlpha1: 0.75,
      ovAlpha2: 0.7,
      ovAlpha3: 0.25,
      ovOpacity: 0.68,
      ovAnimSpeed: 0.75,
    },
  },
  {
    id: "14-uxbert-magenta-cobalt",
    name: "14 • UXBERT Magenta & Cobalt Wave",
    subtitle:
      "Inspired by uxbert.com/en/articles (#ff498b neon pink + #0e36c2 electric cobalt on #0b042a midnight violet)",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#0b042a",
      colorBottom: "#140945",
      colorOval: "#0e36c2",
      ovalCenterY: 0.12,
      ovalRadiusX: 1.15,
      ovalRadiusY: 0.36,
      ovalOpacity: 0.78,
      ovEnabled: true,
      ovType: 9, // Stage Fog
      ovBlendMode: 2, // Screen
      ovColor1: "#ff498b",
      ovColor2: "#0e36c2",
      ovColor3: "#0b042a",
      ovAlpha1: 0.85,
      ovAlpha2: 0.8,
      ovAlpha3: 0.1,
      ovOpacity: 0.72,
      ovAnimSpeed: 0.8,
    },
  },
  {
    id: "15-hard-rock-casino-neon",
    name: "15 • Hard Rock Mainstage Neon",
    subtitle:
      "Electric magenta, ultraviolet & gold conic spotlight wheel spinning over a packed casino arena",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#1b092e",
      colorBottom: "#311052",
      colorOval: "#ec4899",
      ovalCenterY: 0.1,
      ovalRadiusX: 1.1,
      ovalRadiusY: 0.32,
      ovalOpacity: 0.65,
      ovEnabled: true,
      ovType: 4, // Conic Sweep
      ovBlendMode: 5, // Soft Light
      ovColor1: "#f5b942",
      ovColor2: "#ec4899",
      ovColor3: "#6366f1",
      ovAlpha1: 0.85,
      ovAlpha2: 0.8,
      ovAlpha3: 0.85,
      ovOpacity: 0.66,
      ovAnimSpeed: 0.75,
    },
  },
  {
    id: "16-vic-theatre-1993-vault",
    name: "16 • 1993 Vic Theatre Vault",
    subtitle:
      "Warm vintage tungsten theater footlights (#f5b76b) & deep velvet wine (#49193c) from the historic debut era",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#261024",
      colorBottom: "#49193c",
      colorOval: "#f5b76b",
      ovalCenterY: 0.06,
      ovalRadiusX: 1.05,
      ovalRadiusY: 0.34,
      ovalOpacity: 0.68,
      ovEnabled: true,
      ovType: 14, // Dual Follow-Spots
      ovBlendMode: 5, // Soft Light
      ovColor1: "#f5b76b",
      ovColor2: "#d2a8a2",
      ovColor3: "#391b50",
      ovAlpha1: 0.88,
      ovAlpha2: 0.7,
      ovAlpha3: 0.2,
      ovOpacity: 0.74,
      ovGrain: 0.05,
      ovAnimSpeed: 0.55,
    },
  },
  {
    id: "17-drum-solo-strobe",
    name: "17 • Frankie Drum Solo Strobe",
    subtitle:
      "Crimson red & white-gold radial shockwaves timed to a high-tempo percussion solo",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#1f0818",
      colorBottom: "#3d0e26",
      colorOval: "#e14435",
      ovalCenterY: 0.18,
      ovalRadiusX: 1.0,
      ovalRadiusY: 0.38,
      ovalOpacity: 0.72,
      ovEnabled: true,
      ovType: 8, // Subwoofer Bass Rings
      ovBlendMode: 2, // Screen
      ovColor1: "#fff3b0",
      ovColor2: "#e14435",
      ovColor3: "#1f0818",
      ovAlpha1: 0.88,
      ovAlpha2: 0.78,
      ovAlpha3: 0.0,
      ovOpacity: 0.7,
      ovSoftness: 1.4,
      ovAnimSpeed: 1.15,
    },
  },
  {
    id: "18-lead-vocal-center-spot",
    name: "18 • Lead Vocal Center Follow-Spot",
    subtitle:
      "High-contrast warm gold & alabaster radial spotlight illuminating center mic stand over royal plum",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#241136",
      colorBottom: "#391b50",
      colorOval: "#f5b76b",
      ovalCenterY: 0.38,
      ovalRadiusX: 0.65,
      ovalRadiusY: 0.52,
      ovalOpacity: 0.64,
      ovEnabled: true,
      ovType: 2, // Radial Spotlight
      ovBlendMode: 2, // Screen
      ovColor1: "#fffbeb",
      ovColor2: "#f5b76b",
      ovColor3: "#391b50",
      ovAlpha1: 0.82,
      ovAlpha2: 0.55,
      ovAlpha3: 0.0,
      ovOpacity: 0.68,
      ovCenterX: 0.5,
      ovCenterY: 0.45,
      ovScaleX: 0.78,
      ovScaleY: 0.85,
      ovAnimSpeed: 0.5,
    },
  },
  {
    id: "19-billboard-gold-platinum",
    name: "19 • Billboard #1 Gold & Platinum",
    subtitle:
      "Champagne platinum (#eeeae7) & 24k gold (#f2c766) harmonic waves over deep royal purple (#2c1352)",
    isDarkUi: true,
    config: {
      ...DEFAULT_FIDDLE_CONFIG,
      colorTop: "#1e0e38",
      colorBottom: "#2c1352",
      colorOval: "#d4a24a",
      ovalCenterY: 0.1,
      ovalRadiusX: 1.15,
      ovalRadiusY: 0.3,
      ovalOpacity: 0.66,
      ovEnabled: true,
      ovType: 11, // Harmonic Guitar Strings
      ovBlendMode: 2, // Screen
      ovColor1: "#f4efe6",
      ovColor2: "#f2c766",
      ovColor3: "#2c1352",
      ovAlpha1: 0.88,
      ovAlpha2: 0.82,
      ovAlpha3: 0.0,
      ovOpacity: 0.72,
      ovAnimSpeed: 0.75,
    },
  },
  {
    id: "20-fiddle-berry-classic",
    name: "20 • Fiddle Berry Stage Wash",
    subtitle:
      "Original exp.fiddle.digital #c6c1d0 lavender-grey canvas with #394dfe electric cobalt stage horizon",
    isDarkUi: false,
    config: DEFAULT_FIDDLE_CONFIG,
  },
];

function hexToRgbUnit(hex: string): [number, number, number] {
  const clean = hex.replace(/^#/, "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.77, 0.75, 0.81];
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

/* ============================================================================
   3. WEBGL2 FIDDLE CANVAS COMPONENT
   ============================================================================ */

function FiddleWebGLCanvas({
  config,
  isPaused,
}: {
  config: FiddleCanvasConfig;
  isPaused: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef<FiddleCanvasConfig>(config);
  const pausedRef = useRef<boolean>(isPaused);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    let isDisposed = false;
    let rafId: number | null = null;
    let elapsedSec = 0;
    let lastTime = performance.now();
    let dpr = 1;

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    let effectEnergy = 0;

    const onPointerMove = (e: PointerEvent) => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      pointerTarget.x = (e.clientX / w) * 2 - 1;
      pointerTarget.y = 1 - (e.clientY / h) * 2;
      effectEnergy = Math.min(1, effectEnergy + 0.08);
    };

    const onWheel = () => {
      effectEnergy = Math.min(1, effectEnergy + 0.22);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });

    const syncSize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const rawDpr = Math.min(window.devicePixelRatio || 1, 2);
      const maxPixels = 2600000;
      const cap = Math.min(
        1,
        Math.sqrt(maxPixels / Math.max(1, w * h * rawDpr * rawDpr))
      );
      dpr = Math.max(1, rawDpr * cap);
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
        gl.viewport(0, 0, pw, ph);
      }
    };

    syncSize();
    window.addEventListener("resize", syncSize, { passive: true });

    const u = (name: string) => gl.getUniformLocation(program, name);

    const render = (now: number) => {
      if (isDisposed) return;
      const dt = Math.min(0.1, (now - lastTime) * 0.001);
      lastTime = now;

      if (!pausedRef.current) {
        elapsedSec += dt;
      }

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.08;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.08;
      effectEnergy *= Math.pow(0.15, dt);

      const cfg = configRef.current;
      const isMobile = window.innerWidth <= 1024;
      const mobileScale = isMobile ? 0.5 : 1.0;

      gl.useProgram(program);
      gl.uniform2f(u("uResolution"), canvas.width, canvas.height);
      gl.uniform1f(u("uPixelRatio"), dpr);
      gl.uniform1f(u("uTime"), elapsedSec);
      gl.uniform2f(u("uPointer"), pointerCurrent.x, pointerCurrent.y);
      gl.uniform1f(u("uEffectEnergy"), effectEnergy);

      // Stage 1: Base Background + Oval + Grid
      gl.uniform3fv(u("uColorTop"), hexToRgbUnit(cfg.colorTop));
      gl.uniform3fv(u("uColorBottom"), hexToRgbUnit(cfg.colorBottom));
      gl.uniform3fv(u("uColorOval"), hexToRgbUnit(cfg.colorOval));
      gl.uniform1f(u("uOvalCenterX"), cfg.ovalCenterX);
      gl.uniform1f(u("uOvalCenterY"), cfg.ovalCenterY);
      gl.uniform1f(u("uOvalRadiusX"), cfg.ovalRadiusX);
      gl.uniform1f(u("uOvalRadiusY"), cfg.ovalRadiusY);
      gl.uniform1f(u("uOvalFalloff"), cfg.ovalFalloff);
      gl.uniform1f(u("uOvalOpacity"), cfg.ovalOpacity);
      gl.uniform1f(u("uGridOpacity"), cfg.gridOpacity);
      gl.uniform1f(u("uGridCols"), isMobile ? 6 : cfg.gridCols);
      gl.uniform1f(u("uGridRows"), cfg.gridRows);

      // Stage 2: Overlay Color Gradient Layer
      gl.uniform1f(u("uOvEnabled"), cfg.ovEnabled ? 1 : 0);
      gl.uniform1f(u("uOvPlacement"), cfg.ovPlacement);
      gl.uniform1f(u("uOvType"), cfg.ovType);
      gl.uniform1f(u("uOvBlendMode"), cfg.ovBlendMode);
      gl.uniform3fv(u("uOvColor1"), hexToRgbUnit(cfg.ovColor1));
      gl.uniform3fv(u("uOvColor2"), hexToRgbUnit(cfg.ovColor2));
      gl.uniform3fv(u("uOvColor3"), hexToRgbUnit(cfg.ovColor3));
      gl.uniform1f(u("uOvAlpha1"), cfg.ovAlpha1);
      gl.uniform1f(u("uOvAlpha2"), cfg.ovAlpha2);
      gl.uniform1f(u("uOvAlpha3"), cfg.ovAlpha3);
      gl.uniform1f(u("uOvOpacity"), cfg.ovOpacity);
      gl.uniform1f(u("uOvAngle"), cfg.ovAngle);
      gl.uniform1f(u("uOvMidpoint"), cfg.ovMidpoint);
      gl.uniform1f(u("uOvSoftness"), cfg.ovSoftness);
      gl.uniform1f(u("uOvCenterX"), cfg.ovCenterX);
      gl.uniform1f(u("uOvCenterY"), cfg.ovCenterY);
      gl.uniform1f(u("uOvScaleX"), cfg.ovScaleX);
      gl.uniform1f(u("uOvScaleY"), cfg.ovScaleY);
      gl.uniform1f(u("uOvAnimSpeed"), cfg.ovAnimSpeed);
      gl.uniform1f(u("uOvGrain"), cfg.ovGrain);

      // Stage 3: Liquid Glass Lens Pass
      gl.uniform1f(u("uLensEnabled"), cfg.lensEnabled ? 1 : 0);
      gl.uniform1f(u("uGlassRadius"), cfg.glassRadius * mobileScale);
      gl.uniform1f(u("uRefraction"), cfg.refraction * mobileScale);
      gl.uniform1f(u("uDispersion"), cfg.dispersion * mobileScale);
      gl.uniform1f(u("uNoise"), cfg.noise * mobileScale);
      gl.uniform1f(u("uDistortion"), cfg.distortion * mobileScale);
      gl.uniform1f(u("uEdgeOffset"), cfg.edgeOffset * mobileScale);

      // Stage 4: Prismatic Frame & Aura Carve Orbital Blob Pass
      gl.uniform1f(u("uAuraEnabled"), cfg.auraEnabled ? 1 : 0);
      gl.uniform1f(u("uSolo"), cfg.solo ? 1 : 0);
      gl.uniform1f(u("uLevel"), 1.0);
      gl.uniform1f(u("uIntensity"), cfg.intensity * mobileScale);
      gl.uniform1f(u("uSpread"), cfg.spread * mobileScale);
      gl.uniform1f(u("uInnerCornerRadius"), cfg.innerCornerRadius);
      gl.uniform1f(u("uRotationSpeed"), cfg.rotationSpeed);
      gl.uniform3fv(u("uColorA"), hexToRgbUnit(cfg.colorA));
      gl.uniform3fv(u("uColorB"), hexToRgbUnit(cfg.colorB));
      gl.uniform3fv(u("uColorC"), hexToRgbUnit(cfg.colorC));
      gl.uniform3fv(u("uColorD"), hexToRgbUnit(cfg.colorD));
      gl.uniform1f(u("uBlobDepth"), cfg.blobDepth * mobileScale);
      gl.uniform1f(u("uBlobBite"), cfg.blobBite * mobileScale);
      gl.uniform1f(u("uBlobCount"), cfg.blobCount);
      gl.uniform1f(u("uBlobScale"), cfg.blobScale);
      gl.uniform1f(u("uBlobSpeed"), cfg.blobSpeed);
      gl.uniform1f(u("uBlobSpeedSpread"), cfg.blobSpeedSpread);
      gl.uniform1f(u("uBlobWander"), cfg.blobWander * mobileScale);
      gl.uniform1f(u("uBlobWanderSpeed"), cfg.blobWanderSpeed);
      gl.uniform1f(u("uBlobPulse"), cfg.blobPulse * mobileScale);
      gl.uniform1f(u("uBlobPulseSpeed"), cfg.blobPulseSpeed);
      gl.uniform1f(u("uBlobSoftness"), cfg.blobSoftness);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      isDisposed = true;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", syncSize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (posBuffer) gl.deleteBuffer(posBuffer);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.webglCanvas} />;
}

/* ============================================================================
   4. MAIN EXP.FIDDLE.DIGITAL CANVAS GRADIENT PAGE
   ============================================================================ */

const OVERLAY_BLEND_LABELS: readonly { id: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7; label: string }[] = [
  { id: 0, label: "Normal" },
  { id: 1, label: "Multiply" },
  { id: 2, label: "Screen" },
  { id: 3, label: "Overlay" },
  { id: 4, label: "Color Dodge" },
  { id: 5, label: "Soft Light" },
  { id: 6, label: "Hard Light" },
  { id: 7, label: "Difference" },
];

const OVERLAY_TYPE_LABELS: readonly {
  id: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;
  label: string;
}[] = [
  { id: 1, label: "Linear Wash" },
  { id: 2, label: "Radial Spot" },
  { id: 3, label: "Dual Mesh" },
  { id: 4, label: "Conic Wheel" },
  { id: 5, label: "Stage Vignette" },
  { id: 6, label: "Truss Beams" },
  { id: 7, label: "5-Member Risers" },
  { id: 8, label: "Bass Rings" },
  { id: 9, label: "Dry-Ice Fog" },
  { id: 10, label: "Laser Fan" },
  { id: 11, label: "Amp Strings" },
  { id: 12, label: "Medley EQ" },
  { id: 13, label: "Vinyl Sheen" },
  { id: 14, label: "Cross Spots" },
  { id: 15, label: "Encore Pyro" },
];

export default function FiddleGradientClient() {
  const [activePresetId, setActivePresetId] = useState<string>(
    FIDDLE_PRESETS[0].id
  );
  const [config, setConfig] = useState<FiddleCanvasConfig>(
    FIDDLE_PRESETS[0].config
  );
  const [isDarkUi, setIsDarkUi] = useState<boolean>(
    FIDDLE_PRESETS[0].isDarkUi
  );
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<
    "overlay" | "oval" | "aura" | "carve" | "lens"
  >("overlay");
  const [copied, setCopied] = useState<boolean>(false);

  const selectPreset = useCallback((preset: FiddlePresetItem) => {
    setActivePresetId(preset.id);
    setConfig({ ...preset.config });
    setIsDarkUi(preset.isDarkUi);
  }, []);

  const applyOverlayPreset = useCallback((ov: OverlayThemePreset) => {
    setConfig((prev) => ({
      ...prev,
      ovEnabled: true,
      ovType: ov.ovType,
      ovBlendMode: ov.ovBlendMode,
      ovColor1: ov.ovColor1,
      ovColor2: ov.ovColor2,
      ovColor3: ov.ovColor3,
      ovAlpha1: ov.ovAlpha1,
      ovAlpha2: ov.ovAlpha2,
      ovAlpha3: ov.ovAlpha3,
      ovOpacity: ov.ovOpacity,
      ovAngle: ov.ovAngle,
    }));
  }, []);

  const handleCopyConfig = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }, [config]);

  const previewStripVars = {
    "--ov-c1": config.ovColor1,
    "--ov-c2": config.ovColor2,
    "--ov-c3": config.ovColor3,
  } as React.CSSProperties;

  return (
    <main
      id="fiddle-exp-page"
      className={`${styles.pageRoot} ${
        isDarkUi || config.solo ? styles.pageRootDark : ""
      }`}
    >
      {/* FIXED FULL-VIEWPORT WEBGL2 CANVAS GRADIENT LAYER */}
      <div className={styles.canvasLayer} aria-hidden="true">
        <FiddleWebGLCanvas config={config} isPaused={isPaused} />
      </div>

      {config.ovEnabled && config.ovBlurPx > 0 && (
        <div
          aria-hidden="true"
          style={{ "--ov-blur": `${config.ovBlurPx}px` } as React.CSSProperties}
          className={styles.cssBackdropBlurLayer}
        />
      )}

      {/* FLOATING INTERACTIVE SHADER TUNER (<aside>) */}
      <aside
        aria-label="Fiddle Digital Canvas Gradient Tuner"
        className={styles.inspectorAside}
      >
        <div className="flex items-center justify-between gap-2 p-4">
          <div className="flex items-center gap-2 font-mono text-caption font-bold uppercase text-white">
            <SlidersHorizontal className="size-4 text-action" />
            <span>Fiddle.Digital Shader Studio</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "Resume animation" : "Pause animation"}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
            >
              {isPaused ? (
                <Play className="size-3.5" />
              ) : (
                <Pause className="size-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={handleCopyConfig}
              aria-label="Copy JSON configuration"
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
            >
              {copied ? (
                <Check className="size-3.5 text-emerald-400" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => selectPreset(FIDDLE_PRESETS[0])}
              aria-label="Reset to default exp.fiddle.digital config"
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
            >
              <RotateCcw className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setInspectorOpen((o) => !o)}
              aria-label={inspectorOpen ? "Collapse tuner" : "Expand tuner"}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
            >
              {inspectorOpen ? (
                <ChevronDown className="size-4" />
              ) : (
                <ChevronUp className="size-4" />
              )}
            </button>
          </div>
        </div>

        {inspectorOpen && (
          <div className={styles.inspectorBody}>
            {/* 20 Band & Stage Canvas Preset Switcher inside the Studio Panel */}
            <div className="mb-3">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-caption uppercase text-white/60">
                  20 Live Band &amp; Stage Setups
                </span>
                <span className="font-mono text-caption text-action">
                  {FIDDLE_PRESETS.findIndex((p) => p.id === activePresetId) + 1}{" "}
                  / {FIDDLE_PRESETS.length}
                </span>
              </div>
              <div className="grid max-h-52 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                {FIDDLE_PRESETS.map((preset) => {
                  const isSelected = preset.id === activePresetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => selectPreset(preset)}
                      aria-pressed={isSelected}
                      title={preset.subtitle}
                      className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-caption transition-colors ${
                        isSelected
                          ? "border-white bg-white/20 text-white"
                          : "border-white/10 bg-white/5 text-white/75 hover:border-white/30 hover:text-white"
                      }`}
                    >
                      <span className="truncate pr-1">{preset.name}</span>
                      <span className={styles.swatchCluster} aria-hidden="true">
                        {[
                          { slot: "s1", hex: preset.config.colorBottom },
                          { slot: "s2", hex: preset.config.colorOval },
                          { slot: "s3", hex: preset.config.ovColor1 },
                          { slot: "s4", hex: preset.config.ovColor2 },
                        ].map((item) => (
                          <span
                            key={`${preset.id}-${item.slot}`}
                            style={{ "--dot-color": item.hex } as React.CSSProperties}
                            className={styles.swatchDot}
                          />
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            {/* STUDIO TABS (5 Tabs including Overlay Gradient) */}
            <div className="mb-4 grid grid-cols-5 gap-1 rounded-xl bg-white/5 p-1 font-mono text-caption">
              <button
                type="button"
                onClick={() => setActiveTab("overlay")}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  activeTab === "overlay"
                    ? "bg-white/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Blend className="size-3" />
                <span>Overlay</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("oval")}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  activeTab === "oval"
                    ? "bg-white/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Palette className="size-3" />
                <span>Oval</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("aura")}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  activeTab === "aura"
                    ? "bg-white/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Sparkles className="size-3" />
                <span>Frame</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("carve")}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  activeTab === "carve"
                    ? "bg-white/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <SlidersHorizontal className="size-3" />
                <span>Carve</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("lens")}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  activeTab === "lens"
                    ? "bg-white/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Layers className="size-3" />
                <span>Lens</span>
              </button>
            </div>

            {/* TAB 0: OVERLAY COLOR GRADIENT CONTROLS */}
            {activeTab === "overlay" && (
              <div className="flex flex-col gap-3 text-caption">
                <div className="flex items-center justify-between">
                  <span id="lbl-ov-enabled" className="font-semibold text-white">
                    Overlay Color Gradient Enabled
                  </span>
                  <Toggle
                    size="sm"
                    checked={config.ovEnabled}
                    onChange={(v) =>
                      setConfig((prev) => ({ ...prev, ovEnabled: v }))
                    }
                    hideLabel
                    aria-labelledby="lbl-ov-enabled"
                  />
                </div>

                <div
                  style={previewStripVars}
                  className={styles.overlayPreviewStrip}
                />

                {/* 6 One-Click Overlay Gradient Presets */}
                <div>
                  <span className="mb-1.5 block font-mono uppercase text-white/60">
                    Overlay Color Presets
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {OVERLAY_GRADIENT_PRESETS.map((ov) => (
                      <button
                        key={ov.id}
                        type="button"
                        onClick={() => applyOverlayPreset(ov)}
                        className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-left text-white/85 hover:border-white/35 hover:bg-white/10"
                      >
                        <span className="truncate pr-1">{ov.name}</span>
                        <span className={styles.swatchCluster}>
                          {[ov.ovColor1, ov.ovColor2, ov.ovColor3].map(
                            (hex, idx) => (
                              <span
                                key={`${ov.id}-${hex}-${idx}`}
                                style={{ "--dot-color": hex } as React.CSSProperties}
                                className={styles.swatchDot}
                              />
                            )
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Placement Order: Under Lens & Frame vs Over Entire Canvas */}
                <div>
                  <span className="mb-1.5 block font-mono uppercase text-white/60">
                    Layer Placement
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({ ...prev, ovPlacement: 0 }))
                      }
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-center font-mono transition-colors ${
                        config.ovPlacement === 0
                          ? "border-white bg-white/20 text-white"
                          : "border-white/10 bg-white/5 text-white/70 hover:text-white"
                      }`}
                    >
                      Under Glass Lens
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({ ...prev, ovPlacement: 1 }))
                      }
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-center font-mono transition-colors ${
                        config.ovPlacement === 1
                          ? "border-white bg-white/20 text-white"
                          : "border-white/10 bg-white/5 text-white/70 hover:text-white"
                      }`}
                    >
                      Over Full Canvas
                    </button>
                  </div>
                </div>

                {/* 5 Overlay Gradient Shapes */}
                <div>
                  <span className="mb-1.5 block font-mono uppercase text-white/60">
                    Gradient Geometry
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {OVERLAY_TYPE_LABELS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, ovType: t.id }))
                        }
                        className={`cursor-pointer rounded-lg border px-2 py-1 text-center font-mono transition-colors ${
                          config.ovType === t.id
                            ? "border-white bg-white/20 text-white"
                            : "border-white/10 bg-white/5 text-white/70 hover:text-white"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 8 Overlay Blend Modes */}
                <div>
                  <span className="mb-1.5 block font-mono uppercase text-white/60">
                    Blend Mode
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {OVERLAY_BLEND_LABELS.map((bm) => (
                      <button
                        key={bm.id}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, ovBlendMode: bm.id }))
                        }
                        className={`cursor-pointer rounded-lg border px-1.5 py-1 text-center font-mono transition-colors ${
                          config.ovBlendMode === bm.id
                            ? "border-white bg-white/20 text-white"
                            : "border-white/10 bg-white/5 text-white/70 hover:text-white"
                        }`}
                      >
                        {bm.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3 Color Stops + Per-Stop Alpha Sliders */}
                <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3">
                  <span className="font-mono uppercase text-white/60">
                    Overlay Color Stops &amp; Stop Opacity
                  </span>

                  {/* Stop 1 */}
                  <div className="flex flex-col gap-1 rounded-xl border border-white/10 bg-white/5 p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-white/85">
                        Stop 1 ({Math.round(config.ovAlpha1 * 100)}% alpha)
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-white/60">
                          {config.ovColor1}
                        </span>
                        <input
                          type="color"
                          value={config.ovColor1}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              ovColor1: e.target.value,
                            }))
                          }
                          className={styles.colorInputSwatch}
                        />
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={config.ovAlpha1}
                      aria-label="Stop 1 alpha"
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ovAlpha1: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </div>

                  {/* Stop 2 */}
                  <div className="flex flex-col gap-1 rounded-xl border border-white/10 bg-white/5 p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-white/85">
                        Stop 2 Mid ({Math.round(config.ovAlpha2 * 100)}% alpha)
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-white/60">
                          {config.ovColor2}
                        </span>
                        <input
                          type="color"
                          value={config.ovColor2}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              ovColor2: e.target.value,
                            }))
                          }
                          className={styles.colorInputSwatch}
                        />
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={config.ovAlpha2}
                      aria-label="Stop 2 alpha"
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ovAlpha2: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </div>

                  {/* Stop 3 */}
                  <div className="flex flex-col gap-1 rounded-xl border border-white/10 bg-white/5 p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-white/85">
                        Stop 3 End ({Math.round(config.ovAlpha3 * 100)}% alpha)
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-white/60">
                          {config.ovColor3}
                        </span>
                        <input
                          type="color"
                          value={config.ovColor3}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              ovColor3: e.target.value,
                            }))
                          }
                          className={styles.colorInputSwatch}
                        />
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={config.ovAlpha3}
                      aria-label="Stop 3 alpha"
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ovAlpha3: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </div>
                </div>

                {/* Master Opacity, Angle, Midpoint, Softness, Center, Scale, Motion & Grain */}
                <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3">
                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Master Overlay Opacity</span>
                      <span>{Math.round(config.ovOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={config.ovOpacity}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ovOpacity: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Gradient Angle</span>
                      <span>{config.ovAngle}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={1}
                      value={config.ovAngle}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ovAngle: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <div className="flex justify-between font-mono text-white/75">
                        <span>Midpoint</span>
                        <span>{config.ovMidpoint.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.1}
                        max={0.9}
                        step={0.01}
                        value={config.ovMidpoint}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            ovMidpoint: parseFloat(e.target.value),
                          }))
                        }
                        className="w-full cursor-pointer accent-blue-500"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <div className="flex justify-between font-mono text-white/75">
                        <span>Feather Curve</span>
                        <span>{config.ovSoftness.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.2}
                        max={3}
                        step={0.05}
                        value={config.ovSoftness}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            ovSoftness: parseFloat(e.target.value),
                          }))
                        }
                        className="w-full cursor-pointer accent-blue-500"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <div className="flex justify-between font-mono text-white/75">
                        <span>Center X</span>
                        <span>{config.ovCenterX.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={-0.2}
                        max={1.2}
                        step={0.01}
                        value={config.ovCenterX}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            ovCenterX: parseFloat(e.target.value),
                          }))
                        }
                        className="w-full cursor-pointer accent-blue-500"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <div className="flex justify-between font-mono text-white/75">
                        <span>Center Y</span>
                        <span>{config.ovCenterY.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={-0.2}
                        max={1.2}
                        step={0.01}
                        value={config.ovCenterY}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            ovCenterY: parseFloat(e.target.value),
                          }))
                        }
                        className="w-full cursor-pointer accent-blue-500"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <div className="flex justify-between font-mono text-white/75">
                        <span>Scale X</span>
                        <span>{config.ovScaleX.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.2}
                        max={2.5}
                        step={0.02}
                        value={config.ovScaleX}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            ovScaleX: parseFloat(e.target.value),
                          }))
                        }
                        className="w-full cursor-pointer accent-blue-500"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <div className="flex justify-between font-mono text-white/75">
                        <span>Scale Y</span>
                        <span>{config.ovScaleY.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0.2}
                        max={2.5}
                        step={0.02}
                        value={config.ovScaleY}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            ovScaleY: parseFloat(e.target.value),
                          }))
                        }
                        className="w-full cursor-pointer accent-blue-500"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <div className="flex justify-between font-mono text-white/75">
                        <span>Drift Speed</span>
                        <span>{config.ovAnimSpeed.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={2}
                        step={0.05}
                        value={config.ovAnimSpeed}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            ovAnimSpeed: parseFloat(e.target.value),
                          }))
                        }
                        className="w-full cursor-pointer accent-blue-500"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <div className="flex justify-between font-mono text-white/75">
                        <span>Film Grain</span>
                        <span>{config.ovGrain.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={0.35}
                        step={0.01}
                        value={config.ovGrain}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            ovGrain: parseFloat(e.target.value),
                          }))
                        }
                        className="w-full cursor-pointer accent-blue-500"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Backdrop Blur</span>
                      <span>{config.ovBlurPx}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={36}
                      step={1}
                      value={config.ovBlurPx}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ovBlurPx: parseInt(e.target.value, 10),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* TAB 1: BACKGROUND & HORIZONTAL OVAL GRADIENT (ot) */}
            {activeTab === "oval" && (
              <div className="flex flex-col gap-3 text-caption">
                <label className="flex items-center justify-between gap-2">
                  <span className="text-white/80">Base Top (colorTop)</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-white/60">
                      {config.colorTop}
                    </span>
                    <input
                      type="color"
                      value={config.colorTop}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          colorTop: e.target.value,
                        }))
                      }
                      className={styles.colorInputSwatch}
                    />
                  </div>
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="text-white/80">
                    Base Bottom (colorBottom)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-white/60">
                      {config.colorBottom}
                    </span>
                    <input
                      type="color"
                      value={config.colorBottom}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          colorBottom: e.target.value,
                        }))
                      }
                      className={styles.colorInputSwatch}
                    />
                  </div>
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="text-white/80">Oval Color (colorOval)</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-white/60">
                      {config.colorOval}
                    </span>
                    <input
                      type="color"
                      value={config.colorOval}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          colorOval: e.target.value,
                        }))
                      }
                      className={styles.colorInputSwatch}
                    />
                  </div>
                </label>

                <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Oval X</span>
                      <span>{config.ovalCenterX.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={-0.5}
                      max={1.5}
                      step={0.01}
                      value={config.ovalCenterX}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ovalCenterX: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Oval Y</span>
                      <span>{config.ovalCenterY.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={-0.5}
                      max={1.5}
                      step={0.01}
                      value={config.ovalCenterY}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ovalCenterY: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Oval Radius X</span>
                      <span>{config.ovalRadiusX.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={2.5}
                      step={0.01}
                      value={config.ovalRadiusX}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ovalRadiusX: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Oval Radius Y</span>
                      <span>{config.ovalRadiusY.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={2.0}
                      step={0.01}
                      value={config.ovalRadiusY}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ovalRadiusY: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Oval Softness (Falloff)</span>
                    <span>{config.ovalFalloff.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={5}
                    step={0.05}
                    value={config.ovalFalloff}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        ovalFalloff: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Oval Opacity</span>
                    <span>{config.ovalOpacity.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={config.ovalOpacity}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        ovalOpacity: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>
              </div>
            )}

            {/* TAB 2: PRISMATIC FRAME (ir) */}
            {activeTab === "aura" && (
              <div className="flex flex-col gap-3 text-caption">
                <div className="flex items-center justify-between">
                  <span id="lbl-aura-en" className="text-white/80">
                    Prismatic Frame Enabled
                  </span>
                  <Toggle
                    size="sm"
                    checked={config.auraEnabled}
                    onChange={(v) =>
                      setConfig((prev) => ({ ...prev, auraEnabled: v }))
                    }
                    hideLabel
                    aria-labelledby="lbl-aura-en"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span id="lbl-solo-en" className="text-white/80">
                    Solo Mode (Black Bg)
                  </span>
                  <Toggle
                    size="sm"
                    checked={config.solo}
                    onChange={(v) =>
                      setConfig((prev) => ({ ...prev, solo: v }))
                    }
                    hideLabel
                    aria-labelledby="lbl-solo-en"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                  {(
                    [
                      { key: "colorA", label: "Color A" },
                      { key: "colorB", label: "Color B" },
                      { key: "colorC", label: "Color C" },
                      { key: "colorD", label: "Color D" },
                    ] as const
                  ).map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5"
                    >
                      <span className="text-white/80">{item.label}</span>
                      <input
                        type="color"
                        value={config[item.key]}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            [item.key]: e.target.value,
                          }))
                        }
                        className={styles.colorInputSwatch}
                      />
                    </label>
                  ))}
                </div>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Intensity</span>
                    <span>{config.intensity.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={3}
                    step={0.02}
                    value={config.intensity}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        intensity: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Glow Spread (px)</span>
                    <span>{config.spread}px</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={160}
                    step={1}
                    value={config.spread}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        spread: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Inner Corner Radius (px)</span>
                    <span>{config.innerCornerRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={320}
                    step={2}
                    value={config.innerCornerRadius}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        innerCornerRadius: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Color Rotations (/s)</span>
                    <span>{config.rotationSpeed.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min={-0.25}
                    max={0.25}
                    step={0.005}
                    value={config.rotationSpeed}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        rotationSpeed: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>
              </div>
            )}

            {/* TAB 3: AURA CARVE ORBITAL BLOBS (blobField) */}
            {activeTab === "carve" && (
              <div className="flex flex-col gap-3 text-caption">
                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Carve Depth (blobDepth)</span>
                    <span>{config.blobDepth.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={config.blobDepth}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        blobDepth: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Carve Bite (blobBite)</span>
                    <span>{config.blobBite.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={config.blobBite}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        blobBite: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Blob Count (1–12)</span>
                    <span>{config.blobCount}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    step={1}
                    value={config.blobCount}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        blobCount: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Blob Width (blobScale)</span>
                    <span>{config.blobScale.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.01}
                    max={0.3}
                    step={0.005}
                    value={config.blobScale}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        blobScale: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Edge Softness (blobSoftness)</span>
                    <span>{config.blobSoftness.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={4}
                    step={0.05}
                    value={config.blobSoftness}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        blobSoftness: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Orbit Speed (blobSpeed)</span>
                    <span>{config.blobSpeed.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min={-0.15}
                    max={0.15}
                    step={0.002}
                    value={config.blobSpeed}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        blobSpeed: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Wander Amount (blobWander)</span>
                    <span>{config.blobWander.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.5}
                    step={0.005}
                    value={config.blobWander}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        blobWander: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>
              </div>
            )}

            {/* TAB 4: LIQUID GLASS LENS PASS (Fi) */}
            {activeTab === "lens" && (
              <div className="flex flex-col gap-3 text-caption">
                <div className="flex items-center justify-between">
                  <span id="lbl-lens-en" className="text-white/80">
                    LiquidGlass Lens Pass Enabled
                  </span>
                  <Toggle
                    size="sm"
                    checked={config.lensEnabled}
                    onChange={(v) =>
                      setConfig((prev) => ({ ...prev, lensEnabled: v }))
                    }
                    hideLabel
                    aria-labelledby="lbl-lens-en"
                  />
                </div>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Glass Radius</span>
                    <span>{config.glassRadius.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={1.2}
                    step={0.01}
                    value={config.glassRadius}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        glassRadius: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Refraction</span>
                    <span>{config.refraction.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={5}
                    step={0.05}
                    value={config.refraction}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        refraction: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Barrel Distortion</span>
                    <span>{config.distortion.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.02}
                    value={config.distortion}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        distortion: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Chromatic Dispersion</span>
                    <span>{config.dispersion.toFixed(4)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.025}
                    step={0.0005}
                    value={config.dispersion}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        dispersion: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Edge Offset</span>
                    <span>{config.edgeOffset.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.5}
                    step={0.01}
                    value={config.edgeOffset}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        edgeOffset: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </label>

                <div className="pt-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={() => selectPreset(FIDDLE_PRESETS[0])}
                  >
                    Restore Fiddle Defaults
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </main>
  );
}
