"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useSyncExternalStore,
  useMemo,
  type ReactNode,
  type ComponentType,
} from "react";
import HeroUpNextBanner from "@/components/HeroUpNextBanner";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import { useSettings } from "@/lib/useSettings";
import {
  VideoSnapshotContext,
  type VideoSnapshotContextValue,
} from "@/context/VideoSnapshotContext";

const mqSubscribe = (cb: () => void) => {
  const mq =
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 1024px)")
      : null;
  mq?.addEventListener("change", cb);
  return () => mq?.removeEventListener("change", cb);
};
const mqSnapshot = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(min-width: 1024px)").matches;
const mqServerSnapshot = () => false;

const ALBUM_VIDEOS: Record<string, string> = {
  "be-here": "/movie/be-here-clip.mp4",
  "01-be-here": "/movie/be-here-clip.mp4",
  "color-in-motion": "/movie/color-in-motion-clip.mp4",
  "07-color-in-motion": "/movie/color-in-motion-clip.mp4",
  luminous: "/movie/luminous-clip.mp4",
  "09-luminous": "/movie/luminous-clip.mp4",
};

const DEFAULT_VIDEO = "/movie/loops/aint-that-just-beautiful-30s.mp4";
const SNAPSHOT_INTERVAL_MS = 30_000;
const MAX_SNAPSHOTS = 2;

interface HeroAnnouncement {
  isActive: boolean;
  text: string;
  link?: string;
  linkText?: string;
  expiresAt?: string;
}

interface HeroSanityContent {
  heroHeading?: string;
  heroVideoUrl?: string;
  heroVideoMobileUrl?: string;
  heroPosterUrl?: string;
  announcement?: HeroAnnouncement | null;
}

