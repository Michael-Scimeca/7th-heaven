import React from "react";

type Props = {
  items: React.ReactNode[];
  /** Degrees of tilt. */
  rotate?: number;
  direction?: "left" | "right";
  /** Seconds for one full loop. */
  duration?: number;
  background?: string;
  color?: string;
  gap?: string;
  padding?: string;
  separator?: React.ReactNode;
  className?: string;
};

/**
 * An angled strip of text scrolling forever. Never pauses on hover.
 *   <SlantMarquee items={["New single out now", "Tour dates"]} />
 */
export function SlantMarquee({
  items,
  rotate = -3,
  direction = "left",
  duration = 22,
  background,
  color,
  gap,
  padding,
  separator = "✦",
  className,
}: Props) {
  // the track is duplicated so the -50% loop is seamless
  const run = [...items, ...items];

  return (
    <div
      className={`sh-marquee${className ? ` ${className}` : ""}`}
      data-direction={direction}
      style={
        {
          "--sh-mq-rotate": `${rotate}deg`,
          "--sh-mq-dur": `${duration}s`,
          ...(background ? { "--sh-mq-bg": background } : {}),
          ...(color ? { "--sh-mq-color": color } : {}),
          ...(gap ? { "--sh-mq-gap": gap } : {}),
          ...(padding ? { "--sh-mq-pad": padding } : {}),
        } as React.CSSProperties
      }
    >
      <div className="sh-marquee__track">
        {run.map((item, i) => (
          <React.Fragment key={i}>
            <span className="sh-marquee__item">{item}</span>
            {separator ? <span aria-hidden="true">{separator}</span> : null}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
