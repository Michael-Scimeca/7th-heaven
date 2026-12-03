"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import styles from "./TestVideo.module.css";
import FilterNav from "./FilterNav";

type Clip = { id: string; title: string; group: string; year?: number; duration?: string; src: string };
type VideoCategory = {
  category: string;
  videos: { id: string; title: string; year?: number; duration?: string }[];
};

// Bento rhythm on a 12-column grid; repeats down the wall
const SPANS = ["s5", "s3", "s4", "s4", "s4", "s4", "s3", "s6", "s3", "s4", "s4", "s4"];
const TICKER = "MUSIC VIDEOS • FULL CONCERTS • TV APPEARANCES • CRUISE • MEDLEYS • COVERS • ";

const fmt = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

type FlipVars = {
  dx: number;
  dy: number;
  sx: number;
  sy: number;
};

function computeFlipFromTile(tileEl: HTMLElement | null): FlipVars {
  if (!tileEl || typeof window === "undefined") {
    return { dx: 0, dy: 24, sx: 0.72, sy: 0.72 };
  }
  const rect = tileEl.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  // Approximate target stage bounds inside full-screen player grid
  const stageW = Math.max(vw - 32, 320);
  const stageH = Math.max(vh - 246, 220);
  const stageCenterX = vw / 2;
  const stageCenterY = 74 + stageH / 2;

  const tileCenterX = rect.left + rect.width / 2;
  const tileCenterY = rect.top + rect.height / 2;

  return {
    dx: Math.round(tileCenterX - stageCenterX),
    dy: Math.round(tileCenterY - stageCenterY),
    sx: Number(Math.max(0.16, Math.min(0.95, rect.width / stageW)).toFixed(3)),
    sy: Number(Math.max(0.16, Math.min(0.95, rect.height / stageH)).toFixed(3)),
  };
}

function Tile({
  clip,
  span,
  index,
  onOpen,
}: {
  clip: Clip;
  span: string;
  index: number;
  onOpen: (el: HTMLButtonElement) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  // Only load and play previews while the tile is on screen
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = clip.src;
          if (!reduce) v.play().catch(() => { });
        } else v.pause();
      },
      { threshold: 0.2, rootMargin: "200px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [clip.src]);

  return (
    <button
      type="button"
      data-tile-index={index}
      className={`${styles.tile} ${styles[span]}`}
      onClick={(e) => onOpen(e.currentTarget)}
      aria-label={`Play ${clip.title}`}
    >
      <video ref={ref} className={styles.tileVideo} muted loop playsInline preload="none" />
      <span className={styles.scrim} />
      <span className={styles.playDot} aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
      </span>
      <span className={styles.meta}>
        <span className={styles.tileText}>
          <span className={styles.tileGroup}>{clip.group}{clip.year ? ` · ${clip.year}` : ""}</span>
          <span className={styles.tileTitle}>{clip.title}</span>
        </span>
        {clip.duration && <span className={styles.chip}>{clip.duration}</span>}
      </span>
    </button>
  );
}

