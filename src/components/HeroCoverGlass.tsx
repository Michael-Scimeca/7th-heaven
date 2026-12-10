"use client";

import type { ReactNode } from "react";
import { NeuroformPurpleBackdrop } from "@/components/background/NeuroformPurpleBackdrop";

/**
 * Seamless surface for the content stack that slides up over the sticky home
 * hero video, matching the site-wide Neuroform dark-purple concrete backdrop
 * with no extra glass tint or competing section backgrounds.
 */
export default function HeroCoverGlass({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-10 min-h-screen pb-[calc(var(--page-bottom)+10px)]">
      <div
        aria-hidden="true"
        className="hero-cover-brush-bg pointer-events-none absolute inset-x-0 -top-[140px] bottom-0 -z-10"
      >
        <div className="sticky top-0 h-[100vh] h-[100svh] w-full overflow-hidden">
          <NeuroformPurpleBackdrop />
        </div>
      </div>
      <div className="page-stack">{children}</div>
    </div>
  );
}
