"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Palette,
  Layers,
  Sparkles,
  Copy,
  Check,
  Play,
  Pause,
} from "lucide-react";
import Toggle from "@/components/Toggle";
import styles from "./MelonGradient.module.css";

/* ============================================================================
   1. MULTI-MODE WEBGL2 VERTEX & FRAGMENT SHADER (10 DISTINCT CANVAS SETUPS)
   ============================================================================ */

const VERTEX_SHADER_SOURCE = `#version 300 es
precision mediump float;

layout(location = 0) in vec4 a_position;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_imageAspectRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

out vec2 v_objectUV;
out vec2 v_objectBoxSize;
out vec2 v_responsiveUV;
out vec2 v_responsiveBoxGivenSize;
out vec2 v_patternUV;
out vec2 v_patternBoxSize;
out vec2 v_imageUV;

vec3 getBoxSize(float boxRatio, vec2 givenBoxSize) {
  vec2 box = vec2(0.);
  box.x = boxRatio * min(givenBoxSize.x / boxRatio, givenBoxSize.y);
  float noFitBoxWidth = box.x;
  if (u_fit == 1.) {
    box.x = boxRatio * min(u_resolution.x / boxRatio, u_resolution.y);
  } else if (u_fit == 2.) {
    box.x = boxRatio * max(u_resolution.x / boxRatio, u_resolution.y);
  }
  box.y = box.x / boxRatio;
  return vec3(box, noFitBoxWidth);
}

void main() {
  gl_Position = a_position;

  vec2 uv = gl_Position.xy * .5;
  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  vec2 givenBoxSize = vec2(u_worldWidth, u_worldHeight);
  givenBoxSize = max(givenBoxSize, vec2(1.)) * u_pixelRatio;
  float r = u_rotation * 3.14159265358979323846 / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);

  float fixedRatio = 1.;
  vec2 fixedRatioBoxGivenSize = vec2(
    (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
    (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );

  v_objectBoxSize = getBoxSize(fixedRatio, fixedRatioBoxGivenSize).xy;
  vec2 objectWorldScale = u_resolution.xy / v_objectBoxSize;

  v_objectUV = uv;
  v_objectUV *= objectWorldScale;
  v_objectUV += boxOrigin * (objectWorldScale - 1.);
  v_objectUV += graphicOffset;
  v_objectUV /= u_scale;
  v_objectUV = graphicRotation * v_objectUV;

  v_responsiveBoxGivenSize = vec2(
    (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
    (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  float responsiveRatio = v_responsiveBoxGivenSize.x / v_responsiveBoxGivenSize.y;
  vec2 responsiveBoxSize = getBoxSize(responsiveRatio, v_responsiveBoxGivenSize).xy;
  vec2 responsiveBoxScale = u_resolution.xy / responsiveBoxSize;

  v_responsiveUV = uv;
  v_responsiveUV *= responsiveBoxScale;
  v_responsiveUV += boxOrigin * (responsiveBoxScale - 1.);
  v_responsiveUV += graphicOffset;
  v_responsiveUV /= u_scale;
  v_responsiveUV.x *= responsiveRatio;
  v_responsiveUV = graphicRotation * v_responsiveUV;
  v_responsiveUV.x /= responsiveRatio;

  float patternBoxRatio = givenBoxSize.x / givenBoxSize.y;
  vec2 patternBoxGivenSize = vec2(
    (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
    (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  patternBoxRatio = patternBoxGivenSize.x / patternBoxGivenSize.y;

  vec3 boxSizeData = getBoxSize(patternBoxRatio, patternBoxGivenSize);
  v_patternBoxSize = boxSizeData.xy;
  float patternBoxNoFitBoxWidth = boxSizeData.z;
  vec2 patternBoxScale = u_resolution.xy / v_patternBoxSize;

  v_patternUV = uv;
  v_patternUV += graphicOffset / patternBoxScale;
  v_patternUV += boxOrigin;
  v_patternUV -= boxOrigin / patternBoxScale;
  v_patternUV *= u_resolution.xy;
  v_patternUV /= u_pixelRatio;
  if (u_fit > 0.) {
    v_patternUV *= (patternBoxNoFitBoxWidth / v_patternBoxSize.x);
  }
  v_patternUV /= u_scale;
  v_patternUV = graphicRotation * v_patternUV;
  v_patternUV += boxOrigin / patternBoxScale;
  v_patternUV -= boxOrigin;
  v_patternUV *= .01;

  vec2 imageBoxSize;
  if (u_fit == 1.) {
    imageBoxSize.x = min(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else if (u_fit == 2.) {
    imageBoxSize.x = max(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else {
    imageBoxSize.x = min(10.0, 10.0 / u_imageAspectRatio * u_imageAspectRatio);
  }
  imageBoxSize.y = imageBoxSize.x / u_imageAspectRatio;
  vec2 imageBoxScale = u_resolution.xy / imageBoxSize;

  v_imageUV = uv;
  v_imageUV *= imageBoxScale;
  v_imageUV += boxOrigin * (imageBoxScale - 1.);
  v_imageUV += graphicOffset;
  v_imageUV /= u_scale;
  v_imageUV.x *= u_imageAspectRatio;
  v_imageUV = graphicRotation * v_imageUV;
  v_imageUV.x /= u_imageAspectRatio;

  v_imageUV += .5;
  v_imageUV.y = 1. - v_imageUV.y;
}`;

