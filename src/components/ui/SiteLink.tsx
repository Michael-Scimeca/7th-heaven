"use client";

import React, { forwardRef } from "react";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import TransitionLink from "@/components/TransitionLink";
import { cn } from "@/lib/utils";

export type SiteLinkVariant = "action" | "inline" | "nav" | "subtle";

export interface SiteLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: SiteLinkVariant;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  showArrow?: boolean;
  external?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<SiteLinkVariant, string> = {
  action:
    "a-btn inline-flex items-center gap-1.5 text-small font-semibold text-action hover:text-action-hover transition-colors cursor-pointer",
  inline:
    "text-link inline-flex items-center gap-1 font-semibold text-action hover:text-action-hover underline-offset-4 hover:underline transition-colors cursor-pointer",
  nav:
    "nav-link inline-flex items-center gap-1.5 text-small font-semibold text-white/85 hover:text-white transition-colors cursor-pointer",
  subtle:
    "inline-flex items-center gap-1.5 text-small font-medium text-white/65 hover:text-white transition-colors cursor-pointer",
};

export const SiteLink = forwardRef<HTMLAnchorElement, SiteLinkProps>(
  (
    {
      href,
      variant = "action",
      icon,
      iconPosition = "left",
      showArrow = false,
      external,
      className,
      target,
      rel,
      children,
      ...props
    },
    ref
  ) => {
    const isExternalUrl =
      external ??
      (href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:"));

    const combinedClassName = cn(
      "focus-ring select-none",
      variantClasses[variant],
      className
    );

    const arrowNode = showArrow ? (
      isExternalUrl && href.startsWith("http") ? (
        <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
      )
    ) : null;

    const inner = (
      <>
        {icon && iconPosition === "left" && (
          <span className="shrink-0">{icon}</span>
        )}
        <span>{children}</span>
        {icon && iconPosition === "right" && (
          <span className="shrink-0">{icon}</span>
        )}
        {arrowNode}
      </>
    );

    if (isExternalUrl) {
      const resolvedTarget =
        target ?? (href.startsWith("http") ? "_blank" : undefined);
      const resolvedRel =
        rel ?? (href.startsWith("http") ? "noopener noreferrer" : undefined);

      return (
        <a
          ref={ref}
          href={href}
          target={resolvedTarget}
          rel={resolvedRel}
          className={combinedClassName}
          {...props}
        >
          {inner}
        </a>
      );
    }

    return (
      <TransitionLink
        href={href}
        showSpinner={false}
        className={combinedClassName}
        {...props}
      >
        {inner}
      </TransitionLink>
    );
  }
);

SiteLink.displayName = "SiteLink";

export default SiteLink;

