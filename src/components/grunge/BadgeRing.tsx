import React from "react";

type Props = {
  /** Text that runs around the ring. Repeated to fill the circle. */
  text: string;
  repeat?: number;
  size?: number;
  /** Seconds per rotation. */
  duration?: number;
  direction?: "normal" | "reverse";
  color?: string;
  children?: React.ReactNode;
  fontSize?: number;
  tracking?: number;
  className?: string;
};

/**
 * A rotating circular-text badge, like the stamps in the grunge openers.
 *   <BadgeRing text="7TH HEAVEN • LIVE • " size={160}><Mark name="star" size={28} /></BadgeRing>
 */
export function BadgeRing({
  text,
  repeat = 2,
  size = 160,
  duration = 18,
  direction = "normal",
  color,
  children,
  fontSize = 13,
  tracking = 2,
  className,
}: Props) {
  const id = React.useId().replace(/:/g, "");
  const r = 38;

  return (
    <span
      className={`sh-badge${className ? ` ${className}` : ""}`}
      data-direction={direction}
      style={
        {
          width: size,
          height: size,
          "--sh-badge-color": color,
          "--sh-badge-dur": `${duration}s`,
        } as React.CSSProperties
      }
    >
      <svg className="sh-badge__ring" viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
        <defs>
          <path id={`ring-${id}`} d={`M50,50 m-${r},0 a${r},${r} 0 1,1 ${r * 2},0 a${r},${r} 0 1,1 -${r * 2},0`} />
        </defs>
        <text fill="currentColor" fontSize={fontSize} letterSpacing={tracking}>
          <textPath href={`#ring-${id}`}>{text.repeat(repeat)}</textPath>
        </text>
      </svg>
      {children ? <span className="sh-badge__center">{children}</span> : null}
    </span>
  );
}
