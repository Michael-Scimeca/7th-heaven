"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Copy,
  Check,
  Play,
  Pause,
  Eye,
  EyeOff,
} from "lucide-react";
import Toggle from "@/components/Toggle";
import styles from "./PrismGradient.module.css";

/* ============================================================================
   PRISM MESH CANVAS GRADIENT — WEBGL2 SHADER + CANVAS 2D FALLBACK
   Recreated from reference composition:
   - Upper cobalt-to-cerulean organic scalloped canopy + electric cyan & mint right lobe
   - Warm solar gold, tangerine amber core, and diagonal coral-rose ribbon
   - Dusty mauve-lavender optical bridge between blue top and warm left
   - Vivid hot magenta / fuchsia bloom at bottom-left fading through blush peach
   - Luminous icy aqua-mint mist on mid-right into sunlit pastel cream bottom-right
   - Fine photographic film grain + interleaved gradient dithering (zero banding)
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
uniform float uTime;
uniform vec2 uPointer;
uniform float uParallax;
uniform float uSpeed;
uniform float uWarp;
uniform float uSoftness;
uniform float uGrain;
uniform float uSaturation;

uniform vec3 uBlueLeft;
uniform vec3 uBlueMid;
uniform vec3 uCyanRight;
uniform vec3 uMintRight;
uniform vec3 uAmberCore;
uniform vec3 uGoldLeft;
uniform vec3 uCoralRibbon;
uniform vec3 uMagentaBottom;
uniform vec3 uCreamBase;
uniform vec3 uIceMist;

// Smooth 2D value noise for organic cloud-like mesh flow
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = rot * p * 1.92;
    a *= 0.5;
  }
  return v;
}

// Soft anisotropic Gaussian lobe in top-down UV space
float lobe(vec2 p, vec2 center, vec2 radius, float angle) {
  vec2 d = p - center;
  float c = cos(angle);
  float s = sin(angle);
  vec2 r = vec2(c * d.x - s * d.y, s * d.x + c * d.y) / radius;
  return exp(-dot(r, r) * 1.55);
}

// Distance to line segment for the diagonal coral-salmon ribbon
float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// Interleaved gradient noise for banding-free 8-bit output
float ign(vec2 fragCoord) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(fragCoord, magic.xy)));
}

void main() {
  // Top-down normalized coords: (0,0) top-left, (1,1) bottom-right
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  float t = uTime * uSpeed;

  // Subtle pointer parallax
  vec2 pointerOffset = (uPointer - 0.5) * 0.045 * uParallax;

  // Low-frequency organic domain warp matching the dreamy optical blur
  float n1 = fbm(uv * 2.1 + vec2(t * 0.14, -t * 0.09)) - 0.5;
  float n2 = fbm(uv * 2.4 + vec2(-t * 0.11, t * 0.13) + 7.3) - 0.5;
  vec2 p = uv + vec2(n1, n2) * uWarp + pointerOffset;

  float soft = max(0.45, uSoftness);

  // 1. Base pastel daylight canvas: sunlit cream -> icy aqua-mint right -> soft blush lower-left
  vec3 col = uCreamBase;
  float iceW = lobe(p, vec2(0.87, 0.58), vec2(0.32, 0.30) * soft, -0.2);
  col = mix(col, uIceMist, clamp(iceW * 0.92, 0.0, 1.0));

  float blushW = lobe(p, vec2(0.16, 0.78), vec2(0.38, 0.24) * soft, 0.15);
  col = mix(col, mix(uCreamBase, vec3(1.0, 0.72, 0.78), 0.72), clamp(blushW * 0.85, 0.0, 1.0));

  // 2. Warm golden-yellow left/mid solar field
  float goldLeftW = lobe(
    p,
    vec2(0.17 + sin(t * 0.35) * 0.02, 0.55 + cos(t * 0.28) * 0.02),
    vec2(0.36, 0.29) * soft,
    0.25
  );
  col = mix(col, uGoldLeft, clamp(goldLeftW * 0.92, 0.0, 1.0));

  // Bright gold-yellow lower-right curve hugging beneath the coral ribbon
  float goldCurveW = lobe(
    p,
    vec2(0.61 + cos(t * 0.3) * 0.02, 0.64 + sin(t * 0.32) * 0.02),
    vec2(0.24, 0.18) * soft,
    -0.55
  );
  col = mix(col, mix(uGoldLeft, vec3(1.0, 0.82, 0.05), 0.65), clamp(goldCurveW * 0.88, 0.0, 1.0));

  // Far-left tangerine-orange edge glow
  float leftOrangeW = lobe(
    p,
    vec2(0.01, 0.37 + sin(t * 0.4) * 0.02),
    vec2(0.18, 0.20) * soft,
    -0.3
  );
  col = mix(col, uAmberCore, clamp(leftOrangeW * 0.95, 0.0, 1.0));

  // Center fiery amber-orange heart
  float centerOrangeW = lobe(
    p,
    vec2(0.47 + sin(t * 0.25) * 0.025, 0.64 + cos(t * 0.31) * 0.02),
    vec2(0.26, 0.21) * soft,
    -0.25
  );
  col = mix(col, uAmberCore, clamp(centerOrangeW * 0.92, 0.0, 1.0));

  // Diagonal glowing coral-salmon-pink ribbon sweeping from center up-right
  float dRibbon = segDist(
    p,
    vec2(0.46, 0.63 + sin(t * 0.28) * 0.015),
    vec2(0.79, 0.36 + cos(t * 0.24) * 0.015)
  );
  float ribbonW = exp(-pow(dRibbon / (0.145 * soft), 2.0) * 1.45);
  col = mix(col, uCoralRibbon, clamp(ribbonW * 0.86, 0.0, 1.0));

  // Soft warm peach-pink transition between amber and bottom magenta
  float peachBridgeW = lobe(p, vec2(0.26, 0.84), vec2(0.32, 0.18) * soft, 0.1);
  col = mix(col, mix(uCoralRibbon, uCreamBase, 0.42), clamp(peachBridgeW * 0.78, 0.0, 1.0));

  // 3. Vivid hot magenta / fuchsia bloom at bottom-left
  float magentaW = lobe(
    p,
    vec2(0.10 + sin(t * 0.26) * 0.02, 1.01),
    vec2(0.38, 0.18) * soft,
    0.16
  );
  col = mix(col, uMagentaBottom, clamp(magentaW * 0.98, 0.0, 1.0));

  // 4. Upper-left dusty mauve / lavender optical haze bridging blue & warm left
  float mauveW = lobe(
    p,
    vec2(0.19 + cos(t * 0.22) * 0.02, 0.24 + sin(t * 0.29) * 0.015),
    vec2(0.25, 0.17) * soft,
    0.35
  );
  vec3 mauveTone = mix(uBlueLeft, uCoralRibbon, 0.58);
  col = mix(col, mauveTone, clamp(mauveW * 0.84, 0.0, 1.0));

  // 5. Upper cobalt -> cerulean -> electric cyan organic canopy
  // Sculpted horizon contour matching the reference wave profile
  float wave =
    0.20
    - 0.06 * exp(-pow((p.x - 0.17) / 0.16, 2.0))
    + 0.21 * exp(-pow((p.x - 0.54) / 0.23, 2.0))
    + 0.07 * exp(-pow((p.x - 0.82) / 0.14, 2.0))
    + 0.20 * smoothstep(0.76, 1.04, p.x)
    + 0.022 * sin(p.x * 7.5 + t * 0.45) * 0.55;

  float edgeSoft = 0.155 * soft;
  float canopyMask = 1.0 - smoothstep(wave - edgeSoft, wave + edgeSoft, p.y);

  // Horizontal & vertical color evolution inside the blue canopy
  vec3 canopyCol = mix(uBlueLeft, uBlueMid, smoothstep(0.14, 0.62, p.x));
  // Richer deep royal blue along the upper-left ceiling
  canopyCol = mix(canopyCol, uBlueLeft * 0.92, smoothstep(0.28, 0.0, p.y) * (1.0 - smoothstep(0.25, 0.65, p.x)));
  // Bright electric azure/cyan sweep at top-right
  float cyanSweep = smoothstep(0.68, 0.96, p.x) * (1.0 - smoothstep(0.0, 0.55, p.y));
  canopyCol = mix(canopyCol, uCyanRight, clamp(cyanSweep * 0.95, 0.0, 1.0));

  // Deeper cobalt crease near x = 0.82 separating teal-blue from bright cyan
  float cobaltCrease = lobe(p, vec2(0.81, 0.18), vec2(0.14, 0.16) * soft, -0.4);
  canopyCol = mix(canopyCol, uBlueLeft, clamp(cobaltCrease * 0.62, 0.0, 1.0));

  // Optical violet-rose fringe along the lower edge of the canopy on the left-center
  float fringeBand = exp(-pow((p.y - wave) / (0.11 * soft), 2.0)) * (1.0 - smoothstep(0.55, 0.85, p.x));
  col = mix(col, mix(uBlueMid, uCoralRibbon, 0.48), clamp(fringeBand * 0.34, 0.0, 1.0));

  // Composite canopy smoothly over the warm field
  col = mix(col, canopyCol, clamp(canopyMask * 0.96, 0.0, 1.0));

  // 6. Vivid emerald-mint / aqua bloom on the far right edge below the top-right cyan
  float mintLobe = lobe(
    p,
    vec2(0.95, 0.37 + sin(t * 0.33) * 0.015),
    vec2(0.13, 0.12) * soft,
    -0.35
  );
  col = mix(col, uMintRight, clamp(mintLobe * 0.90, 0.0, 1.0));

  float brightAquaEdge = lobe(
    p,
    vec2(0.99, 0.34),
    vec2(0.10, 0.15) * soft,
    0.0
  );
  col = mix(col, uCyanRight, clamp(brightAquaEdge * 0.78, 0.0, 1.0));

  // Saturation control (luma-preserving)
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, uSaturation);

  // Subtle photographic film grain + anti-banding dither
  float grainNoise = (hash21(gl_FragCoord.xy + fract(uTime * 1.73) * 100.0) - 0.5) * uGrain;
  float dither = (ign(gl_FragCoord.xy) - 0.5) / 255.0;
  col = clamp(col + grainNoise + dither, 0.0, 1.0);

  fragColor = vec4(col, 1.0);
}`;

interface PrismConfig {
  blueLeft: string;
  blueMid: string;
  cyanRight: string;
  mintRight: string;
  amberCore: string;
  goldLeft: string;
  coralRibbon: string;
  magentaBottom: string;
  creamBase: string;
  iceMist: string;
  speed: number;
  warp: number;
  softness: number;
  grain: number;
  saturation: number;
  parallax: boolean;
}

interface Preset {
  id: string;
  name: string;
  config: PrismConfig;
}

const DEFAULT_CONFIG: PrismConfig = {
  blueLeft: "#0058eb",
  blueMid: "#0087bf",
  cyanRight: "#00d8ff",
  mintRight: "#00e69a",
  amberCore: "#ff7a00",
  goldLeft: "#ffe066",
  coralRibbon: "#ff6685",
  magentaBottom: "#ff14e0",
  creamBase: "#fff2be",
  iceMist: "#cbe9f2",
  speed: 0.45,
  warp: 0.042,
  softness: 1.0,
  grain: 0.028,
  saturation: 1.04,
  parallax: true,
};

const PRESETS: Preset[] = [
  {
    id: "reference",
    name: "Reference Prism",
    config: DEFAULT_CONFIG,
  },
  {
    id: "sunset-velvet",
    name: "Solar Flare",
    config: {
      ...DEFAULT_CONFIG,
      blueLeft: "#1d2be8",
      blueMid: "#4d39c7",
      cyanRight: "#00b8ff",
      mintRight: "#26e3c2",
      amberCore: "#ff5500",
      goldLeft: "#ffd147",
      coralRibbon: "#ff477e",
      magentaBottom: "#e800c8",
      creamBase: "#ffe8b0",
      iceMist: "#d9d4ff",
    },
  },
  {
    id: "arctic-aurora",
    name: "Arctic Aurora",
    config: {
      ...DEFAULT_CONFIG,
      blueLeft: "#0037b8",
      blueMid: "#007aa6",
      cyanRight: "#00f0ff",
      mintRight: "#00f5a0",
      amberCore: "#ff9d2e",
      goldLeft: "#f5f08c",
      coralRibbon: "#ff7aa8",
      magentaBottom: "#c92bff",
      creamBase: "#e8f8f5",
      iceMist: "#b8ebff",
    },
  },
  {
    id: "dream-pastel",
    name: "Pastel Diffuser",
    config: {
      ...DEFAULT_CONFIG,
      blueLeft: "#3b82f6",
      blueMid: "#38a3cc",
      cyanRight: "#67e8f9",
      mintRight: "#5eead4",
      amberCore: "#fb923c",
      goldLeft: "#fde68a",
      coralRibbon: "#fda4af",
      magentaBottom: "#f472b6",
      creamBase: "#fef9db",
      iceMist: "#e0f2fe",
      softness: 1.18,
      saturation: 0.94,
    },
  },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0, 0, 0];
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function renderCanvas2DFallback(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cfg: PrismConfig,
  t: number
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = cfg.creamBase;
  ctx.fillRect(0, 0, width, height);

  const blobs: Array<{
    x: number;
    y: number;
    r: number;
    color: string;
    alpha: number;
  }> = [
    { x: 0.88, y: 0.58, r: 0.45, color: cfg.iceMist, alpha: 0.9 },
    {
      x: 0.16 + Math.sin(t * 0.3) * 0.02,
      y: 0.54,
      r: 0.44,
      color: cfg.goldLeft,
      alpha: 0.9,
    },
    { x: 0.02, y: 0.37, r: 0.25, color: cfg.amberCore, alpha: 0.9 },
    {
      x: 0.48 + Math.sin(t * 0.25) * 0.02,
      y: 0.64,
      r: 0.34,
      color: cfg.amberCore,
      alpha: 0.88,
    },
    { x: 0.65, y: 0.48, r: 0.32, color: cfg.coralRibbon, alpha: 0.82 },
    { x: 0.1, y: 0.98, r: 0.36, color: cfg.magentaBottom, alpha: 0.95 },
    { x: 0.18, y: 0.14, r: 0.48, color: cfg.blueLeft, alpha: 0.95 },
    { x: 0.56, y: 0.18, r: 0.46, color: cfg.blueMid, alpha: 0.95 },
    { x: 0.94, y: 0.12, r: 0.34, color: cfg.cyanRight, alpha: 0.92 },
    { x: 0.96, y: 0.37, r: 0.22, color: cfg.mintRight, alpha: 0.88 },
  ];

  const maxDim = Math.max(width, height);
  for (const b of blobs) {
    const cx = b.x * width;
    const cy = b.y * height;
    const rad = b.r * maxDim * cfg.softness;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    grad.addColorStop(0, b.color);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = b.alpha;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.globalAlpha = 1;
}

const COLOR_FIELDS: Array<{ key: keyof PrismConfig; label: string }> = [
  { key: "blueLeft", label: "Cobalt Top-Left" },
  { key: "blueMid", label: "Cerulean Canopy" },
  { key: "cyanRight", label: "Electric Cyan" },
  { key: "mintRight", label: "Aqua Mint Lobe" },
  { key: "goldLeft", label: "Solar Gold" },
  { key: "amberCore", label: "Tangerine Core" },
  { key: "coralRibbon", label: "Coral Ribbon" },
  { key: "magentaBottom", label: "Hot Magenta" },
  { key: "creamBase", label: "Cream Base" },
  { key: "iceMist", label: "Ice Mist Right" },
];

export default function PrismGradientClient() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [config, setConfig] = useState<PrismConfig>(DEFAULT_CONFIG);
  const [activePresetId, setActivePresetId] = useState<string>("reference");
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(false);
  const [cleanView, setCleanView] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const configRef = useRef<PrismConfig>(config);
  const isPausedRef = useRef<boolean>(isPaused);
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.5 });
  const pointerCurrentRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.5 });

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const selectPreset = useCallback((preset: Preset) => {
    setActivePresetId(preset.id);
    setConfig(preset.config);
  }, []);

  const handleCopyConfig = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(JSON.stringify(configRef.current, null, 2))
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {
        // Clipboard permission denied — ignore silently
      });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const handlePointerMove = (e: PointerEvent) => {
      pointerTargetRef.current = {
        x: e.clientX / Math.max(1, window.innerWidth),
        y: e.clientY / Math.max(1, window.innerHeight),
      };
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });

    let rafId = 0;
    let elapsed = 0;
    let lastTs = performance.now();

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);

      if (vs && fs) {
        const program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);

          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            const vao = gl.createVertexArray();
            const vbo = gl.createBuffer();
            gl.bindVertexArray(vao);
            gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
              gl.STATIC_DRAW
            );
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

            const loc = {
              uResolution: gl.getUniformLocation(program, "uResolution"),
              uTime: gl.getUniformLocation(program, "uTime"),
              uPointer: gl.getUniformLocation(program, "uPointer"),
              uParallax: gl.getUniformLocation(program, "uParallax"),
              uSpeed: gl.getUniformLocation(program, "uSpeed"),
              uWarp: gl.getUniformLocation(program, "uWarp"),
              uSoftness: gl.getUniformLocation(program, "uSoftness"),
              uGrain: gl.getUniformLocation(program, "uGrain"),
              uSaturation: gl.getUniformLocation(program, "uSaturation"),
              uBlueLeft: gl.getUniformLocation(program, "uBlueLeft"),
              uBlueMid: gl.getUniformLocation(program, "uBlueMid"),
              uCyanRight: gl.getUniformLocation(program, "uCyanRight"),
              uMintRight: gl.getUniformLocation(program, "uMintRight"),
              uAmberCore: gl.getUniformLocation(program, "uAmberCore"),
              uGoldLeft: gl.getUniformLocation(program, "uGoldLeft"),
              uCoralRibbon: gl.getUniformLocation(program, "uCoralRibbon"),
              uMagentaBottom: gl.getUniformLocation(program, "uMagentaBottom"),
              uCreamBase: gl.getUniformLocation(program, "uCreamBase"),
              uIceMist: gl.getUniformLocation(program, "uIceMist"),
            };

            const resize = () => {
              const dpr = Math.min(window.devicePixelRatio || 1, 2);
              const w = Math.max(1, Math.floor(window.innerWidth * dpr));
              const h = Math.max(1, Math.floor(window.innerHeight * dpr));
              if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
              }
              gl.viewport(0, 0, w, h);
            };

            resize();
            window.addEventListener("resize", resize);

            const draw = (now: number) => {
              const dt = Math.min(0.05, (now - lastTs) / 1000);
              lastTs = now;

              if (!isPausedRef.current && !prefersReducedMotion) {
                elapsed += dt;
              }

              const cfg = configRef.current;
              const cur = pointerCurrentRef.current;
              const tgt = pointerTargetRef.current;
              cur.x += (tgt.x - cur.x) * 0.06;
              cur.y += (tgt.y - cur.y) * 0.06;

              gl.useProgram(program);
              gl.bindVertexArray(vao);

              gl.uniform2f(loc.uResolution, canvas.width, canvas.height);
              gl.uniform1f(loc.uTime, elapsed);
              gl.uniform2f(loc.uPointer, cur.x, cur.y);
              gl.uniform1f(loc.uParallax, cfg.parallax ? 1.0 : 0.0);
              gl.uniform1f(loc.uSpeed, cfg.speed);
              gl.uniform1f(loc.uWarp, cfg.warp);
              gl.uniform1f(loc.uSoftness, cfg.softness);
              gl.uniform1f(loc.uGrain, cfg.grain);
              gl.uniform1f(loc.uSaturation, cfg.saturation);

              gl.uniform3fv(loc.uBlueLeft, hexToRgb(cfg.blueLeft));
              gl.uniform3fv(loc.uBlueMid, hexToRgb(cfg.blueMid));
              gl.uniform3fv(loc.uCyanRight, hexToRgb(cfg.cyanRight));
              gl.uniform3fv(loc.uMintRight, hexToRgb(cfg.mintRight));
              gl.uniform3fv(loc.uAmberCore, hexToRgb(cfg.amberCore));
              gl.uniform3fv(loc.uGoldLeft, hexToRgb(cfg.goldLeft));
              gl.uniform3fv(loc.uCoralRibbon, hexToRgb(cfg.coralRibbon));
              gl.uniform3fv(loc.uMagentaBottom, hexToRgb(cfg.magentaBottom));
              gl.uniform3fv(loc.uCreamBase, hexToRgb(cfg.creamBase));
              gl.uniform3fv(loc.uIceMist, hexToRgb(cfg.iceMist));

              gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
              rafId = window.requestAnimationFrame(draw);
            };

            rafId = window.requestAnimationFrame(draw);

            return () => {
              window.cancelAnimationFrame(rafId);
              window.removeEventListener("resize", resize);
              window.removeEventListener("pointermove", handlePointerMove);
              gl.deleteBuffer(vbo);
              gl.deleteVertexArray(vao);
              gl.deleteProgram(program);
              gl.deleteShader(vs);
              gl.deleteShader(fs);
            };
          }
          gl.deleteProgram(program);
        }
      }
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
    }

    // Canvas 2D fallback when WebGL2 is unavailable
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return () => {
        window.removeEventListener("pointermove", handlePointerMove);
      };
    }

    const resize2d = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    };

    resize2d();
    window.addEventListener("resize", resize2d);

    const draw2d = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!isPausedRef.current && !prefersReducedMotion) {
        elapsed += dt;
      }
      renderCanvas2DFallback(
        ctx,
        canvas.width,
        canvas.height,
        configRef.current,
        elapsed
      );
      rafId = window.requestAnimationFrame(draw2d);
    };

    rafId = window.requestAnimationFrame(draw2d);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize2d);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <main className={styles.pageRoot}>
      <div className={styles.canvasLayer} aria-hidden="true">
        <canvas ref={canvasRef} className={styles.gradientCanvas} />
      </div>

      <div
        className={`${styles.contentWrap} ${cleanView ? styles.contentHidden : ""}`}
      >
        <header className={styles.heroHeader}>
          <h1 className={styles.heroTitle}>Prism Canvas Gradient</h1>
          <p className={`text-body ${styles.heroSubtitle}`}>
            Full-bleed organic mesh gradient rendered live on HTML5 Canvas via a
            domain-warped WebGL2 fragment shader with an automatic Canvas 2D
            fallback.
          </p>

          <div className={styles.presetDock} role="group" aria-label="Color presets">
            {PRESETS.map((preset) => {
              const isActive = preset.id === activePresetId;
              const dots = [
                preset.config.blueLeft,
                preset.config.cyanRight,
                preset.config.amberCore,
                preset.config.magentaBottom,
              ];
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset)}
                  className={`${styles.presetBtn} ${isActive ? styles.presetBtnActive : ""}`}
                >
                  <span className={styles.swatchCluster} aria-hidden="true">
                    {dots.map((hex, i) => (
                      <span
                        key={`${preset.id}-${i}`}
                        style={{ "--dot-color": hex } as React.CSSProperties}
                        className={styles.swatchDot}
                      />
                    ))}
                  </span>
                  <span>{preset.name}</span>
                </button>
              );
            })}
          </div>
        </header>
      </div>

      {cleanView ? (
        <button
          type="button"
          onClick={() => setCleanView(false)}
          className={styles.floatingRevealBtn}
          aria-label="Show controls"
        >
          <Eye className="size-4" />
          <span>Show Controls</span>
        </button>
      ) : (
        <aside
          aria-label="Prism Canvas Gradient Controls"
          className={styles.inspectorAside}
        >
          <div className="flex items-center justify-between gap-2 p-4">
            <div className="flex items-center gap-2 font-mono text-caption font-bold uppercase text-white">
              <SlidersHorizontal className="size-4" />
              <span>Canvas Tuner</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCleanView(true)}
                aria-label="Hide UI to inspect full canvas"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                <EyeOff className="size-3.5" />
              </button>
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
                onClick={() => selectPreset(PRESETS[0])}
                aria-label="Reset to reference preset"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                <RotateCcw className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setInspectorOpen((o) => !o)}
                aria-label={
                  inspectorOpen ? "Collapse controls" : "Expand controls"
                }
                aria-expanded={inspectorOpen}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                {inspectorOpen ? (
                  <ChevronUp className="size-4" />
                ) : (
                  <ChevronDown className="size-4" />
                )}
              </button>
            </div>
          </div>

          {inspectorOpen && (
            <div className={styles.inspectorBody}>
              <div className="flex flex-col gap-4 text-caption">
                <div className="flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="text-white/80">Pointer Parallax</span>
                  <Toggle
                    checked={config.parallax}
                    onChange={(checked) =>
                      setConfig((prev) => ({ ...prev, parallax: checked }))
                    }
                    label="Pointer Parallax"
                    hideLabel
                    size="sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Motion</span>
                      <span>{config.speed.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={0.05}
                      value={config.speed}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          speed: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Warp</span>
                      <span>{config.warp.toFixed(3)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.14}
                      step={0.004}
                      value={config.warp}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          warp: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Softness</span>
                      <span>{config.softness.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={1.45}
                      step={0.02}
                      value={config.softness}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          softness: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Film Grain</span>
                      <span>{config.grain.toFixed(3)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.1}
                      step={0.004}
                      value={config.grain}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          grain: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <label className="col-span-2 flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-white/75">
                      <span>Saturation</span>
                      <span>{config.saturation.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={1.5}
                      step={0.02}
                      value={config.saturation}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          saturation: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-2 border-t border-white/10 pt-3">
                  <span className="font-mono uppercase text-white/60">
                    Gradient Stops
                  </span>
                  {COLOR_FIELDS.map(({ key, label }) => {
                    const value = config[key] as string;
                    return (
                      <label
                        key={key}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="text-white/80">{label}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-white/55">
                            {value}
                          </span>
                          <input
                            type="color"
                            value={value}
                            onChange={(e) =>
                              setConfig((prev) => ({
                                ...prev,
                                [key]: e.target.value,
                              }))
                            }
                            className={styles.colorInputSwatch}
                          />
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </aside>
      )}
    </main>
  );
}