const FRAGMENT_SHADER_SOURCE = `#version 300 es
precision highp float;

uniform highp float u_time;
uniform highp vec2 u_resolution;
uniform highp float u_pixelRatio;

uniform sampler2D u_noiseTexture;

uniform vec4 u_colorBack;
uniform vec4 u_colors[7];
uniform float u_colorsCount;
uniform float u_softness;
uniform float u_intensity;
uniform float u_noise;
uniform float u_shape;
uniform float u_waveAmp;
uniform float u_refTime;

uniform highp float u_worldWidth;
uniform highp float u_worldHeight;
uniform highp float u_fit;

uniform highp float u_scale;
uniform highp float u_rotation;
uniform highp float u_offsetX;
uniform highp float u_offsetY;

in vec2 v_objectUV;
in vec2 v_patternUV;
in vec2 v_objectBoxSize;
in vec2 v_patternBoxSize;

out vec4 fragColor;

#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}

float hash11(float p) {
  p = fract(p * 0.3183099) + 0.1;
  p *= p + 19.19;
  return fract(p * p);
}

float randomR(vec2 p) {
  vec2 uv = floor(p) / 100. + .5;
  return texture(u_noiseTexture, fract(uv)).r;
}

float valueNoiseR(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = randomR(i);
  float b = randomR(i + vec2(1.0, 0.0));
  float c = randomR(i + vec2(0.0, 1.0));
  float d = randomR(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

vec4 fbmR(vec2 n0, vec2 n1, vec2 n2, vec2 n3) {
  float amplitude = 0.2;
  vec4 total = vec4(0.);
  for (int i = 0; i < 3; i++) {
    n0 = rotate(n0, 0.3);
    n1 = rotate(n1, 0.3);
    n2 = rotate(n2, 0.3);
    n3 = rotate(n3, 0.3);
    total.x += valueNoiseR(n0) * amplitude;
    total.y += valueNoiseR(n1) * amplitude;
    total.z += valueNoiseR(n2) * amplitude;
    total.z += valueNoiseR(n3) * amplitude;
    n0 *= 1.99;
    n1 *= 1.99;
    n2 *= 1.99;
    n3 *= 1.99;
    amplitude *= 0.6;
  }
  return total;
}

vec2 truchet(vec2 uv, float idx) {
  idx = fract(((idx - .5) * 2.));
  if (idx > 0.75) {
    uv = vec2(1.0) - uv;
  } else if (idx > 0.5) {
    uv = vec2(1.0 - uv.x, uv.y);
  } else if (idx > 0.25) {
    uv = 1.0 - vec2(1.0 - uv.x, uv.y);
  }
  return uv;
}

float mfWave(float x, float t) {
  return cos(.5 * x - 4. * t) * sin(1.5 * x + 2. * t) * (.75 + .25 * cos(6. * t));
}

float neuroShape(vec2 uv, float t) {
  vec2 sine_acc = vec2(0.);
  vec2 res = vec2(0.);
  float scale = 8.;
  for (int j = 0; j < 12; j++) {
    uv = rotate(uv, 1.);
    sine_acc = rotate(sine_acc, 1.);
    vec2 layer = uv * scale + float(j) + sine_acc - t;
    sine_acc += sin(layer);
    res += (.5 + .5 * cos(layer)) / scale;
    scale *= 1.2;
  }
  return res.x + res.y;
}

void main() {
  const float firstFrameOffset = 7.;
  float t = .1 * (u_time + firstFrameOffset);

  vec2 shape_uv = vec2(0.);
  vec2 grain_uv = vec2(0.);

  float r = u_rotation * PI / 180.;
  float cr = cos(r);
  float sr = sin(r);
  mat2 graphicRotation = mat2(cr, sr, -sr, cr);
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);

  if (u_shape > 3.5 && u_shape < 8.5) {
    shape_uv = v_objectUV;
    grain_uv = shape_uv;
    grain_uv = transpose(graphicRotation) * grain_uv;
    grain_uv *= u_scale;
    grain_uv -= graphicOffset;
    grain_uv *= v_objectBoxSize;
    grain_uv *= .7;
  } else {
    shape_uv = .5 * v_patternUV;
    grain_uv = 100. * v_patternUV;
    grain_uv = transpose(graphicRotation) * grain_uv;
    grain_uv *= u_scale;
    if (u_fit > 0.) {
      vec2 givenBoxSize = vec2(u_worldWidth, u_worldHeight);
      givenBoxSize = max(givenBoxSize, vec2(1.)) * u_pixelRatio;
      vec2 patternBoxGivenSize = vec2(
        (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
        (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
      );
      float patternBoxRatio = patternBoxGivenSize.x / patternBoxGivenSize.y;
      float patternBoxNoFitBoxWidth = patternBoxRatio * min(patternBoxGivenSize.x / patternBoxRatio, patternBoxGivenSize.y);
      grain_uv /= (patternBoxNoFitBoxWidth / v_patternBoxSize.x);
    }
    vec2 patternBoxScale = u_resolution.xy / v_patternBoxSize;
    grain_uv -= graphicOffset / patternBoxScale;
    grain_uv *= 1.6;
  }

  float shape = 0.;

  if (u_shape < 1.5) {
    // 01: Melon Bounded Sine Wave (Hero exact)
    float wave = mfWave(shape_uv.x, u_refTime) + u_waveAmp * (mfWave(shape_uv.x, t) - mfWave(shape_uv.x, u_refTime));
    shape = 1. - smoothstep(-1., 1., shape_uv.y + wave);
  } else if (u_shape < 2.5) {
    // 02: Dual Harmonic Curtain Wave
    float w1 = mfWave(shape_uv.x, t) * u_waveAmp;
    float w2 = 0.35 * sin(2.2 * shape_uv.x - 3.0 * t) * cos(0.9 * shape_uv.y + 1.8 * t) * u_waveAmp;
    shape = 1. - smoothstep(-1.1, 1.1, shape_uv.y + w1 + w2);
  } else if (u_shape < 3.5) {
    // 03: Organic FBM Mesh Flow
    vec2 p = shape_uv * 0.65;
    float n1 = snoise(p + vec2(0.4 * t, -0.3 * t));
    float n2 = snoise(rotate(p * 1.4, 0.8) - vec2(0.25 * t, 0.45 * t));
    shape = clamp(0.5 + 0.38 * n1 * u_waveAmp + 0.28 * n2, 0.0, 1.0);
  } else if (u_shape < 4.5) {
    // 04: Corner Fold Eclipse (Paper Shaders Corners)
    vec2 cuv = shape_uv * .6;
    vec2 outer = vec2(.5);
    vec2 bl = smoothstep(vec2(0.), outer, cuv + vec2(.1 + .1 * sin(3. * t) * u_waveAmp, .2 - .1 * sin(5.25 * t) * u_waveAmp));
    vec2 tr = smoothstep(vec2(0.), outer, 1. - cuv);
    shape = 1. - bl.x * bl.y * tr.x * tr.y;
    cuv = -cuv;
    bl = smoothstep(vec2(0.), outer, cuv + vec2(.1 + .1 * sin(3. * t) * u_waveAmp, .2 - .1 * cos(5.25 * t) * u_waveAmp));
    tr = smoothstep(vec2(0.), outer, 1. - cuv);
    shape -= bl.x * bl.y * tr.x * tr.y;
    shape = 1. - smoothstep(0., 1., shape);
  } else if (u_shape < 5.5) {
    // 05: Liquid Truchet Weave (Paper Shaders Truchet)
    vec2 tuv = shape_uv * 2.2;
    float n2 = valueNoiseR(tuv * .4 - 3.75 * t * u_waveAmp);
    tuv.x += 10.;
    tuv *= .6;
    vec2 tile = truchet(fract(tuv), randomR(floor(tuv)));
    float d1 = length(tile);
    float d2 = length(tile - vec2(1.));
    n2 = (n2 - .5) * .14;
    shape = smoothstep(.2, .55, d1 + n2) * (1. - smoothstep(.45, .8, d1 - n2));
    shape += smoothstep(.2, .55, d2 + n2) * (1. - smoothstep(.45, .8, d2 - n2));
    shape = pow(clamp(shape, 0., 1.), 1.35);
  } else if (u_shape < 6.5) {
    // 06: Concentric Ripple Pulse (Paper Shaders Ripple)
    vec2 ruv = shape_uv * 2.;
    float dist = length(.45 * ruv);
    shape = sin(pow(dist, 1.2) * 5. - 3. * t * max(0.25, u_waveAmp)) * .5 + .5;
  } else if (u_shape < 7.5) {
    // 07: Metaball Lava Orbs (Paper Shaders Blob)
    float bt = t * 2. * max(0.3, u_waveAmp);
    vec2 f1 = .25 * vec2(1.3 * sin(bt), .2 + 1.3 * cos(.6 * bt + 4.));
    vec2 f2 = .2 * vec2(1.2 * sin(-bt), 1.3 * sin(1.6 * bt));
    vec2 f3 = .25 * vec2(1.7 * cos(-.6 * bt), cos(-1.6 * bt));
    vec2 f4 = .3 * vec2(1.4 * cos(.8 * bt), 1.2 * sin(-.6 * bt - 3.));
    shape = .5 * pow(1. - clamp(length(shape_uv + f1), 0., 1.), 5.);
    shape += .5 * pow(1. - clamp(length(shape_uv + f2), 0., 1.), 5.);
    shape += .5 * pow(1. - clamp(length(shape_uv + f3), 0., 1.), 5.);
    shape += .5 * pow(1. - clamp(length(shape_uv + f4), 0., 1.), 5.);
    shape = smoothstep(.0, .9, shape);
    float edge = smoothstep(.22, .3, shape);
    shape = mix(.0, shape, edge);
  } else if (u_shape < 8.5) {
    // 08: Lit Atmospheric Sphere (Paper Shaders Sphere)
    vec2 suv = shape_uv * 1.85;
    float d = 1. - pow(length(suv), 2.);
    vec3 pos = vec3(suv, sqrt(max(d, 0.)));
    vec3 lightPos = normalize(vec3(cos(1.5 * t * u_waveAmp), .8, sin(1.25 * t * u_waveAmp)));
    shape = (.5 + .5 * dot(lightPos, pos)) * step(0., d);
  } else if (u_shape < 9.5) {
    // 09: Neuro Caustic Filaments (Paper Shaders NeuroNoise)
    float nt = .5 * t * max(0.25, u_waveAmp);
    float n = neuroShape(shape_uv * .22, nt);
    shape = clamp(pow(n * 1.15, 1.6), 0., 1.);
  } else {
    // 10: Harmonic Stripe Matrix (Paper Shaders Grid/Stripes)
    float stripeIdx = floor(2. * shape_uv.x / TWO_PI);
    float rand = hash11(stripeIdx * 100.);
    rand = sign(rand - .5) * pow(4. * abs(rand), .3);
    shape = sin(shape_uv.x) * cos(shape_uv.y - 5. * rand * t * max(0.25, u_waveAmp));
    shape = pow(abs(shape), 3.2);
  }

  float baseNoise = snoise(grain_uv * .5);
  vec4 fbmVals = fbmR(
    .002 * grain_uv + 10.,
    .003 * grain_uv,
    .001 * grain_uv,
    rotate(.4 * grain_uv, 2.)
  );
  float grainDist = baseNoise * snoise(grain_uv * .2) - fbmVals.x - fbmVals.y;
  float rawNoise = .75 * baseNoise - fbmVals.w - fbmVals.z;
  float noise = clamp(rawNoise, 0., 1.);

  shape += u_intensity * 2. / u_colorsCount * (grainDist + .5);
  shape += u_noise * 10. / u_colorsCount * noise;

  float aa = fwidth(shape);

  shape = clamp(shape - .5 / u_colorsCount, 0., 1.);
  float totalShape = smoothstep(0., u_softness + 2. * aa, clamp(shape * u_colorsCount, 0., 1.));
  float mixer = shape * (u_colorsCount - 1.);

  int cntStop = int(u_colorsCount) - 1;
  vec4 gradient = u_colors[0];
  gradient.rgb *= gradient.a;
  for (int i = 1; i < 7; i++) {
    if (i > cntStop) break;

    float localT = clamp(mixer - float(i - 1), 0., 1.);
    localT = smoothstep(.5 - .5 * u_softness - aa, .5 + .5 * u_softness + aa, localT);

    vec4 c = u_colors[i];
    c.rgb *= c.a;
    gradient = mix(gradient, c, localT);
  }

  vec3 color = gradient.rgb * totalShape;
  float opacity = gradient.a * totalShape;

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1.0 - opacity);
  opacity = opacity + u_colorBack.a * (1.0 - opacity);

  fragColor = vec4(color, opacity);
}`;

