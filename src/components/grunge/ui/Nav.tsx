"use client";

import React, { useEffect, useRef, useState } from "react";
import { BRUSH, pick } from "../assets";

export type NavLink = { label: string; href: string; description?: string };
export type NavItem = { label: string; href?: string; current?: boolean; children?: NavLink[] };

type Props = {
  items: NavItem[];
  /** Which brush stroke underlines the active/hovered link. */
  brushVariant?: number;
  className?: string;
};

/**
 * Site nav with brush-swipe underlines and dropdown menus.
 *
 * Opens on hover and on click/keyboard, closes on Escape or an outside click,
 * so it works for pointer and keyboard users alike.
 */
export function Nav({ items, brushVariant = 1, className }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
    };
    const onPointer = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenIndex(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [openIndex]);

  const brush = `url(${pick(BRUSH.paint, brushVariant)})`;

  return (
    <nav
      ref={navRef}
      className={`shu-nav${className ? ` ${className}` : ""}`}
      style={{ ["--shu-nav-brush" as string]: brush }}
      aria-label="Main"
    >
      {items.map((item, i) => {
        const hasMenu = Boolean(item.children?.length);
        const open = openIndex === i;
        return (
          <div
            key={item.label}
            className="shu-nav__item"
            data-open={open ? "true" : "false"}
            data-current={item.current ? "true" : "false"}
            onMouseEnter={() => hasMenu && setOpenIndex(i)}
            onMouseLeave={() => hasMenu && setOpenIndex((cur) => (cur === i ? null : cur))}
          >
            {hasMenu ? (
              <button
                type="button"
                className="shu-nav__link"
                aria-expanded={open}
                aria-haspopup="true"
                onClick={() => setOpenIndex(open ? null : i)}
              >
                {item.label}
                <span className="shu-nav__caret" aria-hidden="true">
                  ▾
                </span>
              </button>
            ) : (
              <a
                className="shu-nav__link"
                href={item.href}
                aria-current={item.current ? "page" : undefined}
              >
                {item.label}
              </a>
            )}

            {hasMenu ? (
              <div className="shu-dropdown" role="menu" aria-label={item.label}>
                {item.children!.map((child) => (
                  <a key={`${child.label}-${child.href}`} className="shu-dropdown__link" href={child.href} role="menuitem">
                    <span>{child.label}</span>
                    {child.description ? (
                      <span className="shu-dropdown__desc">{child.description}</span>
                    ) : null}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}

type DrawerProps = {
  items: NavItem[];
  open: boolean;
  onClose: () => void;
  footer?: React.ReactNode;
};

/** Mobile drawer. Traps Escape and restores focus to whatever opened it. */
export function MobileDrawer({ items, open, onClose, footer }: DrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      opener.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="shu-drawer" role="dialog" aria-modal="true" aria-label="Menu">
      <button className="shu-drawer__scrim" aria-label="Close menu" onClick={onClose} />
      <div className="shu-drawer__panel" ref={panelRef} tabIndex={-1}>
        {items.map((item) => (
          <div key={item.label} className="flex flex-col gap-2">
            {item.href ? (
              <a className="shu-nav__link" href={item.href} onClick={onClose}>
                {item.label}
              </a>
            ) : (
              <span className="shu-label">{item.label}</span>
            )}
            {item.children?.map((c) => (
              <a key={`${c.label}-${c.href}`} className="shu-footer__link" href={c.href} onClick={onClose}>
                {c.label}
              </a>
            ))}
          </div>
        ))}
        {footer}
      </div>
    </div>
  );
}
