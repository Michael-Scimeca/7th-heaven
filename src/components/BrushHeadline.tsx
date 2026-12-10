import React from "react";

export type BrushHeadlineTone = "gold" | "violet";
export type BrushHeadlineLayout = "row" | "stacked";
export type BrushHeadlineMask = "stroke-1" | "stroke-2" | "stroke-3";

export interface BrushHeadlineProps {
  /** Semantic heading level (defaults to "h2") */
  as?: "h1" | "h2" | "h3" | "div";
  id?: string;
  /** Optional small mono caption above the headline */
  caption?: string;
  /** Primary off-white (#F6F3FC) lead text */
  lead: string;
  /** Optional painted brush-stroke accent text */
  accent?: string;
  /** Single-line row or stacked two-line lockup */
  layout?: BrushHeadlineLayout;
  /** Strict 6-color brand tone for the brush accent */
  accentTone?: BrushHeadlineTone;
  /** Brush mask texture variant */
  brush?: BrushHeadlineMask;
  className?: string;
}

export default function BrushHeadline({
  as: Tag = "h2",
  id,
  caption,
  lead,
  accent,
  layout = "row",
  accentTone = "gold",
  brush = "stroke-2",
  className = "",
}: BrushHeadlineProps) {
  const layoutClass =
    layout === "stacked"
      ? "brush-headline__heading--stacked"
      : "brush-headline__heading--row";
  const toneClass =
    accentTone === "violet"
      ? "brush-headline__accent--violet"
      : "brush-headline__accent--gold";
  const brushClass = `brush-headline__accent--${brush}`;

  return (
    <div className={`brush-headline ${className}`.trim()}>
      {caption && <span className="brush-headline__caption">{caption}</span>}
      <Tag id={id} className={`brush-headline__heading ${layoutClass}`}>
        <span className="brush-headline__lead">{lead}</span>
        {accent && (
          <span
            className={`brush-headline__accent ${toneClass} ${brushClass}`}
          >
            <span className="brush-headline__accent-text">{accent}</span>
          </span>
        )}
      </Tag>
    </div>
  );
}
