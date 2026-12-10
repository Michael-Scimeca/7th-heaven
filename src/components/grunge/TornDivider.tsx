import React from "react";
import { PAPER, pick } from "./assets";

type Props = {
  /** Which way the rip faces. */
  side?: "top" | "bottom";
  /** Colour of the paper being torn — usually the next section's background. */
  color?: string;
  height?: number | string;
  variant?: number;
  flip?: boolean;
  className?: string;
};

/**
 * A ripped paper edge between two sections.
 *   <TornDivider side="top" color="var(--sh-paper)" />
 */
export function TornDivider({
  side = "top",
  color,
  height = 48,
  variant = 0,
  flip = false,
  className,
}: Props) {
  const src = side === "top" ? pick(PAPER.tornTop, variant) : pick(PAPER.tornBottom, variant);
  return (
    <div
      aria-hidden="true"
      className={`sh-torn${className ? ` ${className}` : ""}`}
      style={
        {
          "--sh-torn-color": color,
          "--sh-torn-height": typeof height === "number" ? `${height}px` : height,
          transform: flip ? "scaleX(-1)" : undefined,
          backgroundColor: "currentColor",
          WebkitMaskImage: `url(${src})`,
          maskImage: `url(${src})`,
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
        } as React.CSSProperties
      }
    />
  );
}
