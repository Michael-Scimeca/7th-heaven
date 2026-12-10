"use client";

import React, { useEffect } from "react";

export const CANVAS_WEAVE_SIZE_KEY = "site-canvas-weave-size-v2";

export function NeuroformPurpleBackdrop() {
  // pick up the canvas texture size chosen on the UI kit page
  useEffect(() => {
    try {
      const v = Number(localStorage.getItem(CANVAS_WEAVE_SIZE_KEY));
      if (v >= 5 && v <= 500) document.documentElement.style.setProperty("--site-canvas-weave-size", `${v}%`);
    } catch {
      // storage can be unavailable
    }
  }, []);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0b0a0a] select-none"
    >
      <div className="site-film-bg-image pointer-events-none absolute inset-0" />
      <div className="site-film-bg-overlay pointer-events-none absolute inset-0" />
      <div className="site-canvas-weave pointer-events-none absolute inset-0" />
      <div className="site-canvas-halftone pointer-events-none absolute inset-0" />
    </div>
  );
}