/* ============================================================================
   2. COLOR HELPERS (HEX + OKLCH + OKLAB)
   ============================================================================ */

const OKLCH_RE =
  /^oklch\((\d{1,3}(?:\.\d+)?)%\s+(\d(?:\.\d+)?)\s+(\d{1,3}(?:\.\d+)?)\)$/;

function linearToSrgb(c: number): number {
  const clamped = Math.min(1, Math.max(0, c));
  return clamped <= 0.0031308
    ? 12.92 * clamped
    : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
}

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function hexToRgbUnit(hex: string): [number, number, number] {
  const clean = hex.replace(/^#/, "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.9, 0.2, 0.2];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function oklchStringToSrgbUnit(str: string): [number, number, number] {
  const trimmed = str.trim();
  if (trimmed.startsWith("#")) {
    return hexToRgbUnit(trimmed);
  }
  const m = OKLCH_RE.exec(trimmed);
  if (!m) return [0.85, 0.15, 0.12];
  const L = Number(m[1]) / 100;
  const C = Number(m[2]);
  const H = (Number(m[3]) * Math.PI) / 180;
  const a = C * Math.cos(H);
  const b = C * Math.sin(H);

  const l_ = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m_ = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s_ = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);

  return [
    linearToSrgb(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_),
    linearToSrgb(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_),
    linearToSrgb(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_),
  ];
}

function colorStringToShaderRgba(str: string): [number, number, number, number] {
  const [r, g, b] = oklchStringToSrgbUnit(str);
  return [
    Math.round(r * 255) / 255,
    Math.round(g * 255) / 255,
    Math.round(b * 255) / 255,
    1,
  ];
}