export default function TestVideoClient() {
  const [clips, setClips] = useState<Clip[]>([]);
  const [filter, setFilter] = useState("All");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [open, setOpen] = useState<number | null>(null);
  const [closing, setClosing] = useState(false);
  const [flipVars, setFlipVars] = useState<FlipVars>({
    dx: 0,
    dy: 24,
    sx: 0.72,
    sy: 0.72,
  });
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [muted, setMuted] = useState(false);
  const vid = useRef<HTMLVideoElement>(null);
  const scrub = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const playBtn = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const dragging = useRef(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/data/videos.json").then((r) => (r.ok ? (r.json() as Promise<VideoCategory[]>) : [])),
      fetch("/data/available-previews.json").then((r) => (r.ok ? (r.json() as Promise<string[]>) : [])),
    ])
      .then(([cats, available]) => {
        if (cancelled) return;
        const ready = new Set(available);
        const seen = new Set<string>();
        const list: Clip[] = [];
        cats.forEach((c) =>
          c.videos.forEach((v) => {
            if (!ready.has(v.id) || seen.has(v.id)) return;
            seen.add(v.id);
            list.push({ ...v, group: c.category, src: `/movie/previews/${v.id}.mp4` });
          }),
        );
        setClips(list);
      })
      .catch(() => { });
    return () => {
      cancelled = true;
    };
  }, []);

  const groups = useMemo(() => {
    const counts = new Map<string, number>();
    clips.forEach((c) => counts.set(c.group, (counts.get(c.group) ?? 0) + 1));
    return [["All", clips.length] as const, ...counts.entries()];
  }, [clips]);

  const thumbs = useMemo(() => {
    const m: Record<string, string> = {};
    clips.forEach((c) => {
      m[c.group] ??= c.id;
      m.All ??= c.id;
    });
    return m;
  }, [clips]);

  const pickFilter = (g: string) => {
    setFilter(g);
    setOpen(null);
    const wall = document.getElementById("tv-wall");
    if (wall && wall.getBoundingClientRect().top < 0) {
      window.scrollTo({ top: window.scrollY + wall.getBoundingClientRect().top - 180, behavior: "smooth" });
    }
  };

  const shown = useMemo(() => (filter === "All" ? clips : clips.filter((c) => c.group === filter)), [clips, filter]);
  const clip = open === null ? null : shown[open];

  const go = useCallback(
    (i: number) => {
      if (!shown.length) return;
      setTime(0);
      setDur(0);
      setOpen((i + shown.length) % shown.length);
    },
    [shown.length],
  );

  const close = useCallback(() => {
    vid.current?.pause();
    if (open !== null) {
      const activeTile = document.querySelector<HTMLElement>(
        `[data-tile-index="${open}"]`,
      );
      if (activeTile) {
        setFlipVars(computeFlipFromTile(activeTile));
      }
    }
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setClosing(false);
      setOpen(null);
      lastFocus.current?.focus();
      return;
    }
    setClosing(true);
    window.setTimeout(() => {
      setClosing(false);
      setOpen(null);
      lastFocus.current?.focus();
    }, 310);
  }, [open]);

  const toggle = useCallback(() => {
    const v = vid.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => { });
    else v.pause();
  }, []);

  const openAt = (i: number, tileEl: HTMLButtonElement) => {
    lastFocus.current = tileEl;
    setClosing(false);
    setFlipVars(computeFlipFromTile(tileEl));
    go(i);
  };

  useEffect(() => {
    if (open === null) return;
    const lenis = (
      window as unknown as { __lenis?: { stop: () => void; start: () => void } }
    ).__lenis;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    playBtn.current?.focus();
    vid.current?.play().catch(() => { });
    // keep the active thumbnail centered in the strip without scrolling the document
    const thumbEl = stripRef.current?.querySelector<HTMLElement>(
      `[data-thumb="${open}"]`,
    );
    if (thumbEl && stripRef.current) {
      const stripRect = stripRef.current.getBoundingClientRect();
      const thumbRect = thumbEl.getBoundingClientRect();
      const targetLeft =
        stripRef.current.scrollLeft +
        (thumbRect.left - stripRect.left) -
        stripRect.width / 2 +
        thumbRect.width / 2;
      stripRef.current.scrollTo({ left: targetLeft, behavior: "smooth" });
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [open]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      const v = vid.current;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight" && v) v.currentTime = Math.min(v.duration, v.currentTime + 5);
      else if (e.key === "ArrowLeft" && v) v.currentTime = Math.max(0, v.currentTime - 5);
      else if (e.key === "]") go(open + 1);
      else if (e.key === "[") go(open - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, go]);

  const seekFromPointer = (clientX: number) => {
    const el = scrub.current;
    const v = vid.current;
    if (!el || !v || !v.duration) return;
    const r = el.getBoundingClientRect();
    v.currentTime = Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * v.duration;
    setTime(v.currentTime);
  };

  const pct = dur ? (time / dur) * 100 : 0;

  return (
    <main className={styles.page}>
      <h1 className={styles.srOnly}>7th Heaven videos</h1>


      <section id="tv-wall" className={styles.wall} aria-label="Videos">
        {shown.map((c, i) => (
          <Tile
            key={c.id}
            clip={c}
            span={SPANS[i % SPANS.length]}
            index={i}
            onOpen={(el) => openAt(i, el)}
          />
        ))}
      </section>

      {mounted &&
        createPortal(
          <>
            <nav aria-label="Filter videos">
              <FilterNav groups={groups} filter={filter} onPick={pickFilter} thumbs={thumbs} />
            </nav>

            <div className={styles.ticker} aria-hidden="true">
              <div className={styles.tickerTrack}>
                <span>{TICKER}</span>
                <span>{TICKER}</span>
              </div>
            </div>

            <div className={styles.badge} aria-hidden="true">
              <svg viewBox="0 0 80 80" className={styles.badgeRing}>
                <defs>
                  <path id="tv-ring" d="M40,40 m-31,0 a31,31 0 1,1 62,0 a31,31 0 1,1 -62,0" />
                </defs>
                <text>
                  <textPath href="#tv-ring">7TH HEAVEN • MEDIA • 7TH HEAVEN • MEDIA •</textPath>
                </text>
              </svg>
              <span>7</span>
            </div>
          </>,
          document.body,
        )}

      {typeof document !== "undefined" && clip && open !== null && createPortal(
        <div
          className={styles.player}
          data-closing={closing ? "true" : undefined}
          data-lenis-prevent="true"
          data-lenis-prevent-wheel="true"
          data-lenis-prevent-touch="true"
          style={
            {
              "--flip-x": `${flipVars.dx}px`,
              "--flip-y": `${flipVars.dy}px`,
              "--flip-sx": flipVars.sx,
              "--flip-sy": flipVars.sy,
            } as CSSProperties
          }
          role="dialog"
          aria-modal="true"
          aria-labelledby="tv-title"
        >
          <div className={styles.pTop}>
            <h2 id="tv-title" className={styles.pTitle}>{clip.title}</h2>
            <span className={styles.chip}>{clip.group}{clip.year ? ` · ${clip.year}` : ""}</span>
            <a className={styles.ytLink} href={`https://www.youtube.com/watch?v=${clip.id}`} target="_blank" rel="noopener noreferrer">
              Full video on YouTube
            </a>
            <button type="button" className={styles.iconBtn} onClick={close} aria-label="Close player">
              <svg viewBox="0 0 24 24"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z" /></svg>
            </button>
          </div>

          <div className={styles.stage}>
            <video
              key={clip.src}
              ref={vid}
              className={styles.stageVideo}
              src={clip.src}
              playsInline
              muted={muted}
              onClick={toggle}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={(e) => !dragging.current && setTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
              onEnded={() => go(open + 1)}
            />
          </div>

          <div className={styles.controls}>
            <button type="button" className={`${styles.iconBtn} ${styles.hideSm}`} onClick={() => go(open - 1)} aria-label="Previous clip">
              <svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" /></svg>
            </button>
            <button ref={playBtn} type="button" className={styles.bigPlay} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
              <svg viewBox="0 0 24 24">
                {playing ? <path d="M6 5h4v14H6zm8 0h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
              </svg>
            </button>
            <button type="button" className={`${styles.iconBtn} ${styles.hideSm}`} onClick={() => go(open + 1)} aria-label="Next clip">
              <svg viewBox="0 0 24 24"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" /></svg>
            </button>
            <div
              ref={scrub}
              className={styles.scrub}
              role="slider"
              tabIndex={0}
              aria-label="Seek"
              aria-valuemin={0}
              aria-valuemax={Math.round(dur)}
              aria-valuenow={Math.round(time)}
              aria-valuetext={`${fmt(time)} of ${fmt(dur)}`}
              onPointerDown={(e) => {
                dragging.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                seekFromPointer(e.clientX);
              }}
              onPointerMove={(e) => dragging.current && seekFromPointer(e.clientX)}
              onPointerUp={() => (dragging.current = false)}
            >
              <div
                className={styles.track}
                style={{ "--pct": `${pct}%` } as CSSProperties}
              >
                <div className={styles.fill} />
                <div className={styles.knob} />
              </div>
            </div>
            <span className={styles.time}>{fmt(time)} / {fmt(dur)}</span>
            <button type="button" className={styles.iconBtn} onClick={() => setMuted((m) => !m)} aria-label={muted ? "Unmute" : "Mute"}>
              <svg viewBox="0 0 24 24">
                {muted ? (
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z" />
                ) : (
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" />
                )}
              </svg>
            </button>
          </div>

          <div
            ref={stripRef}
            className={styles.strip}
            data-lenis-prevent="true"
            onWheel={(e) => {
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.currentTarget.scrollLeft += e.deltaY;
              }
            }}
          >
            {shown.map((c, i) => (
              <button
                key={c.id}
                data-thumb={i}
                type="button"
                className={styles.thumb}
                aria-current={i === open}
                aria-label={c.title}
                onClick={() => go(i)}
              >
                <img src={`https://i.ytimg.com/vi/${c.id}/mqdefault.jpg`} alt="" loading="lazy" />
                <span>{c.title}</span>
              </button>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </main>
  );
}
