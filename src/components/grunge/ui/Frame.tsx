import React from "react";
import { PAPER, pick } from "../assets";

type Props = {
  children: React.ReactNode;
  /** The colour being torn — normally the surrounding background. */
  color?: string;
  variant?: number;
  edges?: "both" | "top" | "bottom";
  background?: string;
  className?: string;
};

/**
 * A section with ripped edges top and/or bottom — the torn-paper frame used
 * throughout the promo references.
 */
export function Frame({
  children,
  color,
  variant = 0,
  edges = "both",
  background,
  className,
}: Props) {
  const top = pick(PAPER.tornTop, variant);
  const bottom = pick(PAPER.tornBottom, variant);
  const mask = (src: string): React.CSSProperties => ({
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
  });

  return (
    <div
      className={`shu-frame${className ? ` ${className}` : ""}`}
      style={
        {
          background,
          ["--shu-frame-color" as string]: color,
        } as React.CSSProperties
      }
    >
      {edges !== "bottom" ? (
        <span aria-hidden="true" className="shu-frame__edge shu-frame__edge--top" style={mask(top)} />
      ) : null}
      {children}
      {edges !== "top" ? (
        <span aria-hidden="true" className="shu-frame__edge shu-frame__edge--bottom" style={mask(bottom)} />
      ) : null}
    </div>
  );
}
