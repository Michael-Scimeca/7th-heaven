"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Play,
  Pause,
  Copy,
  Check,
} from "lucide-react";
import Toggle from "@/components/Toggle";
import styles from "./UxbertGradient.module.css";

/* ============================================================================
   1. EXACT UXBERT.COM/EN/ARTICLES MINIGL 3D SIMPLEX WAVE MESH SHADERS
      Extracted directly from /assets/ui-components-krT5pv9S.js (class Vg & Bg)
      and /assets/app-d58e8pdn.css (.purple-gradient, .has_mode, .has_overlay)
   ============================================================================ */

const SHADER_NOISE = `
vec3 mod289(vec3 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 mod289(vec4 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x) {
  return mod289(((x * 34.0) + 1.0) * x);
}

vec4 taylorInvSqrt(vec4 r) {
  return 1.79284291400159 - 0.85373472095314 * r;
}

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

const SHADER_BLEND = `
vec3 blendNormal(vec3 base, vec3 blend) {
  return blend;
}

vec3 blendNormal(vec3 base, vec3 blend, float opacity) {
  return (blendNormal(base, blend) * opacity + base * (1.0 - opacity));
}
`;

const VERTEX_SHADER_SOURCE = `
precision highp float;

attribute vec4 position;
attribute vec2 uv;
attribute vec2 uvNorm;

uniform mat4 projectionMatrix;
uniform mat4 modelViewMatrix;
uniform vec2 resolution;
uniform float aspectRatio;

uniform float u_time;
uniform vec4 u_active_colors;
uniform vec2 u_global_noiseFreq;
uniform float u_global_noiseSpeed;

uniform float u_vertDeform_incline;
uniform float u_vertDeform_offsetTop;
uniform float u_vertDeform_offsetBottom;
uniform vec2 u_vertDeform_noiseFreq;
uniform float u_vertDeform_noiseAmp;
uniform float u_vertDeform_noiseSpeed;
uniform float u_vertDeform_noiseFlow;
uniform float u_vertDeform_noiseSeed;

uniform vec3 u_baseColor;

uniform vec3 u_wave0_color;
uniform vec2 u_wave0_noiseFreq;
uniform float u_wave0_noiseSpeed;
uniform float u_wave0_noiseFlow;
uniform float u_wave0_noiseSeed;
uniform float u_wave0_noiseFloor;
uniform float u_wave0_noiseCeil;

uniform vec3 u_wave1_color;
uniform vec2 u_wave1_noiseFreq;
uniform float u_wave1_noiseSpeed;
uniform float u_wave1_noiseFlow;
uniform float u_wave1_noiseSeed;
uniform float u_wave1_noiseFloor;
uniform float u_wave1_noiseCeil;

uniform vec3 u_wave2_color;
uniform vec2 u_wave2_noiseFreq;
uniform float u_wave2_noiseSpeed;
uniform float u_wave2_noiseFlow;
uniform float u_wave2_noiseSeed;
uniform float u_wave2_noiseFloor;
uniform float u_wave2_noiseCeil;

varying vec3 v_color;

${SHADER_NOISE}
${SHADER_BLEND}

