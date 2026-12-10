"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, Grid2x2, Grid3x3, LayoutGrid, RefreshCw, Search, X } from "lucide-react";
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

type ColCount = 2 | 3 | 4;

interface PagePreviewTileProps {
  route: DevRoute;
  eagerLoad: boolean;
  reloadKey: number;
}

function PagePreviewTile({ route, eagerLoad, reloadKey }: PagePreviewTileProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(eagerLoad);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (eagerLoad) return;
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "450px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [eagerLoad]);

  const shouldMountFrame = eagerLoad || inView;
  const iframeSrc = `${route.path}?bypass=true`;

  return (
    <article ref={hostRef} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <a
            href={route.path}
            target="_blank"
            rel="noopener noreferrer"
            className="block truncate font-mono text-xs font-bold text-[#FFE11A] hover:underline"
          >
            {route.path}
          </a>
          <p className="truncate font-body text-xs text-[#F6F3FC]/65">{route.label}</p>
        </div>
        <a
          href={route.path}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${route.path} in new tab`}
          className="flex shrink-0 items-center gap-1 bg-[#5B2EE6] px-2.5 py-1 font-body text-xs font-semibold text-[#F6F3FC] uppercase transition-opacity hover:opacity-90"
        >
          <span>Open</span>
          <ExternalLink className="h-3 w-3 text-[#FFE11A]" aria-hidden="true" />
        </a>
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B0912]">
        {shouldMountFrame ? (
          <>
            {!loaded && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#16121F] font-mono text-xs text-[#9B7DFF]">
                Loading {route.path}...
              </div>
            )}
            <iframe
              key={`${route.path}-${reloadKey}`}
              src={iframeSrc}
              title={`Preview of ${route.path}`}
              loading="lazy"
              sandbox="allow-scripts"
              onLoad={() => setLoaded(true)}
              className="pointer-events-none h-[900px] w-[1440px] origin-top-left border-0 bg-[#0B0912] scale-[0.28] sm:scale-[0.32] lg:scale-[0.30]"
            />
            <a
              href={route.path}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${route.label} (${route.path})`}
              className="absolute inset-0 z-20 transition-colors hover:bg-[#5B2EE6]/15"
            />
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#16121F] font-mono text-xs text-[#F6F3FC]/40">
            Scroll to preview
          </div>
        )}
      </div>
    </article>
  );
}

interface AllPagesWallClientProps {
  routes: DevRoute[];
}

export function AllPagesWallClient({ routes }: AllPagesWallClientProps) {
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<"All" | DevRouteGroup>("All");
  const [cols, setCols] = useState<ColCount>(3);
  const [eagerLoad, setEagerLoad] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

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

  const gridClass =
    cols === 2
      ? "grid-cols-1 md:grid-cols-2"
      : cols === 4
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <main className="min-h-screen w-full px-6 pt-28 pb-28 text-[#F6F3FC]">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-8">
        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <h1 className="font-display text-[#F6F3FC] uppercase">
                ALL <span className="text-[#FFE11A]">{routes.length}</span> SITE PAGES
              </h1>
              <p className="font-body text-sm text-[#F6F3FC]/75">
                Live visual previews of every static page on the site. Click any preview to open it
                in its own tab.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEagerLoad((prev) => !prev)}
                className={`cursor-pointer px-4 py-2 font-body text-xs font-bold uppercase transition-colors ${
                  eagerLoad
                    ? "bg-[#FFE11A] text-[#0B0912]"
                    : "bg-[#5B2EE6] text-[#F6F3FC] hover:opacity-90"
                }`}
              >
                {eagerLoad ? "Loading All Frames" : "Load All Frames Now"}
              </button>
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="flex cursor-pointer items-center gap-1.5 bg-[#16121F] px-3 py-2 font-body text-xs font-semibold text-[#F6F3FC] uppercase hover:bg-[#5B2EE6]"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#FFE11A]" aria-hidden="true" />
                Reload
              </button>
            </div>
          </div>

          {/* Search + Column Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex min-w-[240px] flex-1 items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-[#9B7DFF]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Filter ${routes.length} pages...`}
                aria-label="Filter pages"
                className="w-full bg-[#16121F] py-2.5 pr-9 pl-10 font-body text-sm text-[#F6F3FC] placeholder:text-[#F6F3FC]/45 focus-visible:outline-2 focus-visible:outline-[#9B7DFF]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear filter"
                  className="absolute right-2.5 p-1 text-[#F6F3FC]/60 hover:text-[#FFE11A]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1" role="group" aria-label="Grid columns">
              <button
                type="button"
                onClick={() => setCols(2)}
                aria-pressed={cols === 2}
                title="2 columns"
                className={`flex cursor-pointer items-center gap-1 px-3 py-2 font-mono text-xs font-bold ${
                  cols === 2 ? "bg-[#FFE11A] text-[#0B0912]" : "bg-[#16121F] text-[#F6F3FC]"
                }`}
              >
                <Grid2x2 className="h-3.5 w-3.5" aria-hidden="true" />2
              </button>
              <button
                type="button"
                onClick={() => setCols(3)}
                aria-pressed={cols === 3}
                title="3 columns"
                className={`flex cursor-pointer items-center gap-1 px-3 py-2 font-mono text-xs font-bold ${
                  cols === 3 ? "bg-[#FFE11A] text-[#0B0912]" : "bg-[#16121F] text-[#F6F3FC]"
                }`}
              >
                <Grid3x3 className="h-3.5 w-3.5" aria-hidden="true" />3
              </button>
              <button
                type="button"
                onClick={() => setCols(4)}
                aria-pressed={cols === 4}
                title="4 columns"
                className={`flex cursor-pointer items-center gap-1 px-3 py-2 font-mono text-xs font-bold ${
                  cols === 4 ? "bg-[#FFE11A] text-[#0B0912]" : "bg-[#16121F] text-[#F6F3FC]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />4
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Page categories">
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
                  onClick={() => setActiveGroup(g)}
                  className={`cursor-pointer px-3.5 py-1.5 font-body text-xs font-bold uppercase transition-colors ${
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
        </header>

        <section id="pages-wall" aria-labelledby="pages-wall-heading">
          <h2 id="pages-wall-heading" className="sr-only">
            Live page previews
          </h2>
          {filtered.length === 0 ? (
            <p className="py-12 font-body text-sm text-[#F6F3FC]/65">
              No pages match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className={`grid gap-8 ${gridClass}`}>
              {filtered.map((route) => (
                <PagePreviewTile
                  key={route.path}
                  route={route}
                  eagerLoad={eagerLoad}
                  reloadKey={reloadKey}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
