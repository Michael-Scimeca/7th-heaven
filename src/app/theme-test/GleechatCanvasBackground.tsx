"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export type ThemeEnvId = "midnight" | "violet" | "light";

interface GleechatCanvasBackgroundProps {
  activeEnv: ThemeEnvId;
  scrollProgress: number;
  menuOpen?: boolean;
  isPaused: boolean;
  parallax: boolean;
  className?: string;
}

interface EnvConfig {
  id: ThemeEnvId;
  backgroundColor: number;
  particleColorA: number;
  particleColorB: number;
  radialActive: boolean;
  radialColors: number[];
  radialAlpha: number;
}

/* 6-Color Theme Palette:
   Crimson Light       #F5323D
   Midnight Blue Med   #15318C
   Yellow Green Darker #C4D628
   Purple Darker       #680E88
   Vivid Violet        #9C06FA
   Forest Green Pure   #18B211
*/
const ENV_CONFIGS: Record<ThemeEnvId, EnvConfig> = {
  midnight: {
    id: "midnight",
    backgroundColor: 0x0e1d52, // Deep Midnight Blue Medium (#15318C family)
    particleColorA: 0xffffff, // Crisp white floating dots
    particleColorB: 0xffffff, // Crisp white floating dots
    radialActive: true,
    radialColors: [0x680e88, 0x15318c, 0xf5323d], // Purple Darker, Midnight Blue, Crimson Light
    radialAlpha: 0.72,
  },
  violet: {
    id: "violet",
    backgroundColor: 0x260636, // Deep Purple Darker (#680E88 family)
    particleColorA: 0xffffff,
    particleColorB: 0xffffff,
    radialActive: true,
    radialColors: [0x9c06fa, 0x18b211, 0x15318c],
    radialAlpha: 0.68,
  },
  light: {
    id: "light",
    backgroundColor: 0xffffff,
    particleColorA: 0x15318c,
    particleColorB: 0xf5323d,
    radialActive: false,
    radialColors: [0xc4d628],
    radialAlpha: 0,
  },
};

/* ============================================================================
   GLSL SHADERS (faithfully mirroring gleechat.com's Three.js shader pipeline)
   ============================================================================ */

const RADIAL_VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const RADIAL_FRAGMENT_SHADER = `
uniform vec3 color;
uniform float uAlpha;
varying vec2 vUv;

float ign(vec2 p) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(p, magic.xy)));
}

void main() {
  float distToCenter = sqrt(dot(vUv - 0.5, vUv - 0.5)) + 0.5;
  float falloff = 1.0 - smoothstep(0.5, 1.0, distToCenter);
  float dither = (ign(gl_FragCoord.xy) - 0.5) / 255.0;
  vec4 customColor = vec4(color, clamp(uAlpha * falloff + dither, 0.0, 1.0));
  gl_FragColor = customColor;
}
`;

