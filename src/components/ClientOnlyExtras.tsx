"use client";
import {
  useState,
  useEffect,
  useSyncExternalStore,
  type ComponentType,
} from "react";
import { usePathname } from "next/navigation";
import { useMember } from "@/context/MemberContext";

// Sections that render CruiseChat for fans: /cruise/[username], /fans/[username], /live/*
const CHAT_SECTION_RE = /^\/(cruise|fans|live)(\/|$)/;

// localStorage keys written by the design tuners. These tools are only for the
// site owner, so regular visitors (who have none of these) never download them.
const TUNER_STORAGE_KEYS = [
  "7h_atmosphere_v1",
  "7h-scrollbar-settings-v3",
  "7h_film_overlay_v3",
];

function shouldLoadTuners(): boolean {
  const q = window.location.search;
  if (
    q.includes("tuner=true") ||
    q.includes("tune=true") ||
    q.includes("dev=true")
  ) {
    return true;
  }
  try {
    return TUNER_STORAGE_KEYS.some((k) => localStorage.getItem(k) !== null);
  } catch {
    return false;
  }
}

// Same admin signals StickyNotesOverlay uses, checked up front so the overlay
// (and its Supabase realtime socket) is never loaded for ordinary visitors.
function hasAdminSignal(role: string | undefined, pathname: string): boolean {
  if (role === "admin" || pathname.startsWith("/admin")) return true;
  if (typeof window === "undefined") return false;
  return (
    document.cookie.includes("admin_authenticated=true") ||
    window.location.search.includes("admin=true")
  );
}

export default function ClientOnlyExtras() {
  const pathname = usePathname();
  const { member } = useMember();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [DevGuide, setDevGuide] = useState<ComponentType | null>(null);
  const [SpacingInspector, setSpacingInspector] = useState<ComponentType | null>(null);
  const [FluidGap, setFluidGap] = useState<ComponentType | null>(null);
  const [BlurTuner, setBlurTuner] = useState<ComponentType | null>(null);
  const [Vitals, setVitals] = useState<ComponentType | null>(null);
  const [StickyNotes, setStickyNotes] = useState<ComponentType | null>(null);
  const [MemberDash, setMemberDash] = useState<ComponentType | null>(null);
  const [LiveCursors, setLiveCursors] = useState<ComponentType | null>(null);
  const [AtmosphereTuner, setAtmosphereTuner] = useState<ComponentType | null>(null);
  const [ScrollbarTuner, setScrollbarTuner] = useState<ComponentType | null>(null);
  const [FilmOverlayTuner, setFilmOverlayTuner] = useState<ComponentType | null>(null);

  useEffect(() => {
    let loaded = false;

    const loadExtras = () => {
      if (loaded) return;
      loaded = true;

      // Development guide overlays disabled by user preference
      // Only loaded if explicitly requested via ?tuner=true or ?gap=true
      if (
        typeof window !== "undefined" &&
        (window.location.search.includes("dev=true") ||
          window.location.search.includes("gap=true") ||
          window.location.search.includes("tuner=true"))
      ) {
        import("@/components/DevGuideLine")
          .then((m) => setDevGuide(() => m.default))
          .catch(() => {});
        import("@/components/SpacingInspector")
          .then((m) => setSpacingInspector(() => m.default))
          .catch(() => {});
        import("@/components/FluidGapTuner")
          .then((m) => setFluidGap(() => m.default))
          .catch(() => {});
      }

      if (
        typeof window !== "undefined" &&
        (window.location.search.includes("tuner=true") ||
          window.location.search.includes("tune=true"))
      ) {
        import("@/components/BlurTuner")
          .then((m) => setBlurTuner(() => m.default))
          .catch(() => {});
      }



      import("@/components/WebVitalsReporter")
        .then((m) => setVitals(() => m.default))
        .catch(() => {});

      if (shouldLoadTuners()) {
        import("@/components/GradientAtmosphereTuner")
          .then((m) => setAtmosphereTuner(() => m.default))
          .catch(() => {});

        import("@/components/ScrollbarTuner")
          .then((m) => setScrollbarTuner(() => m.default))
          .catch(() => {});

        import("@/components/background/FilmOverlayTuner")
          .then((m) => setFilmOverlayTuner(() => m.default))
          .catch(() => {});
      }

      if (
        window.location.pathname.includes("/member") ||
        window.location.pathname.includes("/dashboard")
      ) {
        import("@/components/MemberDashboard")
          .then((m) => setMemberDash(() => m.default))
          .catch(() => {});
      }
    };

    // Load extra scripts during browser idle time instead of stealing CPU during initial hydration
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const idleId = (window as any).requestIdleCallback(loadExtras, {
        timeout: 8000,
      });
      return () => (window as any).cancelIdleCallback(idleId);
    } else {
      const timerId = setTimeout(loadExtras, 8000);
      return () => clearTimeout(timerId);
    }
  }, []);

  // Internal annotation overlay: admin-only, so only fetch it once we know the
  // visitor is an admin (role resolves after the member context loads).
  const isAdminVisitor = hasAdminSignal(member?.role, pathname ?? "");
  useEffect(() => {
    if (!isAdminVisitor || StickyNotes) return;
    let cancelled = false;
    const load = () => {
      if (cancelled) return;
      import("@/components/StickyNotesOverlay")
        .then((m) => {
          if (!cancelled) setStickyNotes(() => m.default);
        })
        .catch(() => {});
    };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(load);
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = setTimeout(load, 4000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isAdminVisitor, StickyNotes]);

  // Live cursors + "N here": only on pages with the fan chat (CruiseChat).
  // Loaded on first visit to one of those sections; unmounting on other pages
  // disconnects from the realtime channel.
  const onChatPage = CHAT_SECTION_RE.test(pathname ?? "");
  useEffect(() => {
    if (!onChatPage || LiveCursors) return;
    import("@/components/LiveCursors")
      .then((m) => setLiveCursors(() => m.default))
      .catch(() => {});
  }, [onChatPage, LiveCursors]);

  if (!mounted) return null;

  return (
    <>
      {DevGuide && <DevGuide />}
      {SpacingInspector && <SpacingInspector />}
      {FluidGap && <FluidGap />}
      {BlurTuner && <BlurTuner />}
      {Vitals && <Vitals />}
      {StickyNotes && <StickyNotes />}
      {MemberDash && <MemberDash />}
      {LiveCursors && onChatPage && <LiveCursors />}
      {AtmosphereTuner && <AtmosphereTuner />}
      {ScrollbarTuner && <ScrollbarTuner />}
      {FilmOverlayTuner && <FilmOverlayTuner />}
    </>
  );
}