void main() {
  float time = u_time * u_global_noiseSpeed;
  vec2 noiseCoord = resolution * uvNorm * u_global_noiseFreq;

  // Front-to-back tilt
  float tilt = resolution.y / 2.0 * uvNorm.y;

  // Left-to-right angle
  float incline = resolution.x * uvNorm.x / 2.0 * u_vertDeform_incline;

  // Up-down shift to offset incline
  float offset = resolution.x / 2.0 * u_vertDeform_incline * mix(u_vertDeform_offsetBottom, u_vertDeform_offsetTop, uv.y);

  // Vertex noise displacement
  float noise = snoise(vec3(
    noiseCoord.x * u_vertDeform_noiseFreq.x + time * u_vertDeform_noiseFlow,
    noiseCoord.y * u_vertDeform_noiseFreq.y,
    time * u_vertDeform_noiseSpeed + u_vertDeform_noiseSeed
  )) * u_vertDeform_noiseAmp;

  // Fade noise to zero at edges
  noise *= 1.0 - pow(abs(uvNorm.y), 2.0);
  noise = max(0.0, noise);

  vec3 pos = vec3(
    position.x,
    position.y + tilt + incline + noise - offset,
    position.z
  );

  v_color = vec3(0.0);
  if (u_active_colors[0] == 1.0) {
    v_color = u_baseColor;
  }

  // Wave Layer 0
  if (u_active_colors[1] == 1.0) {
    float n0 = smoothstep(
      u_wave0_noiseFloor,
      u_wave0_noiseCeil,
      snoise(vec3(
        noiseCoord.x * u_wave0_noiseFreq.x + time * u_wave0_noiseFlow,
        noiseCoord.y * u_wave0_noiseFreq.y,
        time * u_wave0_noiseSpeed + u_wave0_noiseSeed
      )) / 2.0 + 0.5
    );
    v_color = blendNormal(v_color, u_wave0_color, pow(n0, 4.0));
  }

  // Wave Layer 1
  if (u_active_colors[2] == 1.0) {
    float n1 = smoothstep(
      u_wave1_noiseFloor,
      u_wave1_noiseCeil,
      snoise(vec3(
        noiseCoord.x * u_wave1_noiseFreq.x + time * u_wave1_noiseFlow,
        noiseCoord.y * u_wave1_noiseFreq.y,
        time * u_wave1_noiseSpeed + u_wave1_noiseSeed
      )) / 2.0 + 0.5
    );
    v_color = blendNormal(v_color, u_wave1_color, pow(n1, 4.0));
  }

  // Wave Layer 2
  if (u_active_colors[3] == 1.0) {
    float n2 = smoothstep(
      u_wave2_noiseFloor,
      u_wave2_noiseCeil,
      snoise(vec3(
        noiseCoord.x * u_wave2_noiseFreq.x + time * u_wave2_noiseFlow,
        noiseCoord.y * u_wave2_noiseFreq.y,
        time * u_wave2_noiseSpeed + u_wave2_noiseSeed
      )) / 2.0 + 0.5
    );
    v_color = blendNormal(v_color, u_wave2_color, pow(n2, 4.0));
  }

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const FRAGMENT_SHADER_SOURCE = `
precision highp float;

uniform vec2 resolution;
uniform float u_shadow_power;
uniform float u_darken_top;

varying vec3 v_color;

void main() {
  vec3 color = v_color;
  if (u_darken_top == 1.0) {
    vec2 st = gl_FragCoord.xy / resolution.xy;
    color.g -= pow(st.y + sin(-12.0) * st.x, u_shadow_power) * 0.4;
  }
  gl_FragColor = vec4(color, 1.0);
}
`;

/* ============================================================================
   2. UXBERT CONFIGURATION & PRESETS
   ============================================================================ */

export interface UxbertConfig {
  bodyBg: string;
  color1: string; // --gradient-color-1 (#ff498b)
  color2: string; // --gradient-color-2 (#0e36c2)
  color3: string; // --gradient-color-3 (#0b042a)
  color4: string; // --gradient-color-4 (#0b042a)
  amp: number;    // default 320
  seed: number;   // default 5
  freqX: number;  // default 0.00014
  freqY: number;  // default 0.00029
  speed: number;  // multiplier on 5e-6
  angle: number;  // default 0
  darkenTop: boolean;
  hasOverlay: boolean;   // .has_overlay top & bottom #090225 vignette
  hasLightenMode: boolean; // .has_mode (opacity: 0.25; mix-blend-mode: lighten)
  canvasOpacity: number;
  wireframe: boolean;
  showHeroText: boolean;
}

export interface UxbertPreset {
  id: string;
  name: string;
  config: UxbertConfig;
}

const DEFAULT_UXBERT_ARTICLES_CONFIG: UxbertConfig = {
  bodyBg: "#0b042a",
  color1: "#ff498b",
  color2: "#0e36c2",
  color3: "#0b042a",
  color4: "#0b042a",
  amp: 320,
  seed: 5,
  freqX: 0.00014,
  freqY: 0.00029,
  speed: 1.0,
  angle: 0,
  darkenTop: false,
  hasOverlay: true,
  hasLightenMode: true,
  canvasOpacity: 0.25,
  wireframe: false,
  showHeroText: true,
};

export const UXBERT_PRESETS: readonly UxbertPreset[] = [
  {
    id: "uxbert-articles-exact",
    name: "01 • UXBERT Articles (.purple-gradient)",
    config: DEFAULT_UXBERT_ARTICLES_CONFIG,
  },
  {
    id: "uxbert-articles-vivid",
    name: "02 • UXBERT Vivid (100% Opacity)",
    config: {
      ...DEFAULT_UXBERT_ARTICLES_CONFIG,
      hasLightenMode: false,
      canvasOpacity: 0.85,
    },
  },
  {
    id: "uxbert-blue-gradient",
    name: "03 • UXBERT .blue-gradient",
    config: {
      ...DEFAULT_UXBERT_ARTICLES_CONFIG,
      color1: "#ff498b",
      color2: "#ff498b",
      color3: "#0b042a",
      color4: "#0b042a",
      canvasOpacity: 0.35,
    },
  },
  {
    id: "jjettas-uxbert-wave",
    name: "04 • JJettas Purple & Gold Wave",
    config: {
      ...DEFAULT_UXBERT_ARTICLES_CONFIG,
      bodyBg: "#1a0e30",
      color1: "#f2c766",
      color2: "#4f2bab",
      color3: "#2c1352",
      color4: "#9e6de9",
      hasLightenMode: false,
      canvasOpacity: 0.78,
    },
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
  if (Number.isNaN(num)) return [1, 0.286, 0.545];
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

/* ============================================================================
   3. MINIGL 3D DEFORMED PLANE CANVAS COMPONENT (Vg + Bg)
   ============================================================================ */

function UxbertMiniGlCanvas({
  config,
  isPaused,
}: {
  config: UxbertConfig;
  isPaused: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef<UxbertConfig>(config);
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
    const gl = canvas.getContext("webgl", {
      antialias: true,
      alpha: true,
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

    gl.useProgram(program);

    const posBuffer = gl.createBuffer();
    const uvBuffer = gl.createBuffer();
    const uvNormBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();

    const posLoc = gl.getAttribLocation(program, "position");
    const uvLoc = gl.getAttribLocation(program, "uv");
    const uvNormLoc = gl.getAttribLocation(program, "uvNorm");

    let width = window.innerWidth;
    const height = 600; // Exact Vg.height = 600 from uxbert.com
    let indexCount = 0;

    const rebuildPlaneGeometry = () => {
      width = Math.max(window.innerWidth, 320);
      const renderH = Math.max(window.innerHeight, height);
      canvas.width = width;
      canvas.height = renderH;
      gl.viewport(0, 0, width, renderH);

      // Exact density [0.06, 0.16] from uxbert.com Vg.conf.density
      const xSegCount = Math.min(140, Math.max(16, Math.ceil(width * 0.06)));
      const ySegCount = Math.min(140, Math.max(16, Math.ceil(height * 0.16)));
      const vertexCount = (xSegCount + 1) * (ySegCount + 1);
      const quadCount = xSegCount * ySegCount * 2;

      const positions = new Float32Array(3 * vertexCount);
      const uvs = new Float32Array(2 * vertexCount);
      const uvNorms = new Float32Array(2 * vertexCount);
      const indices = new Uint16Array(3 * quadCount);

      const minX = width / -2;
      const minY = renderH / -2;
      const stepX = width / xSegCount;
      const stepY = renderH / ySegCount;

      for (let y = 0; y <= ySegCount; y++) {
        const py = minY + y * stepY;
        for (let x = 0; x <= xSegCount; x++) {
          const px = minX + x * stepX;
          const i = y * (xSegCount + 1) + x;

          // Orientation "xz": x -> pos.x, -py -> pos.z, pos.y = 0
          positions[3 * i] = px;
          positions[3 * i + 1] = 0;
          positions[3 * i + 2] = -py;

          uvs[2 * i] = x / xSegCount;
          uvs[2 * i + 1] = 1 - y / ySegCount;

          uvNorms[2 * i] = (x / xSegCount) * 2 - 1;
          uvNorms[2 * i + 1] = 1 - (y / ySegCount) * 2;

          if (x < xSegCount && y < ySegCount) {
            const q = y * xSegCount + x;
            indices[6 * q] = i;
            indices[6 * q + 1] = i + 1 + xSegCount;
            indices[6 * q + 2] = i + 1;
            indices[6 * q + 3] = i + 1;
            indices[6 * q + 4] = i + 1 + xSegCount;
            indices[6 * q + 5] = i + 2 + xSegCount;
          }
        }
      }

      indexCount = indices.length;

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
      if (posLoc >= 0) {
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
      if (uvLoc >= 0) {
        gl.enableVertexAttribArray(uvLoc);
        gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, uvNormBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, uvNorms, gl.STATIC_DRAW);
      if (uvNormLoc >= 0) {
        gl.enableVertexAttribArray(uvNormLoc);
        gl.vertexAttribPointer(uvNormLoc, 2, gl.FLOAT, false, 0, 0);
      }

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    };

    rebuildPlaneGeometry();
    window.addEventListener("resize", rebuildPlaneGeometry, { passive: true });

    const u = (name: string) => gl.getUniformLocation(program, name);
    const identityMat = new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);

    // Exact initial time seed from uxbert.com Vg: this.t = 1253106
    let simTime = 1253106;
    let lastNow = performance.now();
    let rafId: number | null = null;
    let isDisposed = false;

    const render = (now: number) => {
      if (isDisposed) return;
      const dt = Math.min(now - lastNow, 1000 / 15);
      lastNow = now;

      const cfg = configRef.current;
      if (!pausedRef.current) {
        simTime += dt * cfg.speed;
      }

      const w = canvas.width;
      const h = canvas.height;
      const near = -2000;
      const far = 2000;
      const projMat = new Float32Array([
        2 / w, 0, 0, 0,
        0, 2 / h, 0, 0,
        0, 0, 2 / (near - far), 0,
        0, 0, 0, 1,
      ]);

      gl.useProgram(program);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.uniformMatrix4fv(u("projectionMatrix"), false, projMat);
      gl.uniformMatrix4fv(u("modelViewMatrix"), false, identityMat);
      gl.uniform2f(u("resolution"), w, h);
      gl.uniform1f(u("aspectRatio"), w / Math.max(h, 1));

      gl.uniform1f(u("u_time"), simTime);
      gl.uniform1f(u("u_shadow_power"), w < 600 ? 5.0 : 6.0);
      gl.uniform1f(u("u_darken_top"), cfg.darkenTop ? 1.0 : 0.0);
      gl.uniform4f(u("u_active_colors"), 1.0, 1.0, 1.0, 1.0);
      gl.uniform2f(u("u_global_noiseFreq"), cfg.freqX, cfg.freqY);
      gl.uniform1f(u("u_global_noiseSpeed"), 0.000005);

      const incline = Math.sin(cfg.angle) / Math.max(Math.cos(cfg.angle), 0.001);
      gl.uniform1f(u("u_vertDeform_incline"), incline);
      gl.uniform1f(u("u_vertDeform_offsetTop"), -0.5);
      gl.uniform1f(u("u_vertDeform_offsetBottom"), -0.5);
      gl.uniform2f(u("u_vertDeform_noiseFreq"), 3.0, 1.0);
      gl.uniform1f(u("u_vertDeform_noiseAmp"), cfg.amp);
      gl.uniform1f(u("u_vertDeform_noiseSpeed"), 5.0);
      gl.uniform1f(u("u_vertDeform_noiseFlow"), 3.0);
      gl.uniform1f(u("u_vertDeform_noiseSeed"), cfg.seed);

      gl.uniform3fv(u("u_baseColor"), hexToRgbUnit(cfg.color1));

      const waveColors = [cfg.color2, cfg.color3, cfg.color4];
      for (let i = 0; i < 3; i++) {
        const e = i + 1;
        gl.uniform3fv(u(`u_wave${i}_color`), hexToRgbUnit(waveColors[i]));
        gl.uniform2f(
          u(`u_wave${i}_noiseFreq`),
          2 + e / 4,
          3 + e / 4
        );
        gl.uniform1f(u(`u_wave${i}_noiseSpeed`), 50 + 0.3 * e);
        gl.uniform1f(u(`u_wave${i}_noiseFlow`), 61.5 + 0.3 * e);
        gl.uniform1f(u(`u_wave${i}_noiseSeed`), cfg.seed + 10 * e);
        gl.uniform1f(u(`u_wave${i}_noiseFloor`), 0.1);
        gl.uniform1f(u(`u_wave${i}_noiseCeil`), 0.63 + 0.07 * e);
      }

      gl.drawElements(
        cfg.wireframe ? gl.LINES : gl.TRIANGLES,
        indexCount,
        gl.UNSIGNED_SHORT,
        0
      );

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      isDisposed = true;
      window.removeEventListener("resize", rebuildPlaneGeometry);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (posBuffer) gl.deleteBuffer(posBuffer);
      if (uvBuffer) gl.deleteBuffer(uvBuffer);
      if (uvNormBuffer) gl.deleteBuffer(uvNormBuffer);
      if (indexBuffer) gl.deleteBuffer(indexBuffer);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.gradientCanvas} />;
}

/* ============================================================================
   4. MAIN UXBERT ARTICLES TEST PAGE
   ============================================================================ */

export default function UxbertGradientClient() {
  const [activePresetId, setActivePresetId] = useState<string>(
    UXBERT_PRESETS[0].id
  );
  const [config, setConfig] = useState<UxbertConfig>(UXBERT_PRESETS[0].config);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const selectPreset = useCallback((preset: UxbertPreset) => {
    setActivePresetId(preset.id);
    setConfig({ ...preset.config });
  }, []);

  const handleCopyConfig = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }, [config]);

  const rootVars = {
    "--ux-body-bg": config.bodyBg,
    "--ux-canvas-opacity": String(config.canvasOpacity),
  } as React.CSSProperties;

  return (
    <main id="uxbert-gradient-page" style={rootVars} className={styles.pageRoot}>
      {/* EXACT UXBERT .hero_media.full_bg.has_overlay.has_mode BACKGROUND */}
      <div
        aria-hidden="true"
        className={`${styles.heroMedia} ${
          config.hasOverlay ? styles.hasOverlay : ""
        } ${config.hasLightenMode ? styles.hasMode : styles.hasModeFull}`}
      >
        <UxbertMiniGlCanvas config={config} isPaused={isPaused} />
      </div>

      {/* OPTIONAL UXBERT ARTICLES HERO TYPOGRAPHY PREVIEW */}
      {config.showHeroText && (
        <header className={styles.heroContent}>
          <h1 className="font-heading text-display uppercase text-white">
            Our Thoughts
          </h1>
          <p className="mt-3 max-w-xl font-sans text-body text-white/80">
            We share news and articles from the UX world
          </p>
        </header>
      )}

      {/* FLOATING RIGHT-HAND TUNER */}
      <aside
        aria-label="UXBERT Articles Background Tuner"
        className={styles.inspectorAside}
      >
        <div className="flex items-center justify-between gap-2 p-4">
          <div className="flex items-center gap-2 font-mono text-caption font-bold uppercase text-white">
            <SlidersHorizontal className="size-4 text-action" />
            <span>UXBERT Articles Background</span>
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
              onClick={() => selectPreset(UXBERT_PRESETS[0])}
              aria-label="Reset to exact uxbert.com/en/articles config"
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
            <div className="flex flex-col gap-3 text-caption">
              {/* Presets */}
              <div>
                <span className="mb-1.5 block font-mono uppercase text-white/60">
                  Presets
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {UXBERT_PRESETS.map((preset) => {
                    const isSelected = preset.id === activePresetId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => selectPreset(preset)}
                        className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                          isSelected
                            ? "border-white bg-white/20 text-white"
                            : "border-white/10 bg-white/5 text-white/75 hover:border-white/30 hover:text-white"
                        }`}
                      >
                        <span className="truncate pr-2">{preset.name}</span>
                        <span className={styles.swatchCluster}>
                          {[
                            { slot: "c1", hex: preset.config.color1 },
                            { slot: "c2", hex: preset.config.color2 },
                            { slot: "c3", hex: preset.config.color3 },
                            { slot: "c4", hex: preset.config.color4 },
                          ].map((item) => (
                            <span
                              key={`${preset.id}-${item.slot}`}
                              style={
                                { "--dot-color": item.hex } as React.CSSProperties
                              }
                              className={styles.swatchDot}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4 CSS Gradient Colors + Body Background */}
              <div className="flex flex-col gap-2 border-t border-white/10 pt-3">
                <span className="font-mono uppercase text-white/60">
                  UXBERT .purple-gradient Colors
                </span>
                {(
                  [
                    { key: "bodyBg", label: "Body Background (#0b042a)" },
                    { key: "color1", label: "--gradient-color-1 (#ff498b)" },
                    { key: "color2", label: "--gradient-color-2 (#0e36c2)" },
                    { key: "color3", label: "--gradient-color-3 (#0b042a)" },
                    { key: "color4", label: "--gradient-color-4 (#0b042a)" },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-white/80">{item.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-white/60">
                        {config[item.key]}
                      </span>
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
                    </div>
                  </label>
                ))}
              </div>

              {/* Toggles for .has_mode, .has_overlay, wireframe, hero text */}
              <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3">
                <div className="flex items-center justify-between">
                  <span id="lbl-ux-lighten" className="text-white/80">
                    .has_mode (mix-blend-mode: lighten)
                  </span>
                  <Toggle
                    size="sm"
                    checked={config.hasLightenMode}
                    onChange={(v) =>
                      setConfig((prev) => ({ ...prev, hasLightenMode: v }))
                    }
                    hideLabel
                    aria-labelledby="lbl-ux-lighten"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span id="lbl-ux-overlay" className="text-white/80">
                    .has_overlay (#090225 Top/Bottom Fade)
                  </span>
                  <Toggle
                    size="sm"
                    checked={config.hasOverlay}
                    onChange={(v) =>
                      setConfig((prev) => ({ ...prev, hasOverlay: v }))
                    }
                    hideLabel
                    aria-labelledby="lbl-ux-overlay"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span id="lbl-ux-wireframe" className="text-white/80">
                    3D Mesh Wireframe
                  </span>
                  <Toggle
                    size="sm"
                    checked={config.wireframe}
                    onChange={(v) =>
                      setConfig((prev) => ({ ...prev, wireframe: v }))
                    }
                    hideLabel
                    aria-labelledby="lbl-ux-wireframe"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span id="lbl-ux-herotext" className="text-white/80">
                    Show &ldquo;Our Thoughts&rdquo; Hero Title
                  </span>
                  <Toggle
                    size="sm"
                    checked={config.showHeroText}
                    onChange={(v) =>
                      setConfig((prev) => ({ ...prev, showHeroText: v }))
                    }
                    hideLabel
                    aria-labelledby="lbl-ux-herotext"
                  />
                </div>
              </div>

              {/* Sliders */}
              <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3">
                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Canvas Opacity (.has_mode = 25%)</span>
                    <span>{Math.round(config.canvasOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.01}
                    value={config.canvasOpacity}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        canvasOpacity: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-pink-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Wave Amplitude (amp: 320)</span>
                    <span>{config.amp}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={640}
                    step={10}
                    value={config.amp}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        amp: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-pink-500"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-white/75">
                    <span>Animation Speed</span>
                    <span>{config.speed.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={3}
                    step={0.05}
                    value={config.speed}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        speed: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full cursor-pointer accent-pink-500"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Freq X</span>
                      <span>{(config.freqX * 10000).toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.00004}
                      max={0.0005}
                      step={0.00001}
                      value={config.freqX}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          freqX: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-pink-500"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Freq Y</span>
                      <span>{(config.freqY * 10000).toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.00004}
                      max={0.0006}
                      step={0.00001}
                      value={config.freqY}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          freqY: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-pink-500"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>
    </main>
  );
}