// Ashima 3D periodic Perlin noise (pnoise) + soft circular depth-blurred points
const PARTICLE_VERTEX_SHADER = `
uniform float uRandomSeed;
uniform float uTime;
uniform float uSize;
uniform vec3 uSizePerlinLarge;
uniform vec3 uSizePerlinMedium;
uniform vec3 uColorPerlinMedium;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uBlur;
attribute float size;
varying float vAlpha;
varying vec3 vColor;
varying float vBlur;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
vec3 fade(vec3 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

float pnoise(vec3 P, vec3 rep) {
  vec3 Pi0 = mod(floor(P), rep);
  vec3 Pi1 = mod(Pi0 + vec3(1.0), rep);
  Pi0 = mod289(Pi0);
  Pi1 = mod289(Pi1);
  vec3 Pf0 = fract(P);
  vec3 Pf1 = Pf0 - vec3(1.0);
  vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
  vec4 iy = vec4(Pi0.yy, Pi1.yy);
  vec4 iz0 = Pi0.zzzz;
  vec4 iz1 = Pi1.zzzz;

  vec4 ixy = permute(permute(ix) + iy);
  vec4 ixy0 = permute(ixy + iz0);
  vec4 ixy1 = permute(ixy + iz1);

  vec4 gx0 = ixy0 * (1.0 / 7.0);
  vec4 gy0 = fract(floor(gx0) * (1.0 / 7.0)) - 0.5;
  gx0 = fract(gx0);
  vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
  vec4 sz0 = step(gz0, vec4(0.0));
  gx0 -= sz0 * (step(0.0, gx0) - 0.5);
  gy0 -= sz0 * (step(0.0, gy0) - 0.5);

  vec4 gx1 = ixy1 * (1.0 / 7.0);
  vec4 gy1 = fract(floor(gx1) * (1.0 / 7.0)) - 0.5;
  gx1 = fract(gx1);
  vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
  vec4 sz1 = step(gz1, vec4(0.0));
  gx1 -= sz1 * (step(0.0, gx1) - 0.5);
  gy1 -= sz1 * (step(0.0, gy1) - 0.5);

  vec3 g000 = vec3(gx0.x, gy0.x, gz0.x);
  vec3 g100 = vec3(gx0.y, gy0.y, gz0.y);
  vec3 g010 = vec3(gx0.z, gy0.z, gz0.z);
  vec3 g110 = vec3(gx0.w, gy0.w, gz0.w);
  vec3 g001 = vec3(gx1.x, gy1.x, gz1.x);
  vec3 g101 = vec3(gx1.y, gy1.y, gz1.y);
  vec3 g011 = vec3(gx1.z, gy1.z, gz1.z);
  vec3 g111 = vec3(gx1.w, gy1.w, gz1.w);

  vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
  g000 *= norm0.x; g010 *= norm0.y; g100 *= norm0.z; g110 *= norm0.w;
  vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
  g001 *= norm1.x; g011 *= norm1.y; g101 *= norm1.z; g111 *= norm1.w;

  float n000 = dot(g000, Pf0);
  float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
  float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
  float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
  float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
  float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
  float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
  float n111 = dot(g111, Pf1);

  vec3 fade_xyz = fade(Pf0);
  vec4 n_z = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), fade_xyz.z);
  vec2 n_yz = mix(n_z.xy, n_z.zw, fade_xyz.y);
  float n_xyz = mix(n_yz.x, n_yz.y, fade_xyz.x);
  return 2.2 * n_xyz;
}

void main() {
  vec3 newPosition = position;
  vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float sizePerlinLarge = pnoise(
    newPosition * uSizePerlinLarge.x + vec3(0.0, uTime * uSizePerlinLarge.y * 0.0001, 0.0) + vec3(uRandomSeed * 1000.0),
    vec3(104.0)
  ) * uSizePerlinLarge.z;

  float sizePerlinMedium = pnoise(
    newPosition * uSizePerlinMedium.x + vec3(0.0, uTime * uSizePerlinMedium.y * 0.0001, 0.0) + vec3(uRandomSeed * 1000.0),
    vec3(104.0)
  ) * uSizePerlinMedium.z;

  vBlur = sqrt(dot(gl_Position.xyz, gl_Position.xyz)) * uBlur.x;
  vBlur = clamp(vBlur, 0.0, 1.0);
  vBlur = 1.0 - vBlur;

  gl_PointSize = size + sizePerlinLarge + sizePerlinMedium;
  gl_PointSize *= (150.0 / max(1.0, -mvPosition.z));
  gl_PointSize *= uSize;
  gl_PointSize *= 1.0 + vBlur * uBlur.y;
  if (gl_PointSize < 0.0) { gl_PointSize = 0.0; }

  vAlpha = 1.0;
  if (gl_PointSize < 4.0) { vAlpha = gl_PointSize / 4.0; }
  vAlpha *= 1.0 - vBlur;

  float colorPerlinMedium = pnoise(
    newPosition * uColorPerlinMedium.x + vec3(0.0, uTime * uColorPerlinMedium.y * 0.0001, 0.0),
    vec3(104.0)
  ) * uColorPerlinMedium.z;
  vColor = mix(uColorA, uColorB, clamp(colorPerlinMedium * 0.5 + 0.5, 0.0, 1.0));
}
`;

const PARTICLE_FRAGMENT_SHADER = `
uniform float uAlpha;
uniform float uSmoothness;
uniform vec3 uBlur;
varying float vAlpha;
varying vec3 vColor;
varying float vBlur;

void main() {
  float dist = sqrt(dot(gl_PointCoord - 0.5, gl_PointCoord - 0.5)) + 0.5;
  float customAlpha = 1.0 - dist;
  float smoothness = uSmoothness + vBlur * uBlur.z;
  customAlpha = smoothstep(0.0, smoothness, customAlpha);
  customAlpha *= uAlpha * vAlpha;
  gl_FragColor = vec4(vColor, customAlpha);
}
`;

