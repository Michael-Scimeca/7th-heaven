"use client";

import { useEffect } from "react";

export type ScrollbarPresetId =
  | "neon-violet"
  | "laser-cyan"
  | "sunset-amber"
  | "minimal-white"
  | "emerald-matrix"
  | "cyber-pink"
  | "stealth-obsidian"
  | "custom";

export interface ScrollbarSettings {
  presetId: ScrollbarPresetId;
  syncBoth: boolean;

  // Global Page Scrollbar
  pageWidth: number; // 2 to 24px
  pageThumbBg: string; // CSS gradient or solid color
  pageThumbHoverBg: string;
  pageThumbRadius: number; // 0 to 9999px
  pageGlow: number; // 0 to 25px
  pageTrackOpacity: number; // 0 to 1
  pageThumbColor: string; // fallback for firefox

  // Container Scrollbars (.custom-scrollbar & inner elements all over the site)
  innerWidth: number; // 2 to 24px
  innerThumbBg: string;
  innerThumbHoverBg: string;
  innerThumbRadius: number;
  innerGlow: number;
  innerTrackOpacity: number;
  innerThumbColor: string;

  // Custom Color overrides if presetId === "custom"
  customColorStart: string;
  customColorEnd: string;
  customHoverColor: string;
}

export const SCROLLBAR_PRESETS: Record<
  Exclude<ScrollbarPresetId, "custom">,
  {
    name: string;
    description: string;
    thumbBg: string;
    thumbHoverBg: string;
    glowColor: string;
    firefoxColor: string;
    trackColor: string;
  }
> = {
  "neon-violet": {
    name: "Neon Violet",
    description: "Official 7th Heaven solid brand violet scrollbar",
    thumbBg: "#5b2ee6",
    thumbHoverBg: "#9b7dff",
    glowColor: "rgba(91, 46, 230, 0.55)",
    firefoxColor: "#5b2ee6",
    trackColor: "rgba(11, 9, 18, 0.5)",
  },
  "laser-cyan": {
    name: "Laser Cyan",
    description: "Electric concert laser cyan & aqua radiance",
    thumbBg: "linear-gradient(180deg, #ffffff 0%, #4520b8 50%, #311787 100%)",
    thumbHoverBg: "linear-gradient(180deg, #ffffff 0%, #5b2ee6 50%, #311787 100%)",
    glowColor: "rgba(69, 32, 184, 0.65)",
    firefoxColor: "#5b2ee6",
    trackColor: "rgba(11, 9, 18, 0.5)",
  },
  "sunset-amber": {
    name: "Sunset Amber",
    description: "Warm arena floodlight gold & sunset amber",
    thumbBg: "linear-gradient(180deg, #b5a0ff 0%, #5b2ee6 50%, #311787 100%)",
    thumbHoverBg: "linear-gradient(180deg, #ffffff 0%, #5b2ee6 50%, #4520b8 100%)",
    glowColor: "rgba(91, 46, 230, 0.65)",
    firefoxColor: "#5b2ee6",
    trackColor: "rgba(11, 9, 18, 0.5)",
  },
  "minimal-white": {
    name: "Minimalist Pure White",
    description: "High-contrast clean silver & pure white shine",
    thumbBg: "linear-gradient(180deg, #ffffff 0%, #ffffff 50%, #b5a0ff 100%)",
    thumbHoverBg: "linear-gradient(180deg, #ffffff 0%, #ffffff 50%, #e7e0fd 100%)",
    glowColor: "rgba(255, 255, 255, 0.55)",
    firefoxColor: "#ffffff",
    trackColor: "rgba(11, 9, 18, 0.6)",
  },
  "emerald-matrix": {
    name: "Emerald Laser",
    description: "Vibrant neon stage emerald & green beam",
    thumbBg: "linear-gradient(180deg, #e7e0fd 0%, #4520b8 50%, #1e0f52 100%)",
    thumbHoverBg: "linear-gradient(180deg, #ffffff 0%, #5b2ee6 50%, #311787 100%)",
    glowColor: "rgba(69, 32, 184, 0.65)",
    firefoxColor: "#5b2ee6",
    trackColor: "rgba(11, 9, 18, 0.5)",
  },
  "cyber-pink": {
    name: "Cyber Pink",
    description: "Rock club hot magenta & fluorescent pink",
    thumbBg: "linear-gradient(180deg, #ffffff 0%, #7448f2 50%, #4520b8 100%)",
    thumbHoverBg: "linear-gradient(180deg, #ffffff 0%, #b5a0ff 50%, #5b2ee6 100%)",
    glowColor: "rgba(116, 72, 242, 0.65)",
    firefoxColor: "#b5a0ff",
    trackColor: "rgba(11, 9, 18, 0.5)",
  },
  "stealth-obsidian": {
    name: "Stealth Obsidian",
    description: "Subtle dark mode carbon with zero distraction",
    thumbBg: "linear-gradient(180deg, #16121f 0%, #0b0912 50%, #0b0912 100%)",
    thumbHoverBg: "linear-gradient(180deg, #b5a0ff 0%, #16121f 50%, #0b0912 100%)",
    glowColor: "rgba(0, 0, 0, 0.7)",
    firefoxColor: "#b5a0ff",
    trackColor: "rgba(11, 9, 18, 0.8)",
  },
};

