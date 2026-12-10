"use client";

import React from "react";
import { PAPER, TAPE, maskStyle, pick } from "./assets";

type TapeSpot = {
  /** Position on the card, as CSS values. */
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  rotate?: number;
  width?: number;
  height?: number;
  variant?: number;
  color?: string;
};

type Props = {
  src: string;
  alt: string;
  caption?: string;
  rotate?: number;
  /** Rip the card edges instead of a clean polaroid border. */
  torn?: boolean;
  tornVariant?: number;
  tape?: TapeSpot[] | "default" | "none";
  width?: number | string;
  /** Override the default black & white treatment. */
  filter?: string;
  background?: string;
  className?: string;
};

const DEFAULT_TAPE: TapeSpot[] = [
  { top: "-16px", left: "-22px", rotate: -28, variant: 0 },
  { bottom: "-14px", right: "-26px", rotate: -22, variant: 1 },
];

/**
 * A photo taped to the page — torn edges, grayscale, tape strips.
 *   <TapedPhoto src="/press/band.jpg" alt="7th Heaven live" caption="Chicago '26" />
 */
export function TapedPhoto({
  src,
  alt,
  caption,
  rotate = -2,
  torn = true,
  tornVariant = 0,
  tape = "default",
  width,
  filter,
  background,
  className,
}: Props) {
  const spots = tape === "none" ? [] : tape === "default" ? DEFAULT_TAPE : tape;
  const cardMask = pick(PAPER.cardMask, tornVariant);

  const media = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="sh-taped__media"
        src={src}
        alt={alt}
        style={filter ? { filter } : undefined}
      />
      {caption ? <figcaption className="sh-taped__caption">{caption}</figcaption> : null}
    </>
  );

  return (
    <figure
      className={`sh-taped${torn ? " sh-taped--torn" : ""}${className ? ` ${className}` : ""}`}
      style={
        {
          "--sh-taped-rotate": `${rotate}deg`,
          ...(background ? { "--sh-taped-bg": background } : {}),
          width: typeof width === "number" ? `${width}px` : width,
          ...(torn
            ? {
                WebkitMaskImage: `url(${cardMask})`,
                maskImage: `url(${cardMask})`,
                WebkitMaskSize: "100% 100%",
                maskSize: "100% 100%",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
              }
            : {}),
        } as React.CSSProperties
      }
    >
      {torn ? <div className="sh-taped__inner">{media}</div> : media}
      {spots.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="sh-tape sh-mask"
          style={
            {
              top: s.top,
              bottom: s.bottom,
              left: s.left,
              right: s.right,
              transform: `rotate(${s.rotate ?? -20}deg)`,
              "--sh-tape-w": `${s.width ?? 132}px`,
              "--sh-tape-h": `${s.height ?? 34}px`,
              ...(s.color ? { "--sh-tape-color": s.color } : {}),
              ...maskStyle(pick(TAPE, s.variant ?? i)),
            } as React.CSSProperties
          }
        />
      ))}
    </figure>
  );
}
