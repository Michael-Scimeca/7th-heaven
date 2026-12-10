"use client";

import React from "react";
import { useReveal } from "./useReveal";

type Props = {
  word: string;
  /** How many times to repeat it. */
  rows?: number;
  color?: string;
  /** Each row steps right by this much (em). */
  stagger?: number;
  /** Rows fade out further down the stack. */
  fade?: boolean;
  animate?: boolean;
  gap?: string;
  className?: string;
};

/**
 * A word stacked and staggered down the page — the "GRUNGE GRUNGE GRUNGE" look.
 *   <StackedType word="7th Heaven" rows={5} />
 */
export function StackedType({
  word,
  rows = 5,
  color,
  stagger = 0.18,
  fade = false,
  animate = true,
  gap,
  className,
}: Props) {
  const ref = useReveal<HTMLDivElement>(animate, { threshold: 0.2 });

  return (
    <div
      ref={ref}
      className={`sh-stack${className ? ` ${className}` : ""}`}
      data-animate={animate ? "true" : "false"}
      style={
        {
          "--sh-stack-color": color,
          ...(gap ? { "--sh-stack-gap": gap } : {}),
        } as React.CSSProperties
      }
    >
      {Array.from({ length: rows }, (_, i) => (
        <span
          key={i}
          className="sh-stack__row"
          aria-hidden={i > 0 ? "true" : undefined}
          style={
            {
              "--sh-row-x": `${i * stagger}em`,
              "--sh-row-delay": `${i * 70}ms`,
              "--sh-row-opacity": fade ? `${1 - i / (rows + 1)}` : "1",
            } as React.CSSProperties
          }
        >
          {word}
        </span>
      ))}
    </div>
  );
}
