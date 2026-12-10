import React from "react";
import { GRIT } from "./assets";

type Props = {
  grain?: number;
  halftone?: number;
  weave?: number;
  photocopy?: number;
  dust?: number;
  /** Flicker the grain like film. */
  animated?: boolean;
  blend?: React.CSSProperties["mixBlendMode"];
  zIndex?: number;
  /** Cover the viewport instead of the nearest positioned parent. */
  fixed?: boolean;
  className?: string;
};

/**
 * Film grain, dust and halftone over a section (or the whole page).
 * Put it inside a `position: relative` parent, or pass `fixed`.
 *   <GritOverlay grain={0.5} dust={0.4} animated />
 */
export function GritOverlay({
  grain = 0.5,
  halftone = 0,
  weave = 0,
  photocopy = 0,
  dust = 0.45,
  animated = false,
  blend = "soft-light",
  zIndex = 40,
  fixed = false,
  className,
}: Props) {
  const layers: Array<[string, number, string]> = [
    ["grain", grain, GRIT.grain],
    ["halftone", halftone, GRIT.halftone],
    ["weave", weave, GRIT.weave],
    ["photocopy", photocopy, GRIT.photocopy],
    ["dust", dust, GRIT.dust],
  ];

  return (
    <div
      aria-hidden="true"
      className={`sh-grit${animated ? " sh-grit--animated" : ""}${className ? ` ${className}` : ""}`}
      style={
        {
          position: fixed ? "fixed" : "absolute",
          "--sh-grit-z": zIndex,
          "--sh-grit-blend": blend,
        } as React.CSSProperties
      }
    >
      {layers
        .filter(([, opacity]) => opacity > 0)
        .map(([name, opacity, src]) => (
          <span
            key={name}
            className={`sh-grit__layer sh-grit__layer--${name}`}
            style={
              {
                backgroundImage: `url(${src})`,
                [`--sh-${name}-opacity`]: opacity,
              } as React.CSSProperties
            }
          />
        ))}
    </div>
  );
}