export const DEFAULT_SCROLLBAR_SETTINGS: ScrollbarSettings = {
  presetId: "neon-violet",
  syncBoth: true,

  pageWidth: 3,
  pageThumbBg: SCROLLBAR_PRESETS["neon-violet"].thumbBg,
  pageThumbHoverBg: SCROLLBAR_PRESETS["neon-violet"].thumbHoverBg,
  pageThumbRadius: 0,
  pageGlow: 0,
  pageTrackOpacity: 0.5,
  pageThumbColor: SCROLLBAR_PRESETS["neon-violet"].firefoxColor,

  innerWidth: 3,
  innerThumbBg: SCROLLBAR_PRESETS["neon-violet"].thumbBg,
  innerThumbHoverBg: SCROLLBAR_PRESETS["neon-violet"].thumbHoverBg,
  innerThumbRadius: 0,
  innerGlow: 0,
  innerTrackOpacity: 0.5,
  innerThumbColor: SCROLLBAR_PRESETS["neon-violet"].firefoxColor,

  customColorStart: "#7448f2",
  customColorEnd: "#5b2ee6",
  customHoverColor: "#7448f2",
};

const STORAGE_KEY = "7h-scrollbar-settings-v3";

function getPresetTrackRgb(presetId: ScrollbarPresetId): string {
  switch (presetId) {
    case "laser-cyan":
      return "8, 20, 32";
    case "sunset-amber":
      return "32, 18, 8";
    case "minimal-white":
      return "20, 20, 25";
    case "emerald-matrix":
      return "6, 30, 20";
    case "cyber-pink":
      return "32, 8, 24";
    case "stealth-obsidian":
      return "10, 10, 12";
    case "custom":
      return "12, 12, 16";
    case "neon-violet":
    default:
      return "15, 7, 32";
  }
}

function applyScrollbarSettingsToDOM(settings: ScrollbarSettings) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const trackRgb = getPresetTrackRgb(settings.presetId);

  // Global Page Scrollbar
  root.style.setProperty("--scrollbar-width", `${settings.pageWidth}px`);
  root.style.setProperty("--scrollbar-thumb-bg", settings.pageThumbBg);
  root.style.setProperty("--scrollbar-thumb-hover-bg", settings.pageThumbHoverBg);
  root.style.setProperty(
    "--scrollbar-thumb-radius",
    settings.pageThumbRadius >= 999 ? "9999px" : `${settings.pageThumbRadius}px`
  );
  root.style.setProperty(
    "--scrollbar-thumb-shadow",
    settings.pageGlow > 0
      ? `0 0 ${settings.pageGlow}px ${
          settings.presetId === "custom"
            ? settings.customHoverColor
            : SCROLLBAR_PRESETS[settings.presetId]?.glowColor || "rgba(181, 160, 255, 0.6)"
        }`
      : "none"
  );
  root.style.setProperty(
    "--scrollbar-thumb-hover-shadow",
    settings.pageGlow > 0
      ? `0 0 ${settings.pageGlow + 4}px ${
          settings.presetId === "custom"
            ? settings.customHoverColor
            : SCROLLBAR_PRESETS[settings.presetId]?.glowColor || "rgba(181, 160, 255, 0.9)"
        }`
      : "none"
  );
  root.style.setProperty(
    "--scrollbar-track-bg",
    `rgba(${trackRgb}, ${settings.pageTrackOpacity})`
  );
  root.style.setProperty("--scrollbar-color-thumb", settings.pageThumbColor);
  root.style.setProperty(
    "--scrollbar-color-track",
    `rgba(${trackRgb}, ${Math.max(0.2, settings.pageTrackOpacity)})`
  );

  // Inner Container Scrollbars (.custom-scrollbar & inner elements all over the site)
  root.style.setProperty("--scrollbar-inner-width", `${settings.innerWidth}px`);
  root.style.setProperty("--scrollbar-inner-thumb-bg", settings.innerThumbBg);
  root.style.setProperty("--scrollbar-inner-thumb-hover-bg", settings.innerThumbHoverBg);
  root.style.setProperty(
    "--scrollbar-inner-thumb-radius",
    settings.innerThumbRadius >= 999 ? "9999px" : `${settings.innerThumbRadius}px`
  );
  root.style.setProperty(
    "--scrollbar-inner-thumb-shadow",
    settings.innerGlow > 0
      ? `0 0 ${settings.innerGlow}px ${
          settings.presetId === "custom"
            ? settings.customHoverColor
            : SCROLLBAR_PRESETS[settings.presetId]?.glowColor || "rgba(181, 160, 255, 0.6)"
        }`
      : "none"
  );
  root.style.setProperty(
    "--scrollbar-inner-thumb-hover-shadow",
    settings.innerGlow > 0
      ? `0 0 ${settings.innerGlow + 4}px ${
          settings.presetId === "custom"
            ? settings.customHoverColor
            : SCROLLBAR_PRESETS[settings.presetId]?.glowColor || "rgba(181, 160, 255, 0.9)"
        }`
      : "none"
  );
  root.style.setProperty(
    "--scrollbar-inner-track-bg",
    `rgba(${trackRgb}, ${settings.innerTrackOpacity})`
  );
  root.style.setProperty("--scrollbar-inner-color-thumb", settings.innerThumbColor);
  root.style.setProperty(
    "--scrollbar-inner-color-track",
    `rgba(${trackRgb}, ${Math.max(0.2, settings.innerTrackOpacity)})`
  );
}

export default function ScrollbarTuner() {
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<ScrollbarSettings>;
        applyScrollbarSettingsToDOM({ ...DEFAULT_SCROLLBAR_SETTINGS, ...parsed });
      } else {
        applyScrollbarSettingsToDOM(DEFAULT_SCROLLBAR_SETTINGS);
      }
    } catch {
      applyScrollbarSettingsToDOM(DEFAULT_SCROLLBAR_SETTINGS);
    }
  }, []);

  return null;
}
