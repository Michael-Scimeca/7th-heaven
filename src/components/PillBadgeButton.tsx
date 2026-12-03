"use client";

import React from "react";

export interface PillBadgeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  label?: string;
  showDot?: boolean;
  dotColor?: "purple" | "emerald" | "rose" | "cyan" | "amber";
  isActive?: boolean;
  className?: string;
}

const DOT_COLORS = {
  purple:
    "bg-purple-400 shadow-[0_0_10px_rgba(116, 72, 242, 0.9)] border-purple-950",
  emerald:
    "bg-emerald-400 shadow-[0_0_10px_rgba(91, 46, 230, 0.9)] border-emerald-950",
  rose: "bg-rose-400 shadow-[0_0_10px_rgba(181, 160, 255, 0.9)] border-rose-950",
  cyan: "bg-cyan-400 shadow-[0_0_10px_rgba(91, 46, 230, 0.9)] border-cyan-950",
  amber: "bg-amber-400 shadow-[0_0_10px_rgba(91, 46, 230, 0.9)] border-amber-950",
};

export const PillBadgeButton = React.forwardRef<
  HTMLButtonElement,
  PillBadgeButtonProps
>(
  (
    {
      children,
      label,
      showDot = true,
      dotColor = "purple",
      isActive = false,
      className = "",
      onClick,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        className={`relative inline-flex h-10 min-h-[40px] cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#1e0f52]/80 px-4 shadow-[0_2px_10px_rgba(0,0,0,0.3)] transition-[background-color,border-color,box-shadow,transform] hover:border-purple-400/60 hover:bg-[#1e0f52] active:scale-95 ${isActive ? "border-purple-400 bg-[#311787] shadow-[0_0_15px_rgba(116, 72, 242, 0.4)]" : ""} ${className}`}
        {...props}
      >
        {showDot && (
          <span
            className={`absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-2 ${DOT_COLORS[dotColor] || DOT_COLORS.purple} pointer-events-none animate-pulse`}
          />
        )}
        <span>{children || label || "PRESS & MEDIA"}</span>
      </button>
    );
  },
);

PillBadgeButton.displayName = "PillBadgeButton";

export default PillBadgeButton;