// Smooth crossfade compositor shader (no pixelated tile wipe)
const COMPOSITOR_VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const COMPOSITOR_FRAGMENT_SHADER = `
uniform sampler2D tSource;
uniform sampler2D tDestination;
uniform float uProgress;
varying vec2 vUv;

void main() {
  float t = smoothstep(0.0, 1.0, uProgress);
  vec4 srcCol = texture2D(tSource, vUv);
  vec4 dstCol = texture2D(tDestination, vUv);
  gl_FragColor = mix(srcCol, dstCol, t);
}
`;

interface BuiltEnv {
  config: EnvConfig;
  scene: THREE.Scene;
  target: THREE.WebGLRenderTarget;
  radialMeshes: THREE.Mesh[];
  particleMaterials: THREE.ShaderMaterial[];
  columns: Array<{
    group: THREE.Group;
    planes: THREE.Points[];
  }>;
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
}

function createEnvironment(
  config: EnvConfig,
  width: number,
  height: number
): BuiltEnv {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(config.backgroundColor);

  const target = new THREE.WebGLRenderTarget(width, height, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
  });

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const radialMeshes: THREE.Mesh[] = [];
  const particleMaterials: THREE.ShaderMaterial[] = [];

  // 1. 10 Billboarded Radial Gradient Planes on a Fibonacci Sphere (radius 7000, ±1000 jitter)
  if (config.radialActive) {
    const planeGeo = new THREE.PlaneGeometry(10000, 10000, 1, 1);
    geometries.push(planeGeo);

    const count = 10;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const radius = 7000;

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;

      // Deterministic pseudo-random jitter (±1000)
      const jx = (Math.sin(i * 12.9898) * 0.5) * 2000;
      const jy = (Math.cos(i * 78.233) * 0.5) * 2000;
      const jz = (Math.sin(i * 45.164) * 0.5) * 2000;

      const colorHex = config.radialColors[i % config.radialColors.length];
      const mat = new THREE.ShaderMaterial({
        vertexShader: RADIAL_VERTEX_SHADER,
        fragmentShader: RADIAL_FRAGMENT_SHADER,
        uniforms: {
          color: { value: new THREE.Color(colorHex) },
          uAlpha: { value: config.radialAlpha },
        },
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      materials.push(mat);

      const mesh = new THREE.Mesh(planeGeo, mat);
      mesh.position.set(
        Math.cos(theta) * rAtY * radius + jx,
        y * radius + jy,
        Math.sin(theta) * rAtY * radius + jz
      );
      scene.add(mesh);
      radialMeshes.push(mesh);
    }
  }

  // 2. Infinite Tiled 3D Particle Grid (2x2 XY columns of 3000x3000, 4 Z-planes per column)
  const spaceBetween = 75;
  const particleChance = 0.4;
  const planeSpan = 3000;
  const zSpacing = 750;
  const zCount = 4;

  // Shared particle geometry per plane slot
  const positions: number[] = [];
  const sizes: number[] = [];
  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let x = -planeSpan / 2; x <= planeSpan / 2; x += spaceBetween) {
    for (let y = -planeSpan / 2; y <= planeSpan / 2; y += spaceBetween) {
      if (nextRand() < particleChance) {
        positions.push(x, y, 0);
        sizes.push(4.5 + nextRand() * 4.5);
      }
    }
  }

  const sharedParticleGeo = new THREE.BufferGeometry();
  sharedParticleGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  sharedParticleGeo.setAttribute(
    "size",
    new THREE.Float32BufferAttribute(sizes, 1)
  );
  geometries.push(sharedParticleGeo);

  const columns: BuiltEnv["columns"] = [];
  const colOffsets = [
    [-1500, -1500],
    [1500, -1500],
    [-1500, 1500],
    [1500, 1500],
  ];

  for (let c = 0; c < colOffsets.length; c++) {
    const group = new THREE.Group();
    group.position.set(colOffsets[c][0], colOffsets[c][1], 0);
    const planes: THREE.Points[] = [];

    for (let z = 0; z < zCount; z++) {
      const mat = new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERTEX_SHADER,
        fragmentShader: PARTICLE_FRAGMENT_SHADER,
        uniforms: {
          uRandomSeed: { value: (c * 4 + z) * 0.17 + 0.11 },
          uTime: { value: 0 },
          uSize: { value: 3.1 },
          uSizePerlinLarge: { value: new THREE.Vector3(0.002, 3.0, 6.0) },
          uSizePerlinMedium: { value: new THREE.Vector3(0.043, 0.5, 6.0) },
          uColorPerlinMedium: { value: new THREE.Vector3(0.003, 1.5, 10.0) },
          uColorA: { value: new THREE.Color(config.particleColorA) },
          uColorB: { value: new THREE.Color(config.particleColorB) },
          uBlur: { value: new THREE.Vector3(0.00055, 0.0, 1.4) },
          uAlpha: { value: 0.9 },
          uSmoothness: { value: 0.3 },
        },
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      materials.push(mat);
      particleMaterials.push(mat);

      const pts = new THREE.Points(sharedParticleGeo, mat);
      pts.position.z = -z * zSpacing - 400;
      group.add(pts);
      planes.push(pts);
    }

    scene.add(group);
    columns.push({ group, planes });
  }

  return {
    config,
    scene,
    target,
    radialMeshes,
    particleMaterials,
    columns,
    geometries,
    materials,
  };
}

