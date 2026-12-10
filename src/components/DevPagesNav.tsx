"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronUp, Compass, ExternalLink, LayoutGrid, Search, X } from "lucide-react";
import type { DevRoute, DevRouteGroup } from "@/lib/dev-routes";

const GROUPS: ("All" | DevRouteGroup)[] = [
  "All",
  "Frontend",
  "Live & Crew",
  "Admin",
  "Backend & Tools",
  "Design & UI",
  "Tests & Previews",
];

interface DevPagesNavProps {
  routes: DevRoute[];
}

export function DevPagesNav({ routes }: DevPagesNavProps) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<"All" | DevRouteGroup>("All");
  const [confirmOpenAll, setConfirmOpenAll] = useState(false);
  const [popupHint, setPopupHint] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => searchRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  const groupCounts = useMemo(() => {
    const counts: Record<string, number> = { All: routes.length };
    for (const r of routes) {
      counts[r.group] = (counts[r.group] ?? 0) + 1;
    }
    return counts;
  }, [routes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return routes.filter((r) => {
      if (activeGroup !== "All" && r.group !== activeGroup) return false;
      if (!q) return true;
      return (
        r.path.toLowerCase().includes(q) ||
        r.label.toLowerCase().includes(q) ||
        r.group.toLowerCase().includes(q)
      );
    });
  }, [routes, query, activeGroup]);

  const staticFiltered = useMemo(() => filtered.filter((r) => !r.isDynamic), [filtered]);

  const openFilteredInTabs = (force = false) => {
    if (staticFiltered.length === 0) return;
    if (!force && staticFiltered.length > 15 && !confirmOpenAll) {
      setConfirmOpenAll(true);
      return;
    }
    setConfirmOpenAll(false);
    let opened = 0;
    for (const r of staticFiltered) {
      const win = window.open(r.path, "_blank", "noopener,noreferrer");
      if (win) opened += 1;
    }
    if (opened < staticFiltered.length) {
      setPopupHint(
        `Opened ${opened}/${staticFiltered.length} tabs — allow pop-ups for localhost in Chrome to open all at once.`,
      );
    } else {
      setPopupHint(`Opened ${opened} tabs (${activeGroup}).`);
    }
  };

  if (!mounted || routes.length === 0) return null;

  return createPortal(
    <nav
      aria-label="Developer site pages navigation"
      className="fixed bottom-4 left-1/2 z-[100002] flex w-[min(92vw,960px)] -translate-x-1/2 flex-col items-center pointer-events-none"
    >
      {/* Expanded Drawer */}
      {open && (
        <div className="pointer-events-auto mb-2 flex max-h-[70vh] w-full flex-col bg-[#0B0912]/96 text-[#F6F3FC] shadow-2xl ring-1 ring-[#9B7DFF]/35 backdrop-blur-md">
          {/* Header + Search */}
          <div className="flex flex-wrap items-center gap-3 border-b border-[#9B7DFF]/20 px-4 py-3">
            <div className="relative flex flex-1 items-center min-w-[200px]">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-[#9B7DFF]"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setConfirmOpenAll(false);
                  setPopupHint(null);
                }}
                placeholder={`Filter ${routes.length} pages (e.g. ui-kit, preloader, festival, brush)...`}
                aria-label="Filter site pages"
                className="w-full bg-[#16121F] py-2 pr-8 pl-9 font-body text-sm text-[#F6F3FC] placeholder:text-[#F6F3FC]/45 focus-visible:outline-2 focus-visible:outline-[#9B7DFF]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 p-1 text-[#F6F3FC]/60 hover:text-[#FFE11A]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <span className="font-mono text-xs text-[#9B7DFF]">
              {filtered.length} / {routes.length}
            </span>

            <Link
              href="/all-pages"
              prefetch={false}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-[#FFE11A] px-3 py-1.5 font-body text-xs font-bold text-[#0B0912] uppercase transition-opacity hover:opacity-90"
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Visual Wall
            </Link>

            {staticFiltered.length > 0 &&
              (confirmOpenAll ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openFilteredInTabs(true)}
                    className="flex cursor-pointer items-center gap-1.5 bg-[#FFE11A] px-3 py-1.5 font-body text-xs font-bold text-[#0B0912] uppercase transition-opacity hover:opacity-90"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Confirm {staticFiltered.length} Tabs
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmOpenAll(false)}
                    className="cursor-pointer bg-[#16121F] px-2.5 py-1.5 font-body text-xs font-semibold text-[#F6F3FC]/75 uppercase hover:text-[#F6F3FC]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openFilteredInTabs(false)}
                  title={`Open all ${staticFiltered.length} static pages in ${activeGroup} in new tabs`}
                  className="flex cursor-pointer items-center gap-1.5 bg-[#5B2EE6] px-3 py-1.5 font-body text-xs font-bold text-[#F6F3FC] uppercase transition-opacity hover:opacity-90"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#FFE11A]" aria-hidden="true" />
                  Open All ({staticFiltered.length})
                </button>
              ))}

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close dev navigation"
              className="bg-[#16121F] p-2 text-[#F6F3FC] hover:bg-[#5B2EE6]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {popupHint && (
            <div className="flex items-center justify-between gap-2 border-b border-[#9B7DFF]/15 bg-[#16121F] px-4 py-1.5 font-body text-xs text-[#FFE11A]">
              <span>{popupHint}</span>
              <button
                type="button"
                onClick={() => setPopupHint(null)}
                aria-label="Dismiss message"
                className="text-[#F6F3FC]/60 hover:text-[#F6F3FC]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Group Filter Tabs */}
          <div
            className="flex flex-wrap items-center gap-1.5 border-b border-[#9B7DFF]/15 px-4 py-2.5"
            role="tablist"
            aria-label="Page categories"
          >
            {GROUPS.map((g) => {
              const count = groupCounts[g] ?? 0;
              if (g !== "All" && count === 0) return null;
              const isActive = activeGroup === g;
              return (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveGroup(g);
                    setConfirmOpenAll(false);
                    setPopupHint(null);
                  }}
                  className={`px-3 py-1 font-body text-xs font-semibold uppercase transition-colors ${
                    isActive
                      ? "bg-[#FFE11A] text-[#0B0912]"
                      : "bg-[#16121F] text-[#F6F3FC]/75 hover:bg-[#5B2EE6] hover:text-[#F6F3FC]"
                  }`}
                >
                  {g} ({count})
                </button>
              );
            })}
          </div>

          {/* Route Grid */}
          <div
            className="grid grid-cols-1 gap-1.5 overflow-y-auto p-3 sm:grid-cols-2 lg:grid-cols-3"
            data-lenis-prevent="true"
          >
            {filtered.length === 0 ? (
              <p className="col-span-full py-8 text-center font-body text-sm text-[#F6F3FC]/60">
                No pages match &ldquo;{query}&rdquo;.
              </p>
            ) : (
              filtered.map((route) => {
                const isCurrent = pathname === route.path;
                if (route.isDynamic) {
                  return (
                    <div
                      key={route.path}
                      className="flex flex-col justify-between gap-1 bg-[#16121F]/60 px-3 py-2 text-left opacity-70"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono text-xs text-[#9B7DFF]">
                          {route.path}
                        </span>
                        <span className="shrink-0 bg-[#5B2EE6]/40 px-1.5 py-0.5 font-mono text-xs text-[#F6F3FC] uppercase">
                          Dynamic
                        </span>
                      </div>
                      <span className="truncate font-body text-xs text-[#F6F3FC]/60">
                        {route.label}
                      </span>
                    </div>
                  );
                }

                return (
                  <Link
                    key={route.path}
                    href={route.path}
                    prefetch={false}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex flex-col justify-between gap-0.5 px-3 py-2 text-left transition-colors ${
                      isCurrent
                        ? "bg-[#FFE11A] text-[#0B0912]"
                        : "bg-[#16121F] text-[#F6F3FC] hover:bg-[#5B2EE6]"
                    }`}
                  >
                    <span
                      className={`truncate font-mono text-xs font-semibold ${
                        isCurrent ? "text-[#0B0912]" : "text-[#FFE11A]"
                      }`}
                    >
                      {route.path}
                    </span>
                    <span
                      className={`truncate font-body text-xs ${
                        isCurrent ? "text-[#0B0912]/80" : "text-[#F6F3FC]/75"
                      }`}
                    >
                      {route.label}
                    </span>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Compact Bottom Trigger Bar */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="pointer-events-auto flex items-center gap-3 bg-[#16121F]/95 px-4 py-2.5 text-[#F6F3FC] shadow-xl ring-1 ring-[#9B7DFF]/40 backdrop-blur-md transition-colors hover:bg-[#5B2EE6]"
      >
        <Compass className="h-4 w-4 text-[#FFE11A]" aria-hidden="true" />
        <span className="font-display text-xs font-bold tracking-normal text-[#FFE11A] uppercase">
          DEV NAV
        </span>
        <span className="font-mono text-xs text-[#F6F3FC]">{pathname || "/"}</span>
        <span className="bg-[#0B0912] px-2 py-0.5 font-mono text-xs text-[#9B7DFF]">
          {routes.length} pages
        </span>
        <span className="hidden font-mono text-xs text-[#F6F3FC]/55 sm:inline">⌘K</span>
        {open ? (
          <ChevronDown className="h-4 w-4 text-[#FFE11A]" aria-hidden="true" />
        ) : (
          <ChevronUp className="h-4 w-4 text-[#FFE11A]" aria-hidden="true" />
        )}
      </button>
    </nav>,
    document.body,
  );
}