export default function HeroVideoPlayer({
  children,
  sanityContent,
}: {
  children?: ReactNode;
  sanityContent?: HeroSanityContent | null;
}) {
  const [videoSrc, setVideoSrc] = useState(DEFAULT_VIDEO);
  const [isVideoFading, setIsVideoFading] = useState(false);
  const [videoReady, setVideoReady] = useState(true);
  const [snapshots, setSnapshots] = useState<string[]>([]);
  const [YTComp, setYTComp] = useState<ComponentType<{
    videoId: string;
    start?: number;
    end?: number;
  }> | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHeroVisibleRef = useRef(true);

  const isDesktop = useSyncExternalStore(
    mqSubscribe,
    mqSnapshot,
    mqServerSnapshot,
  );
  const { settings } = useSettings();

  const announcement = useMemo(() => {
    const settingsAnn = (settings as { announcement?: HeroAnnouncement | null } | null)
      ?.announcement;
    const data = sanityContent?.announcement || settingsAnn || null;
    if (data?.isActive && data.text) {
      if (!data.expiresAt || new Date(data.expiresAt) > new Date()) {
        return data;
      }
    }
    return null;
  }, [sanityContent, settings]);

  const isYouTube = !videoSrc.includes(".mp4");
  const ytId = isYouTube ? videoSrc.replace(/^.*[=/]/, "") : "";
  const posterUrl =
    sanityContent?.heroPosterUrl ||
    (isDesktop
      ? "/images/hero/hero-desktop-poster.webp"
      : "/images/hero/hero-mobile-poster.webp");

  // Only load YouTube background widget if a YouTube URL is actually configured
  useEffect(() => {
    if (!isYouTube || YTComp) return;
    let active = true;
    import("@/components/HeroYTBackground")
      .then((mod) => {
        if (active) setYTComp(() => mod.default);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isYouTube, YTComp]);

  // Pause hero video immediately when scrolled past or tab is hidden to save GPU/battery
  useEffect(() => {
    const el = containerRef.current;
    if (!el || isYouTube || typeof IntersectionObserver === "undefined") return;

    const syncPlayback = () => {
      const video = videoRef.current;
      if (!video) return;
      if (isHeroVisibleRef.current && !document.hidden) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isHeroVisibleRef.current = Boolean(entry?.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.05 },
    );

    observer.observe(el);
    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [isYouTube, videoSrc]);

  // Quarter-res frame snapshot on desktop only while hero is actively visible
  const captureFrame = useCallback(() => {
    if (
      typeof window === "undefined" ||
      document.hidden ||
      !isHeroVisibleRef.current ||
      window.innerWidth < 768
    ) {
      return;
    }

    const video = videoRef.current;
    if (!video || video.paused || video.readyState < 2 || video.videoWidth === 0) {
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(video.videoWidth / 4);
      canvas.height = Math.round(video.videoHeight / 4);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.5);
      setSnapshots((prev) => [dataUrl, ...prev].slice(0, MAX_SNAPSHOTS));
    } catch {
      // ignore cross-origin canvas errors
    }
  }, []);

  useEffect(() => {
    if (isYouTube) return;
    let active = true;
    const initialTimer = setTimeout(() => {
      if (active) captureFrame();
    }, 3000);
    const intervalId = setInterval(() => {
      if (active) captureFrame();
    }, SNAPSHOT_INTERVAL_MS);
    return () => {
      active = false;
      clearTimeout(initialTimer);
      clearInterval(intervalId);
    };
  }, [captureFrame, videoSrc, isYouTube]);

  // Album -> hero video crossfade sync (loaded on-demand only when album changes)
  const handleAlbumChange = useCallback(
    (albumId: string) => {
      const next = ALBUM_VIDEOS[albumId] ?? DEFAULT_VIDEO;
      if (next === videoSrc) return;
      setIsVideoFading(true);
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = setTimeout(() => {
        setVideoSrc(next);
      }, 280);
    },
    [videoSrc],
  );

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onAlbumChange = (e: Event) => {
      const albumId = (e as CustomEvent<{ albumId?: string }>).detail?.albumId;
      if (albumId) handleAlbumChange(albumId);
    };
    window.addEventListener("7h-album-change", onAlbumChange);
    return () => window.removeEventListener("7h-album-change", onAlbumChange);
  }, [handleAlbumChange]);

  // Initial playback & preloader handshake (respects viewport visibility)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isYouTube) return;

    const markReady = () => {
      setIsVideoFading(false);
      setVideoReady(true);
      if (typeof window !== "undefined") {
        (window as Window & { __7hHeroVideoReady?: boolean }).__7hHeroVideoReady = true;
        window.dispatchEvent(new CustomEvent("7h-hero-video-ready"));
      }
    };

    video.addEventListener("canplay", markReady, { once: true });
    video.addEventListener("playing", markReady, { once: true });
    if (video.readyState >= 3) markReady();

    const triggerPlay = () => {
      const target = videoRef.current;
      if (!target || !isHeroVisibleRef.current || document.hidden) return;
      target.play().then(markReady).catch(markReady);
    };

    triggerPlay();
    window.addEventListener("preloader-wiping", triggerPlay);
    window.addEventListener("preloader-complete", triggerPlay);
    window.addEventListener("7h-preloader-done", triggerPlay);

    return () => {
      video.removeEventListener("canplay", markReady);
      video.removeEventListener("playing", markReady);
      window.removeEventListener("preloader-wiping", triggerPlay);
      window.removeEventListener("preloader-complete", triggerPlay);
      window.removeEventListener("7h-preloader-done", triggerPlay);
    };
  }, [videoSrc, isYouTube, isDesktop]);

  // Notify backdrop listener if Sanity provides custom hero media
  useEffect(() => {
    const sanityVideo = !isDesktop
      ? sanityContent?.heroVideoMobileUrl || sanityContent?.heroVideoUrl
      : sanityContent?.heroVideoUrl;
    if (sanityVideo || sanityContent?.heroPosterUrl) {
      window.dispatchEvent(
        new CustomEvent("7h-backdrop-init-sanity", {
          detail: { videoSrc: sanityVideo, posterSrc: posterUrl },
        }),
      );
    }
  }, [isDesktop, sanityContent, posterUrl]);

  const handleHeroClick = useCallback(() => {
    const video = videoRef.current;
    if (video && isHeroVisibleRef.current) {
      video.muted = true;
      video.play().catch(() => {});
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("7h-play-hero-music"));
    }
  }, []);

  const ctxValue: VideoSnapshotContextValue = useMemo(
    () => ({ snapshots }),
    [snapshots],
  );

  return (
    <VideoSnapshotContext.Provider value={ctxValue}>
      <div
        ref={containerRef}
        className="relative flex h-full w-full flex-col justify-between"
      >
        {/* Full-bleed Home Hero Video (pauses automatically when scrolled past) */}
        {!isYouTube && (
          <div className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden">
            <video
              ref={videoRef}
              key={videoSrc}
              src={videoSrc}
              poster={posterUrl}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              onCanPlay={() => setVideoReady(true)}
              className={`h-full w-full object-cover transition-opacity duration-500 ${
                isVideoFading || !videoReady ? "opacity-0" : "opacity-100"
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b0912]/45 via-transparent to-[#0b0912]/65"
            />
          </div>
        )}

        {/* Optional YouTube hero background when configured via Sanity */}
        {isYouTube && YTComp && (
          <div className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden">
            <YTComp videoId={ytId || "UQBvl_wZ0ak"} start={20} end={29} />
          </div>
        )}

        <div
          role="button"
          tabIndex={0}
          aria-label="Play video audio and music player"
          className="absolute inset-0 z-[1] h-full min-h-[48px] w-full min-w-[48px] cursor-pointer ease-in-out"
          onClick={handleHeroClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleHeroClick();
            }
          }}
          title="Click to play video audio & music player"
        />

        {/* Hero Foreground Content & UP NEXT Banner */}
        <div className="site-container pointer-events-none relative z-[10] flex h-full w-full flex-col justify-between pt-[76px] pb-16 md:pt-[88px] md:pb-20">
          {announcement ? (
            <div className="pointer-events-auto w-full pt-1 sm:pt-2">
              <AnnouncementBanner
                text={announcement.text}
                link={announcement.link}
                linkText={announcement.linkText}
                inline={true}
                className="w-full animate-[fade-in-up_0.8s_var(---expo)_0.2s_both]"
              />
            </div>
          ) : (
            <div />
          )}

          <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-end lg:justify-end lg:gap-8">
            <h1 id="hero-heading" className="sr-only">
              {sanityContent?.heroHeading || "7TH HEAVEN"}
            </h1>

            <div className="pointer-events-auto w-full shrink-0 lg:w-auto lg:max-w-[550px]">
              <HeroUpNextBanner />
            </div>
          </div>

          {children && (
            <div className="pointer-events-auto mt-4 flex w-full flex-col items-end gap-6 md:flex-row">
              <div className="relative z-30 flex justify-start">{children}</div>
            </div>
          )}
        </div>
      </div>
    </VideoSnapshotContext.Provider>
  );
}
