"use client";

import React from "react";
import { BRUSH, maskStyle, pick } from "./assets";
import { useReveal } from "./useReveal";

type Props = {
  children: React.ReactNode;
  /** Paint colour. Defaults to the purple token. */
  color?: string;
  /** Text colour sitting on the paint. */
  textColor?: string;
  /** Which stroke (0-2). Real painted scans by default. */
  variant?: number;
  /** Tilt of the paint block. */
  rotate?: number;
  /** Paint-on reveal when scrolled into view. */
  animate?: boolean;
  from?: "left" | "right";
  delay?: number;
  /** Horizontal / vertical bleed of the paint past the text, in em. */
  insetX?: string;
  insetY?: string;
  /**
   * "paint" = scanned stroke (default), "paintSolid" = the same stroke with no
   * internal transparency — use it when text sits on the paint, "block" = procedural.
   */
  texture?: "paint" | "paintSolid" | "block";
  className?: string;
};

/**
 * A headline with a painted brush block behind it.
 *   <BrushHighlight color="var(--sh-yellow)">Tonight</BrushHighlight>
 */
export function BrushHighlight({
  children,
  color,
  textColor,
  variant = 0,
  rotate = -1.2,
  animate = true,
  from = "left",
  delay = 0,
  insetX,
  insetY,
  texture = "paint",
  className,
}: Props) {
  const ref = useReveal<HTMLSpanElement>(animate, { threshold: 0.3 });
  const src = pick(
    texture === "paint" ? BRUSH.paint : texture === "paintSolid" ? BRUSH.paintSolid : BRUSH.block,
    variant
  );

  return (
    <span
      ref={ref}
      className={`sh-highlight${className ? ` ${className}` : ""}`}
      data-animate={animate ? "true" : "false"}
      data-from={from}
      style={
        {
          "--sh-hl-color": color,
          "--sh-hl-text": textColor,
          "--sh-hl-rotate": `${rotate}deg`,
          "--sh-hl-delay": `${delay}ms`,
          ...(insetX ? { "--sh-hl-inset-x": insetX } : {}),
          ...(insetY ? { "--sh-hl-inset-y": insetY } : {}),
        } as React.CSSProperties
      }
    >
      <span className="sh-highlight__paint sh-mask" style={maskStyle(src)} aria-hidden="true" />
      <span className="sh-highlight__text">{children}</span>
    </span>
  );
}

type UnderlineProps = {
  color?: string;
  variant?: number;
  rotate?: number;
  height?: string;
  animate?: boolean;
  delay?: number;
  texture?: "paint" | "swipe";
  className?: string;
};

/** A brush swipe that sits under a heading. */
export function BrushUnderline({
  color,
  variant = 0,
  rotate = -0.8,
  height = "0.34em",
  animate = true,
  delay = 120,
  texture = "paint",
  className,
}: UnderlineProps) {
  const ref = useReveal<HTMLSpanElement>(animate, { threshold: 0.4 });
  const src = pick(texture === "paint" ? BRUSH.paint : BRUSH.swipe, variant);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`sh-underline sh-mask${className ? ` ${className}` : ""}`}
      data-animate={animate ? "true" : "false"}
      style={
        {
          "--sh-ul-color": color,
          "--sh-ul-rotate": `${rotate}deg`,
          "--sh-ul-height": height,
          "--sh-ul-delay": `${delay}ms`,
          ...maskStyle(src),
        } as React.CSSProperties
      }
    />
  );
}
