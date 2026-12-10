import React from "react";

type Props = {
  children: React.ReactNode;
  tone?: "paper" | "gold" | "violet" | "outline";
  /** Slight rotation, like the stickers in the promo refs. */
  tilt?: boolean;
  className?: string;
};

/** The small pill label — "HIP HOP", "JOIN US", "SOLD OUT". */
export function Tag({ children, tone = "paper", tilt = false, className }: Props) {
  const cls = [
    "shu-tag",
    tone !== "paper" ? `shu-tag--${tone}` : "",
    tilt ? "shu-tag--tilt" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  return <span className={cls}>{children}</span>;
}
