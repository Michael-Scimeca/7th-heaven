"use client";

import React from "react";
import { BRUSH, pick } from "../assets";

type Variant = "primary" | "secondary" | "ghost" | "link" | "paint";
type Size = "sm" | "md" | "lg";

type CommonProps = {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  /** Paint colour and stroke, for variant="paint". */
  paintColor?: string;
  paintVariant?: number;
  className?: string;
};

type ButtonProps = CommonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;
type AnchorProps = CommonProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> & { href: string };

function classes(variant: Variant, size: Size, className?: string) {
  return [
    "shu-btn",
    `shu-btn--${variant}`,
    size !== "md" ? `shu-btn--${size}` : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

function paintStyle(variant: Variant, paintColor?: string, paintVariant = 0): React.CSSProperties {
  if (variant !== "paint") return {};
  return {
    ["--shu-paint" as string]: paintColor,
    ["--shu-paint-src" as string]: `url(${pick(BRUSH.paintSolid, paintVariant)})`,
  };
}

/** Button. Sharp corners, condensed caps — matches the existing UI. */
export function Button({
  children,
  variant = "primary",
  size = "md",
  paintColor,
  paintVariant = 0,
  className,
  style,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={classes(variant, size, className)}
      style={{ ...paintStyle(variant, paintColor, paintVariant), ...style }}
    >
      {children}
    </button>
  );
}

/** The same thing as a link, for navigation rather than an action. */
export function ButtonLink({
  children,
  variant = "primary",
  size = "md",
  paintColor,
  paintVariant = 0,
  className,
  style,
  ...rest
}: AnchorProps) {
  return (
    <a
      {...rest}
      className={classes(variant, size, className)}
      style={{ ...paintStyle(variant, paintColor, paintVariant), ...style }}
    >
      {children}
    </a>
  );
}
