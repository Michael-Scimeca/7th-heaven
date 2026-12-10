"use client";

import { useState } from "react";

/**
 * Cinema widescreen brush-edge shutter opening for the Home page hero video.
 * Starts as a tight horizontal brushed slit showing the live video in the
 * center with subtle registration crosshairs & echo title, then parts smoothly
 * up and down to reveal the full-bleed hero and unmounts cleanly.
 */
export default function HeroBrushShutterIntro() {
  const [done, setDone] = useState(false);

  if (done) return null;

  return (
    <div
      className="hero-shutter-intro pointer-events-none absolute inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      {/* Top brushed-edge curtain (parts upward) */}
      <div
        className="hero-shutter-top"
        onAnimationEnd={() => setDone(true)}
      />

      {/* Bottom brushed-edge curtain (parts downward) */}
      <div className="hero-shutter-bottom" />

      {/* Subtle cinema registration crosshairs */}
      <div className="hero-shutter-crosshairs">
        <span className="hero-shutter-vline-l" />
        <span className="hero-shutter-vline-r" />
        <span className="hero-shutter-hline" />
      </div>

      {/* Brief center echo flash */}
      <div className="hero-shutter-echo">
        <span className="hero-shutter-echo-ghost">7TH HEAVEN</span>
        <span className="hero-shutter-echo-main">7TH HEAVEN</span>
        <span className="hero-shutter-echo-ghost">7TH HEAVEN</span>
      </div>
    </div>
  );
}

