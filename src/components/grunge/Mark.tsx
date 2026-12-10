"use client";

import React from "react";
import { MARKS, type MarkName } from "./assets";
import { useReveal } from "./useReveal";

type Props = {
  name: MarkName;
  color?: string;
  size?: number | string;
  width?: number | string;
  height?: number | string;
  rotate?: number;
  animate?: boolean;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
};

/**
 * One of the hand-drawn marks — scribbles, arrows, stars, barcodes.
 *   <Mark name="arrowCurve" color="var(--sh-yellow)" size={120} rotate={-12} />
 */
export function Mark({
  name,
  color,
  size,
  width,
  height,
  rotate = 0,
  animate = false,
  delay = 0,
  className,
  style,
}: Props) {
  const ref = useReveal<HTMLSpanElement>(animate, { threshold: 0.4 });

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`sh-mark${className ? ` ${className}` : ""}`}
      data-animate={animate ? "true" : "false"}
      style={
        {
          width: width ?? size,
          height: height ?? size,
          backgroundColor: color ?? "currentColor",
          WebkitMaskImage: `url(${MARKS[name]})`,
          maskImage: `url(${MARKS[name]})`,
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
          "--sh-mark-rotate": `${rotate}deg`,
          "--sh-mark-delay": `${delay}ms`,
          ...style,
        } as React.CSSProperties
      }
    />
  );
}
