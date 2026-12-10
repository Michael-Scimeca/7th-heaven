"use client";

import React, { useMemo, useRef, useState } from "react";
import { ASSETS, ASSET_COUNT, FAMILY_LABEL, type AssetEntry, type AssetFamily } from "./manifest";
import { useReveal } from "../useReveal";

const TINTS = ["var(--sh-purple)", "var(--sh-yellow)", "var(--sh-paper)", "var(--sh-lilac)"] as const;

/** Grit reads as a tiled surface, not a silhouette, so it gets shown as a fill. */
const TILED: AssetFamily[] = ["grit"];

type TileProps = { asset: AssetEntry; tint: string; onCopy: (src: string) => void; copied: boolean };

/**
 * One asset. The mask URL is only attached once the tile is near the viewport —
 * with 155 textures, wiring them all up front would pull several MB on load.
 */
function Tile({ asset, tint, onCopy, copied }: TileProps) {
  const ref = useReveal<HTMLButtonElement>(true, { rootMargin: "400px 0px" });
  const tiled = TILED.includes(asset.family);

  const art: React.CSSProperties = tiled
    ? { backgroundImage: `var(--tile-src)`, backgroundSize: "120px", opacity: 0.85 }
    : {
        backgroundColor: tint,
        WebkitMaskImage: "var(--tile-src)",
        maskImage: "var(--tile-src)",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      };

  return (
    <button
      ref={ref}
      type="button"
      className="shw-tile"
      onClick={() => onCopy(asset.src)}
      title={`Copy ${asset.src}`}
      style={{
        ["--tile-late-src" as string]: `url(${asset.src}${asset.family === "marks" ? "?v=g2" : ""})`,
      }}
    >
      <span className="shw-tile__art" aria-hidden="true" style={art} />
      <span className="shw-tile__name">{asset.name}</span>
      <span className="shw-tile__hint">{copied ? "Copied" : asset.svg ? "SVG" : "PNG"}</span>
    </button>
  );
}

export function AssetWall() {
  const [family, setFamily] = useState<AssetFamily | "all">("all");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const families = useMemo(() => {
    const seen = new Map<AssetFamily, number>();
    for (const a of ASSETS) seen.set(a.family, (seen.get(a.family) ?? 0) + 1);
    return [...seen.entries()];
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ASSETS.filter(
      (a) => (family === "all" || a.family === family) && (!q || a.name.includes(q))
    );
  }, [family, query]);

  const copy = (src: string) => {
    void navigator.clipboard?.writeText(src);
    setCopied(src);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 1600);
  };

  return (
    <div className="shw">
      <div className="shw__bar">
        <div className="shw__filters">
          <button
            type="button"
            className="shw__chip"
            data-active={family === "all"}
            onClick={() => setFamily("all")}
          >
            All <span className="shw__count">{ASSET_COUNT}</span>
          </button>
          {families.map(([f, n]) => (
            <button
              key={f}
              type="button"
              className="shw__chip"
              data-active={family === f}
              onClick={() => setFamily(f)}
            >
              {FAMILY_LABEL[f]} <span className="shw__count">{n}</span>
            </button>
          ))}
        </div>
        <input
          className="shw__search"
          type="search"
          value={query}
          placeholder="Filter by name…"
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter assets by name"
        />
      </div>

      <div className="shw__grid">
        {shown.map((a, i) => (
          <Tile
            key={a.src}
            asset={a}
            tint={TINTS[i % TINTS.length]}
            onCopy={copy}
            copied={copied === a.src}
          />
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="shw__empty">Nothing matches “{query}”.</p>
      ) : (
        <p className="shw__foot">
          Showing {shown.length} of {ASSET_COUNT}. Click any tile to copy its path.
        </p>
      )}
    </div>
  );
}
