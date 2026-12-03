"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { videoThumb } from "@/lib/videoThumb";
import s from "./FilterNav.module.css";

type Props = {
  groups: (readonly [string, number])[];
  filter: string;
  onPick: (g: string) => void;
  /** first video id in each category, used for the chip thumbnail */
  thumbs: Record<string, string>;
};

const COMPACT_BP = "(max-width: 1024px)";

export default function FilterNav({ groups, filter, onPick, thumbs }: Props) {
  const [allGroup, ...restGroups] = groups;
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);
  const ignoreScrollUntilRef = useRef(0);

  // Sync tablet/mobile breakpoint: start collapsed on <=1024px so video tiles aren't covered
  useEffect(() => {
    const mq = window.matchMedia(COMPACT_BP);
    const apply = (matches: boolean) => {
      setIsCompactViewport(matches);
      setCollapsed(matches);
    };
    apply(mq.matches);
    const onChange = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Scroll behavior:
  // - Desktop (>1024px): collapse while scrolling, auto-reopen 260ms after scroll stops
  // - Tablet/Mobile (<=1024px): collapse on scroll and stay closed until tapped
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let lastY = window.scrollY;

    const handleScroll = () => {
      const now = Date.now();
      const y = window.scrollY;
      const delta = Math.abs(y - lastY);
      lastY = y;

      if (now < ignoreScrollUntilRef.current || isHoveredRef.current) {
        return;
      }

      if (delta > 1.5) {
        setCollapsed(true);
      }

      if (!isCompactViewport) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          setCollapsed(false);
        }, 260);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (timer) clearTimeout(timer);
    };
  }, [isCompactViewport]);

  // Close when tapping outside on tablet/mobile
  useEffect(() => {
    if (!isCompactViewport || collapsed) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setCollapsed(true);
      }
    };
    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [isCompactViewport, collapsed]);

  const handleSelect = (g: string) => {
    ignoreScrollUntilRef.current = Date.now() + 500;
    onPick(g);
    if (isCompactViewport) {
      setCollapsed(true);
    }
  };

  const handleCrownClick = () => {
    if (!allGroup) return;
    if (collapsed) {
      setCollapsed(false);
      return;
    }
    if (isCompactViewport) {
      if (filter !== allGroup[0]) {
        handleSelect(allGroup[0]);
      } else {
        setCollapsed(true);
      }
      return;
    }
    handleSelect(allGroup[0]);
  };

  // When collapsed, display the currently active category in the top pill so the user always knows the active filter
  const activeEntry =
    groups.find(([g]) => g === filter) ?? allGroup ?? (["All", 0] as const);
  const crownGroup = collapsed ? activeEntry[0] : (allGroup?.[0] ?? "All");
  const crownCount = collapsed ? activeEntry[1] : (allGroup?.[1] ?? 0);
  const crownLabel =
    crownGroup === "All" ? "All Archive" : crownGroup;
  const crownIsActive = collapsed ? true : filter === allGroup?.[0];

  return (
    <div className={s.overlayHost}>
      <div
        ref={cardRef}
        className={s.monolithCard}
        data-collapsed={collapsed ? "true" : "false"}
        data-compact={isCompactViewport ? "true" : "false"}
        data-lenis-prevent="true"
        data-lenis-prevent-wheel="true"
        data-lenis-prevent-touch="true"
        style={{ "--total": restGroups.length } as CSSProperties}
        onMouseEnter={() => {
          if (!isCompactViewport) {
            isHoveredRef.current = true;
            setCollapsed(false);
          }
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
      >
        {allGroup && (
          <button
            type="button"
            className={s.crown}
            aria-pressed={crownIsActive}
            aria-expanded={!collapsed}
            onClick={handleCrownClick}
          >
            <span className={s.avatar}>
              {thumbs[crownGroup] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={videoThumb(thumbs[crownGroup])} alt="" />
              ) : null}
            </span>
            <span className={s.label}>{crownLabel}</span>
            <span
              className={`${s.badge} ${crownIsActive ? s.activeBadge : ""}`}
            >
              {crownCount}
            </span>
            <span className={s.chevron} aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none">
                <path
                  d="M4 6.5L8 10.5L12 6.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>
        )}

        <div className={s.listDrawer} aria-hidden={collapsed}>
          <div className={s.listClip}>
            <div
              className={s.list}
              data-lenis-prevent="true"
              data-lenis-prevent-wheel="true"
            >
              {restGroups.map(([g, n], idx) => {
                const isActive = filter === g;
                return (
                  <button
                    key={g}
                    type="button"
                    className={s.row}
                    style={{ "--i": idx } as CSSProperties}
                    aria-pressed={isActive}
                    tabIndex={collapsed ? -1 : 0}
                    onClick={() => handleSelect(g)}
                  >
                    <span className={s.avatar}>
                      {thumbs[g] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={videoThumb(thumbs[g])} alt="" />
                      ) : null}
                    </span>
                    <span className={s.label}>{g}</span>
                    <span className={`${s.badge} ${isActive ? s.activeBadge : ""}`}>
                      {n}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