function rgbUnitToOklab([r, g, b]: [number, number, number]): [
  number,
  number,
  number,
] {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  const l = Math.cbrt(
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
  );
  const m = Math.cbrt(
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
  );
  const s = Math.cbrt(
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb
  );
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToCssOklch(
  [L, a, b]: [number, number, number],
  alpha?: number
): string {
  const C = Math.hypot(a, b);
  const H = C < 1e-6 ? 0 : ((180 * Math.atan2(b, a)) / Math.PI + 360) % 360;
  const alphaSuffix = alpha === undefined ? "" : ` / ${alpha.toFixed(3)}`;
  return `oklch(${(100 * L).toFixed(3)}% ${C.toFixed(5)} ${H.toFixed(2)}${alphaSuffix})`;
}

/* ============================================================================
   3. 10 DISTINCT CANVAS SETUPS & 8 COLOR THEMES
   ============================================================================ */

export type MaskStyleId = "melon" | "full" | "arch" | "bands";

export interface MelonWaveConfig {
  shape: number;
  colors: string[];
  bgHex: string;
  wmStop0: string;
  wmStop1: string;
  silColor: string;
  silStart: number;
  maskStyle: MaskStyleId;
  speed: number;
  scale: number;
  rotation: number;
  offsetX: number;
  offsetY: number;
  intensity: number;
  softness: number;
  noise: number;
  waveAmp: number;
  frame: number;
}

export interface CanvasPresetItem {
  id: number;
  code: string;
  name: string;
  subtitle: string;
  config: MelonWaveConfig;
}

export const TEN_CANVAS_SETUPS: readonly CanvasPresetItem[] = [
  {
    id: 1,
    code: "01",
    name: "Melon Hero Wave",
    subtitle: "Exact melon.studio bounded sine wave + cyan color-dodge mask",
    config: {
      shape: 1,
      colors: ["#d82221", "#f9302e", "#ff4641"],
      bgHex: "#0f0000",
      wmStop0: "#45e0ea",
      wmStop1: "#1497ac",
      silColor: "#b80000",
      silStart: 20,
      maskStyle: "melon",
      speed: 0.8,
      scale: 1.82,
      rotation: 180,
      offsetX: 0.04,
      offsetY: 0.02,
      intensity: 0.08,
      softness: 1,
      noise: 0,
      waveAmp: 0.25,
      frame: 10500,
    },
  },
  {
    id: 2,
    code: "02",
    name: "Kind Words Curtain",
    subtitle: "Wide dual-harmonic curtain wave with full 1.0 wave amplitude",
    config: {
      shape: 2,
      colors: ["#e82a29", "#fa3532", "#ff4a3f"],
      bgHex: "#0f0000",
      wmStop0: "#5ceef7",
      wmStop1: "#0e7490",
      silColor: "#990000",
      silStart: 25,
      maskStyle: "full",
      speed: 0.85,
      scale: 1.7,
      rotation: 180,
      offsetX: 0.06,
      offsetY: 0.14,
      intensity: 0.1,
      softness: 0.92,
      noise: 0.02,
      waveAmp: 1.0,
      frame: 10500,
    },
  },
  {
    id: 3,
    code: "03",
    name: "7th Heaven Violet Drift",
    subtitle: "Organic FBM mesh flow in royal violet, magenta & gold dodge",
    config: {
      shape: 3,
      colors: ["#4c1d95", "#9333ea", "#ec4899"],
      bgHex: "#070112",
      wmStop0: "#fbbf24",
      wmStop1: "#38bdf8",
      silColor: "#3b0764",
      silStart: 18,
      maskStyle: "arch",
      speed: 0.75,
      scale: 1.45,
      rotation: 165,
      offsetX: 0.0,
      offsetY: 0.05,
      intensity: 0.14,
      softness: 0.88,
      noise: 0.04,
      waveAmp: 0.9,
      frame: 8400,
    },
  },
  {
    id: 4,
    code: "04",
    name: "Corner Fold Eclipse",
    subtitle: "Dual-diagonal counter-oscillating folds with heavy FBM grain",
    config: {
      shape: 4,
      colors: ["#be123c", "#f43f5e", "#fb923c"],
      bgHex: "#0c0105",
      wmStop0: "#38bdf8",
      wmStop1: "#6366f1",
      silColor: "#881337",
      silStart: 22,
      maskStyle: "melon",
      speed: 0.7,
      scale: 1.35,
      rotation: 45,
      offsetX: 0.02,
      offsetY: -0.04,
      intensity: 0.16,
      softness: 0.78,
      noise: 0.03,
      waveAmp: 0.85,
      frame: 6200,
    },
  },
  {
    id: 5,
    code: "05",
    name: "Liquid Truchet Weave",
    subtitle: "Animated value-noise Truchet labyrinths warped by simplex grain",
    config: {
      shape: 5,
      colors: ["#047857", "#06b6d4", "#a3e635"],
      bgHex: "#010c0a",
      wmStop0: "#fde047",
      wmStop1: "#22d3ee",
      silColor: "#064e3b",
      silStart: 20,
      maskStyle: "full",
      speed: 0.65,
      scale: 1.5,
      rotation: 120,
      offsetX: 0.0,
      offsetY: 0.0,
      intensity: 0.12,
      softness: 0.65,
      noise: 0.05,
      waveAmp: 0.75,
      frame: 4200,
    },
  },
  {
    id: 6,
    code: "06",
    name: "Concentric Ripple Pulse",
    subtitle: "Radial acoustic wave interference field with analog grain rim",
    config: {
      shape: 6,
      colors: ["#1d4ed8", "#6366f1", "#f43f5e"],
      bgHex: "#020514",
      wmStop0: "#67e8f9",
      wmStop1: "#c084fc",
      silColor: "#1e1b4b",
      silStart: 15,
      maskStyle: "arch",
      speed: 0.9,
      scale: 1.25,
      rotation: 0,
      offsetX: 0.0,
      offsetY: 0.08,
      intensity: 0.11,
      softness: 0.72,
      noise: 0.02,
      waveAmp: 0.8,
      frame: 5000,
    },
  },
  {
    id: 7,
    code: "07",
    name: "Metaball Lava Orbs",
    subtitle: "4-trajectory orbital blobs fusing through high-softness grain",
    config: {
      shape: 7,
      colors: ["#b45309", "#f97316", "#facc15"],
      bgHex: "#0a0300",
      wmStop0: "#60a5fa",
      wmStop1: "#2dd4bf",
      silColor: "#7c2d12",
      silStart: 20,
      maskStyle: "melon",
      speed: 0.85,
      scale: 1.15,
      rotation: 180,
      offsetX: 0.0,
      offsetY: 0.0,
      intensity: 0.15,
      softness: 0.82,
      noise: 0.04,
      waveAmp: 0.9,
      frame: 7100,
    },
  },
  {
    id: 8,
    code: "08",
    name: "Atmospheric Lit Sphere",
    subtitle: "3D normal-shaded planetary dome with grain-dithered terminator",
    config: {
      shape: 8,
      colors: ["#991b1b", "#ea580c", "#fde047"],
      bgHex: "#090101",
      wmStop0: "#38bdf8",
      wmStop1: "#0284c7",
      silColor: "#7f1d1d",
      silStart: 24,
      maskStyle: "full",
      speed: 0.8,
      scale: 1.1,
      rotation: 0,
      offsetX: 0.0,
      offsetY: -0.05,
      intensity: 0.18,
      softness: 0.9,
      noise: 0.06,
      waveAmp: 0.85,
      frame: 3200,
    },
  },
  {
    id: 9,
    code: "09",
    name: "Neuro Caustic Filaments",
    subtitle: "12-octave rotated sine-accumulator plasma ribbons & grain",
    config: {
      shape: 9,
      colors: ["#701a75", "#e11d48", "#38bdf8"],
      bgHex: "#07000c",
      wmStop0: "#5eead4",
      wmStop1: "#818cf8",
      silColor: "#4a044e",
      silStart: 20,
      maskStyle: "bands",
      speed: 0.7,
      scale: 1.6,
      rotation: 140,
      offsetX: 0.03,
      offsetY: 0.02,
      intensity: 0.09,
      softness: 0.75,
      noise: 0.02,
      waveAmp: 0.8,
      frame: 9100,
    },
  },
  {
    id: 10,
    code: "10",
    name: "Harmonic Stripe Matrix",
    subtitle: "Phase-staggered vertical columns with color-dodge louver bars",
    config: {
      shape: 10,
      colors: ["#713f12", "#ca8a04", "#fef08a"],
      bgHex: "#090806",
      wmStop0: "#38bdf8",
      wmStop1: "#f43f5e",
      silColor: "#422006",
      silStart: 15,
      maskStyle: "bands",
      speed: 0.75,
      scale: 1.4,
      rotation: 90,
      offsetX: 0.0,
      offsetY: 0.0,
      intensity: 0.12,
      softness: 0.7,
      noise: 0.03,
      waveAmp: 0.75,
      frame: 5400,
    },
  },
];

export interface ColorThemePreset {
  id: string;
  name: string;
  colors: [string, string, string];
  bgHex: string;
  wmStop0: string;
  wmStop1: string;
  silColor: string;
}

const STOP_SLOT_LABELS = [
  "Wave Stop 1",
  "Wave Stop 2",
  "Wave Stop 3",
  "Wave Stop 4",
  "Wave Stop 5",
] as const;

export const COLOR_THEMES: readonly ColorThemePreset[] = [
  {
    id: "melon-crimson",
    name: "Melon Crimson",
    colors: ["#d82221", "#f9302e", "#ff4641"],
    bgHex: "#0f0000",
    wmStop0: "#45e0ea",
    wmStop1: "#1497ac",
    silColor: "#b80000",
  },
  {
    id: "7th-violet",
    name: "7th Heaven Violet",
    colors: ["#4c1d95", "#9333ea", "#ec4899"],
    bgHex: "#070112",
    wmStop0: "#fbbf24",
    wmStop1: "#38bdf8",
    silColor: "#3b0764",
  },
  {
    id: "cyber-emerald",
    name: "Cyber Emerald",
    colors: ["#047857", "#06b6d4", "#a3e635"],
    bgHex: "#010c0a",
    wmStop0: "#fde047",
    wmStop1: "#22d3ee",
    silColor: "#064e3b",
  },
  {
    id: "solar-amber",
    name: "Solar Amber",
    colors: ["#b45309", "#f97316", "#facc15"],
    bgHex: "#0a0300",
    wmStop0: "#60a5fa",
    wmStop1: "#2dd4bf",
    silColor: "#7c2d12",
  },
  {
    id: "cobalt-rose",
    name: "Cobalt & Rose",
    colors: ["#1d4ed8", "#6366f1", "#f43f5e"],
    bgHex: "#020514",
    wmStop0: "#67e8f9",
    wmStop1: "#c084fc",
    silColor: "#1e1b4b",
  },
  {
    id: "tokyo-infrared",
    name: "Tokyo Infrared",
    colors: ["#701a75", "#e11d48", "#38bdf8"],
    bgHex: "#07000c",
    wmStop0: "#5eead4",
    wmStop1: "#818cf8",
    silColor: "#4a044e",
  },
  {
    id: "obsidian-gold",
    name: "Obsidian Gold",
    colors: ["#713f12", "#ca8a04", "#fef08a"],
    bgHex: "#090806",
    wmStop0: "#e4e4e7",
    wmStop1: "#38bdf8",
    silColor: "#422006",
  },
  {
    id: "arctic-aurora",
    name: "Arctic Aurora",
    colors: ["#0f766e", "#10b981", "#6366f1"],
    bgHex: "#020a12",
    wmStop0: "#a7f3d0",
    wmStop1: "#38bdf8",
    silColor: "#042f2e",
  },
];

/* ============================================================================
   4. WEBGL2 GRAIN-GRADIENT WAVE CANVAS COMPONENT
   ============================================================================ */

function MelonGrainWaveCanvas({
  config,
  isPaused,
  onLiveChange,
}: {
  config: MelonWaveConfig;
  isPaused?: boolean;
  onLiveChange?: (live: boolean) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef<MelonWaveConfig>(config);
  const pausedRef = useRef<boolean>(Boolean(isPaused));

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    pausedRef.current = Boolean(isPaused);
  }, [isPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2");
    if (!gl) return;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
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
    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const noiseTex = gl.createTexture();
    const img = new Image();
    img.crossOrigin = "anonymous";
    let isDisposed = false;
    let rafId: number | null = null;
    let currentFrame = configRef.current.frame;
    let lastTime = performance.now();
    let renderScale = 1;

    const syncSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const minPixelRatio = 2;
      const maxPixels =
        dpr >= 2 || rect.width * rect.height * dpr * dpr > 4e6 ? 16e5 : 26e5;
      const targetScale = Math.max(dpr, minPixelRatio);
      const rawW = Math.max(1, Math.round(rect.width * targetScale));
      const rawH = Math.max(1, Math.round(rect.height * targetScale));
      const cap = Math.min(1, Math.sqrt(maxPixels) / Math.sqrt(rawW * rawH));
      const finalW = Math.max(1, Math.round(rawW * cap));
      const finalH = Math.max(1, Math.round(rawH * cap));
      renderScale = finalW / Math.max(1, Math.round(rect.width));
      if (canvas.width !== finalW || canvas.height !== finalH) {
        canvas.width = finalW;
        canvas.height = finalH;
        gl.viewport(0, 0, finalW, finalH);
      }
    };

    const renderFrame = (now: number) => {
      if (isDisposed) return;
      const dt = now - lastTime;
      lastTime = now;
      const cfg = configRef.current;
      const effectiveSpeed = pausedRef.current ? 0 : cfg.speed;
      currentFrame += dt * effectiveSpeed;

      gl.useProgram(program);
      gl.uniform1f(
        gl.getUniformLocation(program, "u_time"),
        0.001 * currentFrame
      );
      gl.uniform2f(
        gl.getUniformLocation(program, "u_resolution"),
        canvas.width,
        canvas.height
      );
      gl.uniform1f(
        gl.getUniformLocation(program, "u_pixelRatio"),
        renderScale
      );
      gl.uniform4fv(
        gl.getUniformLocation(program, "u_colorBack"),
        [0, 0, 0, 0]
      );

      const flatColors = new Float32Array(7 * 4);
      cfg.colors.slice(0, 7).forEach((colStr, idx) => {
        const rgba = colorStringToShaderRgba(colStr);
        flatColors.set(rgba, idx * 4);
      });
      gl.uniform4fv(gl.getUniformLocation(program, "u_colors"), flatColors);
      gl.uniform1f(
        gl.getUniformLocation(program, "u_colorsCount"),
        Math.min(7, cfg.colors.length)
      );
      gl.uniform1f(gl.getUniformLocation(program, "u_softness"), cfg.softness);
      gl.uniform1f(
        gl.getUniformLocation(program, "u_intensity"),
        cfg.intensity
      );
      gl.uniform1f(gl.getUniformLocation(program, "u_noise"), cfg.noise);
      gl.uniform1f(gl.getUniformLocation(program, "u_shape"), cfg.shape);
      gl.uniform1f(gl.getUniformLocation(program, "u_waveAmp"), cfg.waveAmp);
      gl.uniform1f(
        gl.getUniformLocation(program, "u_refTime"),
        0.1 * (0.001 * cfg.frame + 7.0)
      );
      gl.uniform1f(gl.getUniformLocation(program, "u_fit"), 1);
      gl.uniform1f(gl.getUniformLocation(program, "u_scale"), cfg.scale);
      gl.uniform1f(gl.getUniformLocation(program, "u_rotation"), cfg.rotation);
      gl.uniform1f(gl.getUniformLocation(program, "u_originX"), 0.5);
      gl.uniform1f(gl.getUniformLocation(program, "u_originY"), 0.5);
      gl.uniform1f(gl.getUniformLocation(program, "u_offsetX"), cfg.offsetX);
      gl.uniform1f(gl.getUniformLocation(program, "u_offsetY"), cfg.offsetY);
      gl.uniform1f(gl.getUniformLocation(program, "u_worldWidth"), 0);
      gl.uniform1f(gl.getUniformLocation(program, "u_worldHeight"), 0);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      rafId = window.requestAnimationFrame(renderFrame);
    };

    img.onload = () => {
      if (isDisposed) return;
      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        img
      );
      gl.uniform1i(gl.getUniformLocation(program, "u_noiseTexture"), 0);
      syncSize();
      lastTime = performance.now();
      renderFrame(lastTime);
      onLiveChange?.(true);
    };
    img.src = "/images/melon/melon-shader-noise.png";

    const ro = new ResizeObserver(() => {
      syncSize();
    });
    if (canvas.parentElement) {
      ro.observe(canvas.parentElement);
    }

    return () => {
      isDisposed = true;
      onLiveChange?.(false);
      ro.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (noiseTex) gl.deleteTexture(noiseTex);
      if (posBuffer) gl.deleteBuffer(posBuffer);
      gl.deleteProgram(program);
    };
  }, [onLiveChange]);

  return <canvas ref={canvasRef} className={styles.shaderCanvas} />;
}

