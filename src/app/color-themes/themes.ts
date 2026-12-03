export interface ThemeSwatch {
  role: string;
  name: string;
  hex: string;
  ratio?: string;
}

export interface ColorThemeSystem {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  vibe: string;
  contrastNote: string;
  tokens: {
    canvasTop: string;
    canvasMid: string;
    canvasBottom: string;
    surface: string;
    surfaceHover: string;
    border: string;
    borderStrong: string;
    inkPrimary: string;
    inkSecondary: string;
    inkMuted: string;
    accent: string;
    accentHover: string;
    accentInk: string;
    highlight: string;
    highlightInk: string;
    badgeBg: string;
    badgeText: string;
    giantWord: string;
  };
  swatches: ThemeSwatch[];
}

export const COLOR_THEME_SYSTEMS: ColorThemeSystem[] = [
  {
    id: "obsidian-bone",
    index: "01",
    name: "Obsidian & Pure Bone",
    subtitle: "Editorial Rock / Neuroform Minimal",
    vibe: "Architectural, timeless, zero visual clutter—lets the dark-purple concrete backdrop, band photography, and typography lead.",
    contrastNote: "AAA 19.6:1 primary ink • AAA 18.2:1 CTA",
    tokens: {
      canvasTop: "#3d0e63",
      canvasMid: "#19052b",
      canvasBottom: "#000000",
      surface: "rgba(9, 2, 18, 0.84)",
      surfaceHover: "rgba(25, 5, 43, 0.92)",
      border: "rgba(255, 255, 255, 0.12)",
      borderStrong: "rgba(255, 255, 255, 0.35)",
      inkPrimary: "#ffffff",
      inkSecondary: "rgba(255, 255, 255, 0.78)",
      inkMuted: "rgba(255, 255, 255, 0.50)",
      accent: "#ffffff",
      accentHover: "#ebdffa",
      accentInk: "#000000",
      highlight: "#b68ce8",
      highlightInk: "#090212",
      badgeBg: "rgba(255, 255, 255, 0.08)",
      badgeText: "#ffffff",
      giantWord: "rgba(138, 62, 224, 0.36)",
    },
    swatches: [
      { role: "60% Canvas", name: "Pure Black", hex: "#000000" },
      { role: "60% Canvas", name: "Deep Purple", hex: "#3d0e63" },
      { role: "30% Surface", name: "Obsidian Card", hex: "#090212" },
      { role: "10% CTA", name: "Pure White", hex: "#ffffff" },
      { role: "Subtle Meta", name: "Soft Lavender", hex: "#b68ce8" },
    ],
  },
  {
    id: "royal-violet",
    index: "02",
    name: "Royal Violet & Electric Lavender",
    subtitle: "Signature 7th Heaven Monochrome",
    vibe: "100% inside the purple family—deep royal plum surfaces with one luminous electric-lavender accent for active states and live shows.",
    contrastNote: "AAA 16.4:1 primary ink • AA+ 8.4:1 accent",
    tokens: {
      canvasTop: "#561487",
      canvasMid: "#2a0847",
      canvasBottom: "#070112",
      surface: "rgba(24, 5, 44, 0.84)",
      surfaceHover: "rgba(42, 8, 71, 0.94)",
      border: "rgba(192, 132, 252, 0.22)",
      borderStrong: "rgba(192, 132, 252, 0.55)",
      inkPrimary: "#ffffff",
      inkSecondary: "#ebdffa",
      inkMuted: "#b68ce8",
      accent: "#c084fc",
      accentHover: "#d8b4fe",
      accentInk: "#090212",
      highlight: "#7424ad",
      highlightInk: "#ffffff",
      badgeBg: "rgba(192, 132, 252, 0.16)",
      badgeText: "#ebdffa",
      giantWord: "rgba(192, 132, 252, 0.34)",
    },
    swatches: [
      { role: "60% Canvas", name: "Midnight Violet", hex: "#070112" },
      { role: "60% Canvas", name: "Royal Purple", hex: "#561487" },
      { role: "30% Surface", name: "Plum Surface", hex: "#18052c" },
      { role: "10% CTA", name: "Electric Lavender", hex: "#c084fc" },
      { role: "Secondary", name: "Pale Lilac", hex: "#ebdffa" },
    ],
  },
  {
    id: "nocturne-chrome",
    index: "03",
    name: "Nocturne Purple & Metallic Chrome",
    subtitle: "Arena Steel / Modern Rock",
    vibe: "Pairs dark-purple concrete with cool silver-platinum steel and crisp chrome white—industrial, sharp, and ultra-legible for tour tables.",
    contrastNote: "AAA 18.8:1 primary ink • AAA 14.1:1 chrome",
    tokens: {
      canvasTop: "#43106e",
      canvasMid: "#170526",
      canvasBottom: "#020205",
      surface: "rgba(14, 11, 20, 0.88)",
      surfaceHover: "rgba(24, 18, 34, 0.95)",
      border: "rgba(203, 213, 225, 0.18)",
      borderStrong: "rgba(248, 250, 252, 0.45)",
      inkPrimary: "#f8fafc",
      inkSecondary: "#cbd5e1",
      inkMuted: "#94a3b8",
      accent: "#f8fafc",
      accentHover: "#e2e8f0",
      accentInk: "#020205",
      highlight: "#8e52d1",
      highlightInk: "#ffffff",
      badgeBg: "rgba(203, 213, 225, 0.10)",
      badgeText: "#e2e8f0",
      giantWord: "rgba(148, 163, 184, 0.24)",
    },
    swatches: [
      { role: "60% Canvas", name: "Carbon Black", hex: "#020205" },
      { role: "60% Canvas", name: "Nocturne Purple", hex: "#43106e" },
      { role: "30% Surface", name: "Smoked Steel", hex: "#0e0b14" },
      { role: "10% CTA", name: "Chrome White", hex: "#f8fafc" },
      { role: "Metadata", name: "Brushed Silver", hex: "#94a3b8" },
    ],
  },
  {
    id: "plum-cream",
    index: "04",
    name: "Deep Plum & Warm Cream",
    subtitle: "Analog Vinyl / 40-Year Heritage",
    vibe: "Swaps digital white for Neuroform's warm editorial cream (#fdf4df) on deep dark-purple concrete—feels like a 35mm concert poster.",
    contrastNote: "AAA 17.5:1 cream ink • Warm eye comfort",
    tokens: {
      canvasTop: "#4a1275",
      canvasMid: "#1b062e",
      canvasBottom: "#050208",
      surface: "rgba(18, 6, 28, 0.86)",
      surfaceHover: "rgba(32, 10, 48, 0.94)",
      border: "rgba(253, 244, 223, 0.15)",
      borderStrong: "rgba(253, 244, 223, 0.42)",
      inkPrimary: "#fdf4df",
      inkSecondary: "rgba(253, 244, 223, 0.78)",
      inkMuted: "rgba(253, 244, 223, 0.52)",
      accent: "#fdf4df",
      accentHover: "#ffffff",
      accentInk: "#090212",
      highlight: "#a972db",
      highlightInk: "#090212",
      badgeBg: "rgba(253, 244, 223, 0.10)",
      badgeText: "#fdf4df",
      giantWord: "rgba(169, 114, 219, 0.32)",
    },
    swatches: [
      { role: "60% Canvas", name: "Vinyl Black", hex: "#050208" },
      { role: "60% Canvas", name: "Deep Plum", hex: "#4a1275" },
      { role: "30% Surface", name: "Dark Velvet", hex: "#12061c" },
      { role: "10% CTA", name: "Warm Cream", hex: "#fdf4df" },
      { role: "Accent", name: "Soft Amethyst", hex: "#a972db" },
    ],
  },
  {
    id: "midnight-spark-gold",
    index: "05",
    name: "Midnight Purple & One-Spark Gold",
    subtitle: "Luxury Stadium / High-Contrast Focus",
    vibe: "95% strict dark purple, black, and white—with one single reserved metallic gold spark strictly for 'UP NEXT' shows and primary CTAs.",
    contrastNote: "AAA 19.2:1 primary ink • AA+ 10.4:1 gold",
    tokens: {
      canvasTop: "#3a0d5e",
      canvasMid: "#140424",
      canvasBottom: "#000000",
      surface: "rgba(12, 4, 22, 0.86)",
      surfaceHover: "rgba(24, 7, 42, 0.94)",
      border: "rgba(255, 255, 255, 0.12)",
      borderStrong: "rgba(229, 168, 40, 0.55)",
      inkPrimary: "#ffffff",
      inkSecondary: "rgba(255, 255, 255, 0.78)",
      inkMuted: "rgba(255, 255, 255, 0.52)",
      accent: "#ffffff",
      accentHover: "#ebdffa",
      accentInk: "#000000",
      highlight: "#e5a828",
      highlightInk: "#090212",
      badgeBg: "rgba(229, 168, 40, 0.16)",
      badgeText: "#f3cb6c",
      giantWord: "rgba(138, 62, 224, 0.30)",
    },
    swatches: [
      { role: "60% Canvas", name: "Obsidian Black", hex: "#000000" },
      { role: "60% Canvas", name: "Midnight Purple", hex: "#3a0d5e" },
      { role: "30% Surface", name: "Deep Stage", hex: "#0c0416" },
      { role: "Primary Ink", name: "Pure White", hex: "#ffffff" },
      { role: "5% Spark", name: "Stage Gold", hex: "#e5a828" },
    ],
  },
];

export function formatThemeCssVariables(theme: ColorThemeSystem): string {
  const t = theme.tokens;
  return `/* ${theme.name} — ${theme.subtitle} */
:root {
  --color-bg-base: ${t.canvasBottom};
  --color-bg-purple-top: ${t.canvasTop};
  --color-bg-purple-mid: ${t.canvasMid};
  --color-bg-surface: ${t.surface};
  --color-border-main: ${t.border};
  --color-border-strong: ${t.borderStrong};
  --color-text-primary: ${t.inkPrimary};
  --color-text-secondary: ${t.inkSecondary};
  --color-text-muted: ${t.inkMuted};
  --color-action: ${t.accent};
  --color-action-hover: ${t.accentHover};
  --color-action-ink: ${t.accentInk};
  --color-highlight: ${t.highlight};
}`;
}