export default function GleechatCanvasBackground({
  activeEnv,
  scrollProgress,
  menuOpen = false,
  isPaused,
  parallax,
  className = "",
}: GleechatCanvasBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeEnvRef = useRef<ThemeEnvId>(activeEnv);
  const scrollProgressRef = useRef<number>(scrollProgress);
  const menuOpenRef = useRef<boolean>(menuOpen);
  const isPausedRef = useRef<boolean>(isPaused);
  const parallaxRef = useRef<boolean>(parallax);

  // Transition state refs
  const transitionRef = useRef<{
    source: ThemeEnvId;
    destination: ThemeEnvId;
    progress: number;
    active: boolean;
  }>({
    source: activeEnv,
    destination: activeEnv,
    progress: 1,
    active: false,
  });

  useEffect(() => {
    if (activeEnv !== activeEnvRef.current) {
      transitionRef.current = {
        source: activeEnvRef.current,
        destination: activeEnv,
        progress: 0,
        active: true,
      };
      activeEnvRef.current = activeEnv;
    }
  }, [activeEnv]);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    parallaxRef.current = parallax;
  }, [parallax]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const rtW = Math.max(1, Math.floor(window.innerWidth * dpr));
    const rtH = Math.max(1, Math.floor(window.innerHeight * dpr));

    // Shared Gleec-style nested camera rig: mainMover -> slowMover -> camera
    const mainMover = new THREE.Object3D();
    const slowMover = new THREE.Object3D();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      100000
    );
    mainMover.add(slowMover);
    slowMover.add(camera);

    // Build all 3 environments
    const envs: Record<ThemeEnvId, BuiltEnv> = {
      midnight: createEnvironment(ENV_CONFIGS.midnight, rtW, rtH),
      violet: createEnvironment(ENV_CONFIGS.violet, rtW, rtH),
      light: createEnvironment(ENV_CONFIGS.light, rtW, rtH),
    };

    // Fullscreen compositor scene for 32x24 tiled-grid mask wipe
    const compScene = new THREE.Scene();
    const compCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const compGeo = new THREE.PlaneGeometry(2, 2);
    const compMat = new THREE.ShaderMaterial({
      vertexShader: COMPOSITOR_VERTEX_SHADER,
      fragmentShader: COMPOSITOR_FRAGMENT_SHADER,
      uniforms: {
        tSource: { value: envs[activeEnvRef.current].target.texture },
        tDestination: { value: envs[activeEnvRef.current].target.texture },
        uProgress: { value: 1.0 },
      },
      depthTest: false,
      depthWrite: false,
    });
    const compQuad = new THREE.Mesh(compGeo, compMat);
    compScene.add(compQuad);

    const mouse = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      mouse.x = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      mouse.y = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const handleResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const rw = Math.max(1, Math.floor(w * nextDpr));
      const rh = Math.max(1, Math.floor(h * nextDpr));
      (Object.values(envs) as BuiltEnv[]).forEach((env) => {
        env.target.setSize(rw, rh);
      });
    };
    window.addEventListener("resize", handleResize);

    // Spring-damped camera velocity (matching Gleec's acceleration: 0.05, friction: 0.6)
    const camVel = { y: 0, z: 0 };
    const cameraWorldOrigin = new THREE.Vector3();
    let elapsedMs = 0;
    let lastTs = performance.now();
    let rafId = 0;

    const updateEnvScene = (env: BuiltEnv, timeMs: number) => {
      // Seamless 2x2 XY column wrapping around mainMover
      const cx = mainMover.position.x;
      const cy = mainMover.position.y + slowMover.position.y;
      const cz = mainMover.position.z;

      for (const col of env.columns) {
        while (col.group.position.x - cx > 3000) col.group.position.x -= 6000;
        while (col.group.position.x - cx < -3000) col.group.position.x += 6000;
        while (col.group.position.y - cy > 3000) col.group.position.y -= 6000;
        while (col.group.position.y - cy < -3000) col.group.position.y += 6000;

        for (const plane of col.planes) {
          while (plane.position.z - cz > 0) plane.position.z -= 3000;
          while (plane.position.z - cz < -3000) plane.position.z += 3000;
        }
      }

      // Update particle Perlin time
      for (const mat of env.particleMaterials) {
        mat.uniforms.uTime.value = timeMs;
      }

      // Billboard Fibonacci radial gradient planes toward camera
      camera.getWorldPosition(cameraWorldOrigin);
      for (const mesh of env.radialMeshes) {
        mesh.lookAt(cameraWorldOrigin);
      }
    };

    const animate = (now: number) => {
      const dt = Math.min(60, Math.max(1, now - lastTs));
      lastTs = now;

      if (!isPausedRef.current && !prefersReducedMotion) {
        elapsedMs += dt;
      }

      // 1. Continuous Gleec slow vertical drift
      slowMover.position.y = 500 * Math.sin(2e-5 * elapsedMs);

      // 2. Scroll-driven spring-damped 3D camera glide + Gleec menu Z-zoom
      const targetY = -scrollProgressRef.current * 2400;
      const targetZ =
        -scrollProgressRef.current * 900 + (menuOpenRef.current ? 1450 : 0);
      camVel.y = (camVel.y + (targetY - mainMover.position.y) * 0.05) * 0.6;
      camVel.z = (camVel.z + (targetZ - mainMover.position.z) * 0.05) * 0.6;
      mainMover.position.y += camVel.y;
      mainMover.position.z += camVel.z;

      // 3. Pointer 3D parallax & camera tilt (exact Gleec easing formula)
      const mult = parallaxRef.current ? 1 : 0;
      camera.position.x +=
        0.0018 * (100 * mouse.x * mult - camera.position.x) * dt;
      camera.position.y +=
        0.0018 * (-100 * mouse.y * mult - camera.position.y) * dt;
      camera.rotation.y +=
        0.0018 * (0.1 * mouse.x * mult - camera.rotation.y) * dt;
      camera.rotation.x +=
        0.0018 * (0.1 * mouse.y * mult - camera.rotation.x) * dt;

      mainMover.updateMatrixWorld(true);

      // 4. Advance tiled-grid mask wipe transition
      const tr = transitionRef.current;
      if (tr.active) {
        tr.progress = Math.min(1, tr.progress + dt * 0.00135);
        if (tr.progress >= 1) {
          tr.active = false;
          tr.source = tr.destination;
        }
      }

      const srcEnv = envs[tr.source];
      const dstEnv = envs[tr.destination];

      if (tr.active && tr.source !== tr.destination) {
        updateEnvScene(srcEnv, elapsedMs);
        updateEnvScene(dstEnv, elapsedMs);

        renderer.setRenderTarget(srcEnv.target);
        renderer.render(srcEnv.scene, camera);

        renderer.setRenderTarget(dstEnv.target);
        renderer.render(dstEnv.scene, camera);

        compMat.uniforms.tSource.value = srcEnv.target.texture;
        compMat.uniforms.tDestination.value = dstEnv.target.texture;
        compMat.uniforms.uProgress.value = tr.progress;

        renderer.setRenderTarget(null);
        renderer.render(compScene, compCamera);
      } else {
        updateEnvScene(dstEnv, elapsedMs);
        renderer.setRenderTarget(null);
        renderer.render(dstEnv.scene, camera);
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);

      (Object.values(envs) as BuiltEnv[]).forEach((env) => {
        env.target.dispose();
        env.geometries.forEach((g) => g.dispose());
        env.materials.forEach((m) => m.dispose());
      });
      compGeo.dispose();
      compMat.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className={className} />;
}