/* ============================================================================
   5. MAIN MELON.STUDIO BACKGROUND GRADIENT STUDIO PAGE
   ============================================================================ */

export default function MelonGradientClient() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);

  const [heroLive, setHeroLive] = useState(false);
  const [kindWordsLive, setKindWordsLive] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<"setups" | "colors" | "shader" | "layers">(
    "setups"
  );
  const [isPaused, setIsPaused] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const [activePresetId, setActivePresetId] = useState<number>(1);
  const [heroConfig, setHeroConfig] = useState<MelonWaveConfig>(
    TEN_CANVAS_SETUPS[0].config
  );

  const [showWaveLayer, setShowWaveLayer] = useState(true);
  const [showWordmarkDodge, setShowWordmarkDodge] = useState(true);
  const [showSilhouetteDarken, setShowSilhouetteDarken] = useState(true);
  const [showScrollFade, setShowScrollFade] = useState(true);
  const [dodgeBlendMode, setDodgeBlendMode] = useState<string>("color-dodge");

  const applyCanvasPreset = useCallback((preset: CanvasPresetItem) => {
    setActivePresetId(preset.id);
    setHeroConfig({ ...preset.config, colors: [...preset.config.colors] });
  }, []);

  const applyColorTheme = useCallback((theme: ColorThemePreset) => {
    setHeroConfig((prev) => ({
      ...prev,
      colors: [...theme.colors],
      bgHex: theme.bgHex,
      wmStop0: theme.wmStop0,
      wmStop1: theme.wmStop1,
      silColor: theme.silColor,
    }));
  }, []);

  const updateColorStop = useCallback((index: number, hex: string) => {
    setHeroConfig((prev) => {
      const next = [...prev.colors];
      next[index] = hex;
      return { ...prev, colors: next };
    });
  }, []);

  const handleCopyConfig = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(JSON.stringify(heroConfig, null, 2));
    setCopiedJson(true);
    window.setTimeout(() => setCopiedJson(false), 1800);
  }, [heroConfig]);

  // Scroll-driven hero parallax + fade + Oklab section tone interpolation
  useEffect(() => {
    const rootEl = rootRef.current;
    const heroEl = heroRef.current;
    if (!rootEl || !heroEl) return;

    const blackLab = rgbUnitToOklab(hexToRgbUnit(heroConfig.bgHex));
    const whiteLab = rgbUnitToOklab(
      oklchStringToSrgbUnit("oklch(95.7% 0.008 36.55)")
    );
    const fgWhiteLab = rgbUnitToOklab([1, 1, 1]);
    const fgBlackLab = blackLab;

    const sectionIds = ["setups-gallery", "about", "insights", "clients"];
    const toneOrder: Array<"black" | "white"> = [
      "black",
      "white",
      "black",
      "white",
      "black",
    ];

    const onScroll = () => {
      const scrollY = window.scrollY;
      const vh = window.innerHeight || 1;
      const heroH = heroEl.offsetHeight || vh;
      const clampedHeroScroll = Math.max(0, Math.min(scrollY, heroH));
      const isPhone = window.innerWidth < 810;

      const heroY = (clampedHeroScroll * 0.4 * (isPhone ? 0.5 : 1)).toFixed(2);
      const fadeProgress = Math.min(
        1,
        Math.max(0, (clampedHeroScroll / heroH - 0.03) / (0.22 - 0.03))
      );
      rootEl.style.setProperty("--hero-y", `${heroY}px`);
      rootEl.style.setProperty("--hero-fade", fadeProgress.toFixed(3));

      const band = vh * (isPhone ? 0.85 : 0.6);
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - vh
      );
      const ranges = sectionIds.map((id) => {
        const el = document.getElementById(id);
        const top = el ? el.getBoundingClientRect().top + scrollY : 0;
        const center = top - vh * 0.48;
        let a = center - band / 2;
        let b = center + band / 2;
        if (b > maxScroll) {
          a -= b - maxScroll;
          b = maxScroll;
        }
        return [a, b] as const;
      });

      let k = 0;
      let u = 0;
      for (; k < ranges.length; k++) {
        const [start, end] = ranges[k];
        if (scrollY < start) break;
        if (scrollY < end) {
          u = (scrollY - start) / Math.max(1, end - start);
          break;
        }
      }

      const fromTone = toneOrder[Math.min(k, toneOrder.length - 1)];
      const toTone = toneOrder[Math.min(k + 1, toneOrder.length - 1)];
      const pace = isPhone ? 0.06 : 0.14;
      const s = Math.min(1, Math.max(0, (u - pace) / (1 - 2 * pace)));
      const smooth = s * s * (3 - 2 * s);
      const y = -(Math.cos(Math.PI * smooth) - 1) / 2;

      const fromBg = fromTone === "black" ? blackLab : whiteLab;
      const toBg = toTone === "black" ? blackLab : whiteLab;
      const mixedBg: [number, number, number] = [
        fromBg[0] + (toBg[0] - fromBg[0]) * y,
        fromBg[1] + (toBg[1] - fromBg[1]) * y,
        fromBg[2] + (toBg[2] - fromBg[2]) * y,
      ];

      const activeTone = y > 0.5 ? toTone : fromTone;
      const fgLab = activeTone === "black" ? fgWhiteLab : fgBlackLab;
      const a2 = activeTone === "black" ? 0.55 : 0.62;

      rootEl.style.setProperty("--f-bg", oklabToCssOklch(mixedBg));
      rootEl.style.setProperty("--f-fg", oklabToCssOklch(fgLab));
      rootEl.style.setProperty("--f-fg2", oklabToCssOklch(fgLab, a2));
      rootEl.style.setProperty("--f-rule", oklabToCssOklch(fgLab, 0.16));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [heroConfig.bgHex]);

  const activePresetMeta =
    TEN_CANVAS_SETUPS.find((p) => p.id === activePresetId) ??
    TEN_CANVAS_SETUPS[0];

  const maskClass =
    heroConfig.maskStyle === "full"
      ? styles.maskFullBleed
      : heroConfig.maskStyle === "arch"
        ? styles.maskArch
        : heroConfig.maskStyle === "bands"
          ? styles.maskBands
          : styles.maskMelon;

  const isFullBoxMask = heroConfig.maskStyle !== "melon";

  const rootCustomVars = {
    "--black": heroConfig.bgHex,
    "--wm-stop0": heroConfig.wmStop0,
    "--wm-stop1": heroConfig.wmStop1,
    "--sil-color": heroConfig.silColor,
    "--sil-start": `${heroConfig.silStart}%`,
    "--dodge-blend": dodgeBlendMode,
  } as React.CSSProperties;

  return (
    <main
      id="melon-studio-page"
      ref={rootRef}
      style={rootCustomVars}
      className={styles.pageRoot}
    >
      <div className={styles.fixedToneBackdrop} aria-hidden="true" />

      {/* TOP 10-CANVAS QUICK SWITCHER DOCK */}
      <nav
        aria-label="10 Canvas Setups Quick Switcher"
        className={styles.topPresetBar}
      >
        {TEN_CANVAS_SETUPS.map((preset) => {
          const isSelected = preset.id === activePresetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyCanvasPreset(preset)}
              aria-pressed={isSelected}
              className={`${styles.presetPill} ${
                isSelected ? styles.presetPillActive : ""
              }`}
            >
              <span className={styles.swatchCluster} aria-hidden="true">
                {preset.config.colors.slice(0, 3).map((hex, i) => (
                  <span
                    key={hex + i}
                    style={{ "--dot-color": hex } as React.CSSProperties}
                    className={styles.swatchDot}
                  />
                ))}
              </span>
              <span>
                {preset.code} • {preset.name}
              </span>
            </button>
          );
        })}
      </nav>

      {/* 1. HERO SECTION WITH ACTIVE WEBGL2 CANVAS SETUP + BLEND MASKS */}
      <section
        id="hero"
        ref={heroRef}
        aria-labelledby="melon-hero-heading"
        className={styles.hero}
      >
        <div className={styles.heroInner}>
          {showWordmarkDodge && (
            <div
              className={`${styles.heroLogoBlend} ${
                isFullBoxMask ? styles.heroLogoBlendFull : ""
              }`}
              aria-hidden="true"
            >
              <div className={`${styles.heroWordmark} ${maskClass}`} />
            </div>
          )}

          {showSilhouetteDarken && (
            <div
              className={`${styles.heroSilhouette} ${maskClass} ${
                isFullBoxMask ? styles.heroSilhouetteFull : ""
              }`}
              aria-hidden="true"
            />
          )}

          <div className={styles.heroGradient}>
            {showWaveLayer && (
              <div
                className={`${styles.heroWave} ${
                  heroLive ? styles.heroWaveLive : ""
                }`}
              >
                <MelonGrainWaveCanvas
                  config={heroConfig}
                  isPaused={isPaused}
                  onLiveChange={setHeroLive}
                />
              </div>
            )}
          </div>

          <h1 id="melon-hero-heading" className="sr-only">
            Melon Studio Background Gradient & 10 WebGL2 Canvas Setups
          </h1>
        </div>

        {showScrollFade && (
          <div className={styles.heroFade} aria-hidden="true" />
        )}
      </section>

      <div className={styles.atfWhatBox}>
        <div className={styles.atfWhat}>
          <p className={styles.atfStatement}>
            {activePresetMeta.code} — {activePresetMeta.name}:{" "}
            {activePresetMeta.subtitle}
          </p>
          <div className={styles.atfMeta}>
            <p className={styles.atfMetaMuted}>
              Shape #{heroConfig.shape} • Scale {heroConfig.scale.toFixed(2)} •
              Grain {heroConfig.intensity.toFixed(2)} • WaveAmp{" "}
              {heroConfig.waveAmp.toFixed(2)}
            </p>
            <p>
              <span className={styles.atfDot} aria-hidden="true" />
              {heroConfig.colors.join(" → ")} + Dodge ({heroConfig.wmStop0})
            </p>
          </div>
        </div>
      </div>

      {/* 2. 10 INTERACTIVE CANVAS SETUPS GALLERY SECTION */}
      <section
        id="setups-gallery"
        aria-labelledby="setups-gallery-heading"
        className={styles.toneSection}
      >
        <div className={styles.sectionGrid}>
          <h2 id="setups-gallery-heading" className={styles.sectionTitle}>
            10 Canvas Setups
          </h2>
          <div className={styles.sectionBody}>
            <p>
              Click any of the 10 WebGL2 grain-gradient setups below (or in the
              top bar) to load its procedural geometry, blend mask, and color
              palette directly into the hero stage.
            </p>
            <div className={styles.canvasGalleryGrid}>
              {TEN_CANVAS_SETUPS.map((preset) => {
                const isSelected = preset.id === activePresetId;
                const previewVars = {
                  "--c0": preset.config.wmStop0,
                  "--c1": preset.config.colors[0],
                  "--c2": preset.config.colors[1] ?? preset.config.colors[0],
                  "--c3":
                    preset.config.colors[2] ??
                    preset.config.colors[1] ??
                    preset.config.colors[0],
                } as React.CSSProperties;

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      applyCanvasPreset(preset);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`${styles.canvasPresetCard} ${
                      isSelected ? styles.canvasPresetCardActive : ""
                    }`}
                  >
                    <div
                      style={previewVars}
                      className={styles.cardPreviewBar}
                    />
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs text-white/60">
                        <span>SETUP {preset.code}</span>
                        <span>MASK: {preset.config.maskStyle.toUpperCase()}</span>
                      </div>
                      <h3 className="mt-1 text-lg font-medium text-white">
                        {preset.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-white/70">
                        {preset.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. ARCHITECTURAL BREAKDOWN SECTIONS */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className={styles.toneSection}
      >
        <div className={styles.sectionGrid}>
          <h2 id="about-heading" className={styles.sectionTitle}>
            Hero Layer Stack
          </h2>
          <div className={styles.sectionBody}>
            <p>
              The hero background on melon.studio combines a live WebGL2
              simplex/FBM grain-gradient shader with two optically blended mask
              layers and a scroll-driven bottom vignette.
            </p>
            <div className={styles.specCardGrid}>
              <div className={styles.specCard}>
                <div className={styles.specLabel}>Layer 0 • .hero__wave</div>
                <div className={styles.specValue}>
                  WebGL2 grainGradientFragmentShader • scale{" "}
                  {heroConfig.scale.toFixed(2)} • rot {heroConfig.rotation}deg •
                  waveAmp {heroConfig.waveAmp.toFixed(2)}
                </div>
              </div>
              <div className={styles.specCard}>
                <div className={styles.specLabel}>
                  Layer 1 • .hero__logo-blend
                </div>
                <div className={styles.specValue}>
                  mix-blend-mode: {dodgeBlendMode} • radial-gradient(56% 156% at
                  47.1% 1.9%, {heroConfig.wmStop0} 0%, {heroConfig.wmStop1}{" "}
                  100%)
                </div>
              </div>
              <div className={styles.specCard}>
                <div className={styles.specLabel}>
                  Layer 2 • .hero__silhouette
                </div>
                <div className={styles.specValue}>
                  mix-blend-mode: darken • linear-gradient(180deg, transparent{" "}
                  {heroConfig.silStart}%, {heroConfig.silColor} 100%)
                </div>
              </div>
              <div className={styles.specCard}>
                <div className={styles.specLabel}>Layer 3 • .hero__fade</div>
                <div className={styles.specValue}>
                  Scroll-linked opacity (3% → 22% hero scroll) + 0.4× vertical
                  parallax on .hero__inner
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="insights"
        aria-labelledby="insights-heading"
        className={styles.toneSection}
      >
        <div className={styles.sectionGrid}>
          <h2 id="insights-heading" className={styles.sectionTitle}>
            Oklab Scroll Tone
          </h2>
          <div className={styles.sectionBody}>
            <p>
              As you scroll past the hero into the content chapters, the fixed
              .f-page backdrop interpolates in perceptual Oklab color space
              between your active base backdrop ({heroConfig.bgHex}) and warm
              paper-white (oklch(95.7% 0.008 36.55)).
            </p>
          </div>
        </div>
      </section>

      <section
        id="clients"
        aria-labelledby="clients-heading"
        className={styles.toneSection}
      >
        <div className={styles.sectionGrid}>
          <h2 id="clients-heading" className={styles.sectionTitle}>
            Active Color Stops
          </h2>
          <div className={styles.sectionBody}>
            <div className={styles.specCardGrid}>
              {STOP_SLOT_LABELS.slice(0, heroConfig.colors.length).map(
                (slotLabel, idx) => (
                  <div key={slotLabel} className={styles.specCard}>
                    <div className={styles.specLabel}>{slotLabel}</div>
                    <div className={styles.specValue}>
                      {heroConfig.colors[idx]}
                    </div>
                  </div>
                )
              )}
              <div className={styles.specCard}>
                <div className={styles.specLabel}>Dodge Radial Stops</div>
                <div className={styles.specValue}>
                  {heroConfig.wmStop0} → {heroConfig.wmStop1}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. LOWER KIND-WORDS GRAIN-GRADIENT WAVE SECTION (.f-kw / 93122.b) */}
      <div className={styles.kindWordsWrap}>
        <div className={styles.kindWordsBg} aria-hidden="true">
          <div
            className={`${styles.kindWordsGrain} ${
              kindWordsLive ? styles.kindWordsGrainLive : ""
            }`}
          >
            <MelonGrainWaveCanvas
              config={{
                ...TEN_CANVAS_SETUPS[1].config,
                colors: heroConfig.colors,
                bgHex: heroConfig.bgHex,
              }}
              isPaused={isPaused}
              onLiveChange={setKindWordsLive}
            />
          </div>
        </div>

        <section
          id="reviews"
          aria-labelledby="reviews-heading"
          className={styles.kindWordsSection}
        >
          <div className={styles.sectionGrid}>
            <h2 id="reviews-heading" className={styles.sectionTitle}>
              Lower Grain Wave
            </h2>
            <div className={styles.sectionBody}>
              <p>
                The lower section (.f-kw-grain) mounts a second WebGL2
                grain-gradient wave at 131.875% width (-17.2917% left offset)
                linked to your active color palette.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 5. FLOATING FULL STUDIO CONTROL PANEL (<aside>) */}
      <aside
        aria-label="Melon gradient studio control panel"
        className={styles.inspectorAside}
      >
        <div className="flex items-center justify-between gap-2 p-4">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-white">
            <SlidersHorizontal className="size-4 text-red-400" />
            <span>Gradient & Canvas Studio</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "Resume shader animation" : "Pause shader animation"}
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
              aria-label="Copy current JSON configuration"
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
            >
              {copiedJson ? (
                <Check className="size-3.5 text-emerald-400" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                applyCanvasPreset(TEN_CANVAS_SETUPS[0]);
                setShowWaveLayer(true);
                setShowWordmarkDodge(true);
                setShowSilhouetteDarken(true);
                setShowScrollFade(true);
                setDodgeBlendMode("color-dodge");
                setIsPaused(false);
              }}
              aria-label="Reset to original melon.studio settings"
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
            >
              <RotateCcw className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setInspectorOpen((prev) => !prev)}
              aria-label={inspectorOpen ? "Collapse studio panel" : "Expand studio panel"}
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
            {/* STUDIO TABS */}
            <div className="mb-4 grid grid-cols-4 gap-1 rounded-xl bg-white/5 p-1 font-mono text-xs">
              <button
                type="button"
                onClick={() => setActiveTab("setups")}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  activeTab === "setups"
                    ? "bg-white/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Sparkles className="size-3" />
                <span>10 Setups</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("colors")}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  activeTab === "colors"
                    ? "bg-white/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Palette className="size-3" />
                <span>Colors</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("shader")}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  activeTab === "shader"
                    ? "bg-white/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <SlidersHorizontal className="size-3" />
                <span>Shader</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("layers")}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  activeTab === "layers"
                    ? "bg-white/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Layers className="size-3" />
                <span>Layers</span>
              </button>
            </div>

            {/* TAB 1: 10 CANVAS SETUPS */}
            {activeTab === "setups" && (
              <div className="flex flex-col gap-2">
                <p className="text-xs text-white/60">
                  Select from 10 distinct WebGL2 grain-gradient canvas setups:
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {TEN_CANVAS_SETUPS.map((preset) => {
                    const isSelected = preset.id === activePresetId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyCanvasPreset(preset)}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left transition-all ${
                          isSelected
                            ? "border-white bg-white/15 text-white"
                            : "border-white/10 bg-white/5 text-white/75 hover:border-white/30 hover:bg-white/10"
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-mono text-xs font-semibold">
                            {preset.code} • {preset.name}
                          </span>
                          <span className="text-xs text-white/55">
                            {preset.subtitle}
                          </span>
                        </div>
                        <span className={styles.swatchCluster}>
                          {preset.config.colors.slice(0, 3).map((hex, i) => (
                            <span
                              key={hex + i}
                              style={{ "--dot-color": hex } as React.CSSProperties}
                              className={styles.swatchDot}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: COLOR THEMES & LIVE COLOR PICKERS */}
            {activeTab === "colors" && (
              <div className="flex flex-col gap-4 text-xs">
                <div>
                  <span className="mb-2 block font-mono uppercase tracking-wider text-white/60">
                    8 Color Theme Presets
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {COLOR_THEMES.map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => applyColorTheme(theme)}
                        className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-left text-white/85 hover:border-white/35 hover:bg-white/10"
                      >
                        <span className="truncate pr-1">{theme.name}</span>
                        <span className={styles.swatchCluster}>
                          {theme.colors.map((hex, i) => (
                            <span
                              key={hex + i}
                              style={{ "--dot-color": hex } as React.CSSProperties}
                              className={styles.swatchDot}
                            />
                          ))}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono uppercase tracking-wider text-white/60">
                      Wave Gradient Stops ({heroConfig.colors.length})
                    </span>
                    <div className="flex gap-1">
                      {heroConfig.colors.length < 5 && (
                        <button
                          type="button"
                          onClick={() =>
                            setHeroConfig((prev) => ({
                              ...prev,
                              colors: [...prev.colors, "#38bdf8"],
                            }))
                          }
                          className="cursor-pointer rounded bg-white/10 px-2 py-0.5 font-mono text-white/80 hover:bg-white/20"
                        >
                          + Stop
                        </button>
                      )}
                      {heroConfig.colors.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setHeroConfig((prev) => ({
                              ...prev,
                              colors: prev.colors.slice(0, -1),
                            }))
                          }
                          className="cursor-pointer rounded bg-white/10 px-2 py-0.5 font-mono text-white/80 hover:bg-white/20"
                        >
                          - Stop
                        </button>
                      )}
                    </div>
                  </div>

                  {STOP_SLOT_LABELS.slice(0, heroConfig.colors.length).map(
                    (slotLabel, idx) => {
                      const hex = heroConfig.colors[idx] ?? "#f9302e";
                      return (
                        <label
                          key={slotLabel}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="text-white/80">{slotLabel}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-white/60">
                              {hex}
                            </span>
                            <input
                              type="color"
                              value={hex.startsWith("#") ? hex : "#f9302e"}
                              onChange={(e) =>
                                updateColorStop(idx, e.target.value)
                              }
                              className={styles.colorInputSwatch}
                            />
                          </div>
                        </label>
                      );
                    }
                  )}
                </div>

                <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3">
                  <span className="font-mono uppercase tracking-wider text-white/60">
                    Backdrop & Blend Mask Colors
                  </span>

                  <label className="flex items-center justify-between gap-2">
                    <span className="text-white/80">Base Backdrop (--black)</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-white/60">
                        {heroConfig.bgHex}
                      </span>
                      <input
                        type="color"
                        value={heroConfig.bgHex}
                        onChange={(e) =>
                          setHeroConfig((prev) => ({
                            ...prev,
                            bgHex: e.target.value,
                          }))
                        }
                        className={styles.colorInputSwatch}
                      />
                    </div>
                  </label>

                  <label className="flex items-center justify-between gap-2">
                    <span className="text-white/80">
                      Dodge Radial Start (--wm-stop0)
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-white/60">
                        {heroConfig.wmStop0}
                      </span>
                      <input
                        type="color"
                        value={heroConfig.wmStop0}
                        onChange={(e) =>
                          setHeroConfig((prev) => ({
                            ...prev,
                            wmStop0: e.target.value,
                          }))
                        }
                        className={styles.colorInputSwatch}
                      />
                    </div>
                  </label>

                  <label className="flex items-center justify-between gap-2">
                    <span className="text-white/80">
                      Dodge Radial End (--wm-stop1)
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-white/60">
                        {heroConfig.wmStop1}
                      </span>
                      <input
                        type="color"
                        value={heroConfig.wmStop1}
                        onChange={(e) =>
                          setHeroConfig((prev) => ({
                            ...prev,
                            wmStop1: e.target.value,
                          }))
                        }
                        className={styles.colorInputSwatch}
                      />
                    </div>
                  </label>

                  <label className="flex items-center justify-between gap-2">
                    <span className="text-white/80">
                      Darken Silhouette (--sil-color)
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-white/60">
                        {heroConfig.silColor}
                      </span>
                      <input
                        type="color"
                        value={heroConfig.silColor}
                        onChange={(e) =>
                          setHeroConfig((prev) => ({
                            ...prev,
                            silColor: e.target.value,
                          }))
                        }
                        className={styles.colorInputSwatch}
                      />
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* TAB 3: SHADER PARAMETERS */}
            {activeTab === "shader" && (
              <div className="flex flex-col gap-3 text-xs">
                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Shader Shape (1–10)</span>
                    <span>#{heroConfig.shape}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={heroConfig.shape}
                    onChange={(e) =>
                      setHeroConfig((prev) => ({
                        ...prev,
                        shape: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full cursor-pointer accent-red-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Scale</span>
                    <span>{heroConfig.scale.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={3.5}
                    step={0.02}
                    value={heroConfig.scale}
                    onChange={(e) =>
                      setHeroConfig((prev) => ({
                        ...prev,
                        scale: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-red-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Rotation</span>
                    <span>{heroConfig.rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={1}
                    value={heroConfig.rotation}
                    onChange={(e) =>
                      setHeroConfig((prev) => ({
                        ...prev,
                        rotation: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-red-500"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Offset X</span>
                      <span>{heroConfig.offsetX.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={-1}
                      max={1}
                      step={0.02}
                      value={heroConfig.offsetX}
                      onChange={(e) =>
                        setHeroConfig((prev) => ({
                          ...prev,
                          offsetX: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-red-500"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Offset Y</span>
                      <span>{heroConfig.offsetY.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={-1}
                      max={1}
                      step={0.02}
                      value={heroConfig.offsetY}
                      onChange={(e) =>
                        setHeroConfig((prev) => ({
                          ...prev,
                          offsetY: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-red-500"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>FBM Grain Intensity</span>
                    <span>{heroConfig.intensity.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.5}
                    step={0.01}
                    value={heroConfig.intensity}
                    onChange={(e) =>
                      setHeroConfig((prev) => ({
                        ...prev,
                        intensity: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-red-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Simplex Noise Overlay</span>
                    <span>{heroConfig.noise.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.4}
                    step={0.01}
                    value={heroConfig.noise}
                    onChange={(e) =>
                      setHeroConfig((prev) => ({
                        ...prev,
                        noise: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-red-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Gradient Softness</span>
                    <span>{heroConfig.softness.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.02}
                    value={heroConfig.softness}
                    onChange={(e) =>
                      setHeroConfig((prev) => ({
                        ...prev,
                        softness: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-red-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Wave Amplitude</span>
                    <span>{heroConfig.waveAmp.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={heroConfig.waveAmp}
                    onChange={(e) =>
                      setHeroConfig((prev) => ({
                        ...prev,
                        waveAmp: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-red-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Animation Speed</span>
                    <span>{heroConfig.speed.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2.5}
                    step={0.05}
                    value={heroConfig.speed}
                    onChange={(e) =>
                      setHeroConfig((prev) => ({
                        ...prev,
                        speed: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-red-500"
                  />
                </label>
              </div>
            )}

            {/* TAB 4: BLEND & MASK LAYERS */}
            {activeTab === "layers" && (
              <div className="flex flex-col gap-3 text-xs">
                <div className="flex flex-col gap-2.5 border-b border-white/10 pb-3">
                  <div className="flex items-center justify-between">
                    <span id="lbl-wave-layer" className="text-white/80">
                      WebGL2 Grain Wave (.hero__wave)
                    </span>
                    <Toggle
                      size="sm"
                      checked={showWaveLayer}
                      onChange={setShowWaveLayer}
                      hideLabel
                      aria-labelledby="lbl-wave-layer"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span id="lbl-dodge-layer" className="text-white/80">
                      Color-Dodge Radial Mask (.hero__logo-blend)
                    </span>
                    <Toggle
                      size="sm"
                      checked={showWordmarkDodge}
                      onChange={setShowWordmarkDodge}
                      hideLabel
                      aria-labelledby="lbl-dodge-layer"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span id="lbl-darken-layer" className="text-white/80">
                      Darken Linear Mask (.hero__silhouette)
                    </span>
                    <Toggle
                      size="sm"
                      checked={showSilhouetteDarken}
                      onChange={setShowSilhouetteDarken}
                      hideLabel
                      aria-labelledby="lbl-darken-layer"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span id="lbl-fade-layer" className="text-white/80">
                      Scroll Fade Overlay (.hero__fade)
                    </span>
                    <Toggle
                      size="sm"
                      checked={showScrollFade}
                      onChange={setShowScrollFade}
                      hideLabel
                      aria-labelledby="lbl-fade-layer"
                    />
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block font-mono uppercase tracking-wider text-white/60">
                    Mask Geometry
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: "melon", label: "Melon SVG Wordmark" },
                        { id: "full", label: "Full-Bleed Radial" },
                        { id: "arch", label: "Stage Arch" },
                        { id: "bands", label: "Louver Bands" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setHeroConfig((prev) => ({
                            ...prev,
                            maskStyle: m.id,
                          }))
                        }
                        className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                          heroConfig.maskStyle === m.id
                            ? "border-white bg-white/15 text-white"
                            : "border-white/10 bg-white/5 text-white/70 hover:text-white"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block font-mono uppercase tracking-wider text-white/60">
                    Top Layer Blend Mode
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      "color-dodge",
                      "screen",
                      "overlay",
                      "difference",
                      "hard-light",
                      "normal",
                    ].map((bm) => (
                      <button
                        key={bm}
                        type="button"
                        onClick={() => setDodgeBlendMode(bm)}
                        className={`cursor-pointer rounded-lg border px-2 py-1 text-center font-mono transition-colors ${
                          dodgeBlendMode === bm
                            ? "border-white bg-white/15 text-white"
                            : "border-white/10 bg-white/5 text-white/70 hover:text-white"
                        }`}
                      >
                        {bm}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Silhouette Darken Start</span>
                    <span>{heroConfig.silStart}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    step={2}
                    value={heroConfig.silStart}
                    onChange={(e) =>
                      setHeroConfig((prev) => ({
                        ...prev,
                        silStart: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full cursor-pointer accent-red-500"
                  />
                </label>
              </div>
            )}
          </div>
        )}
      </aside>
    </main>
  );
}
