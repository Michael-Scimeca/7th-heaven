"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  MapPin,
  Ticket,
  Sparkles,
  Check,
  Copy,
  Play,
  Pause,
  Eye,
  EyeOff,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Bell,
} from "lucide-react";
import PageSection from "@/components/PageSection";
import SectionHeader from "@/components/SectionHeader";
import Stack from "@/components/Stack";
import Toggle from "@/components/Toggle";
import GleechatCanvasBackground, {
  type ThemeEnvId,
} from "./GleechatCanvasBackground";
import styles from "./ThemeTest.module.css";

/* ============================================================================
   6-COLOR THEME PALETTE
   - Crimson Light       #F5323D
   - Midnight Blue Med   #15318C
   - Yellow Green Darker #C4D628
   - Purple Darker       #680E88
   - Vivid Violet        #9C06FA
   - Forest Green Pure   #18B211
   ============================================================================ */

interface ThemeColorToken {
  id: string;
  name: string;
  hex: string;
  role: string;
  usage: string;
  lightText: boolean;
}

const THEME_PALETTE: ThemeColorToken[] = [
  {
    id: "crimson",
    name: "Crimson Light",
    hex: "#F5323D",
    role: "Primary Action & Energy",
    usage:
      "Primary CTAs, ticket buttons, active progress nodes, Perlin particle highlights",
    lightText: true,
  },
  {
    id: "midnight",
    name: "Midnight Blue Medium",
    hex: "#15318C",
    role: "Atmospheric Depth",
    usage:
      "Midnight 3D environment canvas, radial glow spheres, tour card bases",
    lightText: true,
  },
  {
    id: "chartreuse",
    name: "Yellow Green Darker",
    hex: "#C4D628",
    role: "Spotlight & Highlights",
    usage:
      "Date pills, VIP callouts, focus rings, twinkling 3D Perlin particles",
    lightText: false,
  },
  {
    id: "purple-dark",
    name: "Purple Darker",
    hex: "#680E88",
    role: "Brand Surface Anchor",
    usage: "Violet 3D environment backdrop, active tabs, Fibonacci glow spheres",
    lightText: true,
  },
  {
    id: "violet",
    name: "Vivid Violet",
    hex: "#9C06FA",
    role: "Electric Brand Accent",
    usage:
      "Secondary CTAs, interactive hover borders, glow spheres & particles",
    lightText: true,
  },
  {
    id: "forest",
    name: "Forest Green Pure",
    hex: "#18B211",
    role: "Live & Verified Status",
    usage:
      "Live ticket status indicators, confirmation states, radial aura spheres",
    lightText: true,
  },
];

const SAMPLE_SHOWS = [
  {
    id: "chicago-fest",
    date: "FRI • JUL 18",
    venue: "Navy Pier Lakefront Stage",
    city: "Chicago, IL",
    status: "Tickets Available",
    lowTickets: false,
    note: "30 Songs in 30 Minutes Headline Set",
  },
  {
    id: "naperville-rib",
    date: "SAT • AUG 02",
    venue: "Naperville Exchange Club Park",
    city: "Naperville, IL",
    status: "Almost Sold Out",
    lowTickets: true,
    note: "VIP Pit + Meet & Greet Passes",
  },
  {
    id: "milwaukee-summer",
    date: "FRI • AUG 15",
    venue: "BMO Pavilion Lakefront",
    city: "Milwaukee, WI",
    status: "Tickets Available",
    lowTickets: false,
    note: "40th Anniversary Tour Special",
  },
];

interface SectionRailItem {
  id: string;
  index: string;
  label: string;
  env: ThemeEnvId;
}

const SECTION_RAIL: SectionRailItem[] = [
  { id: "hero-top", index: "01", label: "Intro", env: "midnight" },
  { id: "palette-tokens", index: "02", label: "6-Color Palette", env: "midnight" },
  { id: "tour-preview", index: "03", label: "Upcoming Shows", env: "midnight" },
  { id: "interactive-ui", index: "04", label: "Interactive UI", env: "midnight" },
];

function GlitchText({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((char, idx) => (
        <span
          key={`${char}-${idx}`}
          className={styles.glitchLetter}
          style={
            {
              "--letter-delay": `${((idx * 23) % 190) + 15}ms`,
            } as React.CSSProperties
          }
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </>
  );
}

export default function ThemeTestClient() {
  const [activeEnv, setActiveEnv] = useState<ThemeEnvId>("midnight");
  const [manualEnv, setManualEnv] = useState<ThemeEnvId | null>(null);
  const [activeSectionId, setActiveSectionId] = useState<string>("hero-top");
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuParallax, setMenuParallax] = useState({ x: 0, y: 0 });
  const [isPaused, setIsPaused] = useState(false);
  const [parallax, setParallax] = useState(true);
  const [cleanView, setCleanView] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"buttons" | "alerts" | "forms">(
    "buttons"
  );
  const [vipAlerts, setVipAlerts] = useState(true);
  const [smsDrops, setSmsDrops] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleCopyHex = useCallback((token: ThemeColorToken) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(token.hex)
      .then(() => {
        setCopiedId(token.id);
        window.setTimeout(() => setCopiedId(null), 1600);
      })
      .catch(() => {
        // Ignore clipboard errors
      });
  }, []);

  // Suppress global layout ambient gradient while on /theme-test
  useEffect(() => {
    document.documentElement.dataset.themeTestIsolated = "true";
    return () => {
      delete document.documentElement.dataset.themeTestIsolated;
    };
  }, []);

  // Scroll tracking: drives 3D camera glide + automatic Gleec tiled-grid environment wipes
  useEffect(() => {
    const handleScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(progress);

      const viewportMid = window.innerHeight * 0.48;
      let matched = SECTION_RAIL[0];
      for (const item of SECTION_RAIL) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportMid) {
          matched = item;
        }
      }
      setActiveSectionId(matched.id);
      if (manualEnv === null) {
        setActiveEnv(matched.env);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [manualEnv]);

  // Close Gleec menu overlay on Escape key + drive live mouse parallax while open
  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };

    const handleMove = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      setMenuParallax({ x: -nx * 28, y: -ny * 22 });
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointermove", handleMove);
    };
  }, [menuOpen]);

  const scrollToSection = useCallback((item: SectionRailItem) => {
    setMenuOpen(false);
    setManualEnv(null);
    setActiveEnv(item.env);
    setActiveSectionId(item.id);
    const el = document.getElementById(item.id);
    el?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const displayedEnv = manualEnv ?? activeEnv;
  const isLightMode = displayedEnv === "light";

  return (
    <main
      className={`${styles.pageRoot} ${isLightMode ? styles.pageRootLight : ""}`}
    >
      {/* Full-viewport Gleec-style Three.js 3D Particle Grid + Fibonacci Radial Glow */}
      <div className={styles.canvasLayer} aria-hidden="true">
        <GleechatCanvasBackground
          activeEnv={displayedEnv}
          scrollProgress={scrollProgress}
          menuOpen={menuOpen}
          isPaused={isPaused}
          parallax={parallax}
          className={styles.gradientCanvas}
        />
      </div>

      {/* Top-right Gleec-style 3-dot -> animated X circle nav trigger */}
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        className={`${styles.menuTrigger} ${
          menuOpen ? styles.menuTriggerActive : ""
        }`}
      >
        <span className={styles.menuTriggerCircle} aria-hidden="true" />
        <span className={styles.menuDots} aria-hidden="true">
          <span className={`${styles.menuDot} ${styles.menuDotTop}`} />
          <span className={`${styles.menuDot} ${styles.menuDotMid}`} />
          <span className={`${styles.menuDot} ${styles.menuDotBot}`} />
        </span>
        <span
          className={`${styles.menuCrossBar} ${styles.menuCrossBarA}`}
          aria-hidden="true"
        />
        <span
          className={`${styles.menuCrossBar} ${styles.menuCrossBarB}`}
          aria-hidden="true"
        />
      </button>

      {/* Full-screen Gleec-style parallax navigation overlay */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Site Navigation"
        aria-hidden={!menuOpen}
        className={`${styles.menuOverlay} ${
          menuOpen ? styles.menuOverlayOpen : ""
        }`}
      >
        <div
          className={styles.menuInner}
          style={
            {
              "--menu-px": `${menuParallax.x.toFixed(1)}px`,
              "--menu-py": `${menuParallax.y.toFixed(1)}px`,
            } as React.CSSProperties
          }
        >
          <nav className={styles.menuLinksList} aria-label="Primary sections">
            {SECTION_RAIL.map((item) => (
              <button
                key={item.id}
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => scrollToSection(item)}
                className={styles.menuLinkItem}
              >
                <span className={styles.menuLinkIndex}>{item.index}</span>
                <span className={styles.menuLinkTitle}>
                  <GlitchText text={item.label} />
                  <span className={styles.menuLinkUnderline} aria-hidden="true" />
                </span>
              </button>
            ))}
          </nav>

          <div className={styles.menuSubLinks}>
            <button
              type="button"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => {
                setMenuOpen(false);
                setCleanView(true);
              }}
              className={styles.menuSubLink}
            >
              <GlitchText text="Raw 3D Canvas View" />
            </button>
            <button
              type="button"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              className={styles.menuSubLink}
            >
              <GlitchText text="Close Menu (Esc)" />
            </button>
          </div>
        </div>
      </div>

      {/* Left vertical Gleec-style section progress rail */}
      {!cleanView && !menuOpen && (
        <nav className={styles.railNav} aria-label="Section navigation">
          {SECTION_RAIL.map((item, idx) => {
            const isActive = activeSectionId === item.id;
            return (
              <div key={item.id} className={styles.railItem}>
                {idx > 0 && (
                  <span className={styles.railLine} aria-hidden="true" />
                )}
                <button
                  type="button"
                  onClick={() => scrollToSection(item)}
                  aria-label={`${item.index} ${item.label}`}
                  className={`${styles.railNode} ${
                    isActive ? styles.railNodeActive : ""
                  }`}
                >
                  <span className={styles.railLabel}>
                    {item.index} {item.label}
                  </span>
                </button>
              </div>
            );
          })}
        </nav>
      )}

      <div
        className={`${styles.mainContent} ${
          cleanView || menuOpen ? styles.contentHidden : ""
        }`}
      >
        {/* HERO HEADER */}
        <header id="hero-top" className={styles.heroHeader}>
          <div className="site-container">
            <div className={styles.heroInner}>
              <h1 className={styles.heroTitle}>
                7th Heaven Color Theme Preview
              </h1>
              <p className={`text-body ${styles.heroLead}`}>
                Built on the Gleechat Three.js canvas architecture: an infinite
                tiled 3D Perlin particle field, 10 Fibonacci-sphere radial glow
                planes, pointer parallax tilt, and 32×24 tiled-grid environment
                wipes as you scroll through your 6-color theme.
              </p>
              <div className={styles.ctaRow}>
                <button
                  type="button"
                  onClick={() => scrollToSection(SECTION_RAIL[2])}
                  className={styles.btnPrimary}
                >
                  <Ticket className="size-4" />
                  <span>Glide to Shows (Violet Wipe)</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection(SECTION_RAIL[3])}
                  className={styles.btnViolet}
                >
                  <Sparkles className="size-4" />
                  <span>Test Light Environment Wipe</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* SECTION 1: 6-COLOR PALETTE TOKENS */}
        <PageSection
          id="palette-tokens"
          aria-labelledby="palette-tokens-heading"
          size="sm"
        >
          <Stack gap="lg">
            <SectionHeader
              id="palette-tokens-heading"
              title="6-Color Theme Palette"
              subtitle="Click any swatch to copy its hex value. Every color drives both the Three.js particle & radial-glow canvas and the foreground UI tokens."
            />
            <div className={styles.swatchGrid}>
              {THEME_PALETTE.map((token) => (
                <button
                  key={token.id}
                  type="button"
                  onClick={() => handleCopyHex(token)}
                  className={styles.swatchCard}
                  style={{ "--swatch-hex": token.hex } as React.CSSProperties}
                >
                  <div className={styles.swatchBanner}>
                    <span
                      className={`font-mono text-caption font-bold uppercase ${
                        token.lightText ? "text-white" : "text-slate-950"
                      }`}
                    >
                      {token.hex}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption font-semibold ${
                        token.lightText
                          ? "bg-black/30 text-white"
                          : "bg-black/15 text-slate-950"
                      }`}
                    >
                      {copiedId === token.id ? (
                        <>
                          <Check className="size-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </span>
                  </div>
                  <div className={styles.swatchBody}>
                    <h3 className={isLightMode ? "text-slate-950" : "text-white"}>
                      {token.name}
                    </h3>
                    <span
                      className={`font-mono text-caption ${
                        isLightMode ? "text-slate-700" : "text-white/75"
                      }`}
                    >
                      {token.role}
                    </span>
                    <p
                      className={`text-small ${
                        isLightMode ? "text-slate-600" : "text-white/65"
                      }`}
                    >
                      {token.usage}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </Stack>
        </PageSection>

        {/* SECTION 2: LIVE TOUR CARDS PREVIEW */}
        <PageSection
          id="tour-preview"
          aria-labelledby="tour-preview-heading"
          size="sm"
        >
          <Stack gap="lg">
            <SectionHeader
              id="tour-preview-heading"
              title="Site Component Preview • Upcoming Shows"
              subtitle="Scrolling here triggers the Violet 3D environment wipe (Purple Darker backdrop + Vivid Violet & Forest Green Pure glow spheres) while the camera glides through the particle grid."
            />
            <div className={styles.tourGrid}>
              {SAMPLE_SHOWS.map((show) => (
                <article key={show.id} className={styles.showCard}>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`${styles.datePill} font-mono text-caption`}
                    >
                      <Calendar className="size-3.5" />
                      <span>{show.date}</span>
                    </span>
                    <span
                      className={`font-mono text-caption ${
                        show.lowTickets ? styles.statusLow : styles.statusLive
                      }`}
                    >
                      <span
                        className={
                          show.lowTickets
                            ? styles.statusDotLow
                            : styles.statusDotLive
                        }
                      />
                      <span>{show.status}</span>
                    </span>
                  </div>

                  <Stack gap="xs">
                    <h3 className="text-white">{show.venue}</h3>
                    <p className="flex items-center gap-1.5 text-small text-white/80">
                      <MapPin className="size-4 shrink-0" />
                      <span>{show.city}</span>
                    </p>
                    <p className="text-small text-white/70">{show.note}</p>
                  </Stack>

                  <div className="mt-auto flex items-center gap-3 pt-2">
                    <button type="button" className={styles.btnPrimary}>
                      <Ticket className="size-4" />
                      <span>Get Tickets</span>
                    </button>
                    <button type="button" className={styles.btnMidnight}>
                      <span>Details</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </Stack>
        </PageSection>

        {/* SECTION 3: INTERACTIVE CONTROLS, BUTTONS & ALERTS */}
        <PageSection
          id="interactive-ui"
          aria-labelledby="interactive-ui-heading"
          size="sm"
        >
          <Stack gap="lg">
            <SectionHeader
              id="interactive-ui-heading"
              title="Interactive UI & Light-Mode Canvas Wipe"
              subtitle="Just like gleechat.com's /join-in view, reaching this section wipes the canvas into the crisp light environment with Midnight Blue & Crimson Light 3D particles."
              action={
                <div
                  className={styles.tabBar}
                  role="tablist"
                  aria-label="UI Showcase Tabs"
                >
                  {(["buttons", "alerts", "forms"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab}
                      onClick={() => setActiveTab(tab)}
                      className={`${styles.tabBtn} ${
                        activeTab === tab ? styles.tabBtnActive : ""
                      }`}
                    >
                      {tab === "buttons"
                        ? "Buttons"
                        : tab === "alerts"
                          ? "Alerts"
                          : "Forms & Toggles"}
                    </button>
                  ))}
                </div>
              }
            />

            <div className={styles.uiGrid}>
              {(activeTab === "buttons" || activeTab === "alerts") && (
                <div className={styles.uiPanel}>
                  <h3 className={isLightMode ? "text-slate-950" : "text-white"}>
                    Action Hierarchy
                  </h3>
                  <p
                    className={`text-small ${
                      isLightMode ? "text-slate-700" : "text-white/75"
                    }`}
                  >
                    Every color in the 6-color system has a distinct visual
                    weight for primary, secondary, spotlight, and confirmation
                    actions.
                  </p>
                  <div className={styles.ctaRow}>
                    <button type="button" className={styles.btnPrimary}>
                      Crimson Primary
                    </button>
                    <button type="button" className={styles.btnViolet}>
                      Vivid Violet
                    </button>
                    <button type="button" className={styles.btnChartreuse}>
                      Chartreuse VIP
                    </button>
                    <button type="button" className={styles.btnForest}>
                      Forest Live
                    </button>
                    <button type="button" className={styles.btnMidnight}>
                      Midnight Blue
                    </button>
                  </div>
                </div>
              )}

              {(activeTab === "alerts" || activeTab === "buttons") && (
                <div className={styles.uiPanel}>
                  <h3 className={isLightMode ? "text-slate-950" : "text-white"}>
                    Status & Notification Banners
                  </h3>
                  <Stack gap="sm">
                    <div
                      className={styles.alertBox}
                      style={
                        { "--alert-accent": "#18B211" } as React.CSSProperties
                      }
                    >
                      <CheckCircle2 className={`size-5 ${styles.alertIcon}`} />
                      <div>
                        <p
                          className={`text-small font-semibold ${
                            isLightMode ? "text-slate-950" : "text-white"
                          }`}
                        >
                          Forest Green Pure (#18B211) • Tickets Confirmed
                        </p>
                        <p
                          className={`text-caption ${
                            isLightMode ? "text-slate-600" : "text-white/70"
                          }`}
                        >
                          Your mobile passes for Navy Pier Lakefront Stage are
                          ready.
                        </p>
                      </div>
                    </div>

                    <div
                      className={styles.alertBox}
                      style={
                        { "--alert-accent": "#C4D628" } as React.CSSProperties
                      }
                    >
                      <AlertTriangle className={`size-5 ${styles.alertIcon}`} />
                      <div>
                        <p
                          className={`text-small font-semibold ${
                            isLightMode ? "text-slate-950" : "text-white"
                          }`}
                        >
                          Yellow Green Darker (#C4D628) • VIP Doors Early Entry
                        </p>
                        <p
                          className={`text-caption ${
                            isLightMode ? "text-slate-600" : "text-white/70"
                          }`}
                        >
                          Soundcheck access opens 90 minutes before general
                          admission.
                        </p>
                      </div>
                    </div>

                    <div
                      className={styles.alertBox}
                      style={
                        { "--alert-accent": "#F5323D" } as React.CSSProperties
                      }
                    >
                      <Flame className={`size-5 ${styles.alertIcon}`} />
                      <div>
                        <p
                          className={`text-small font-semibold ${
                            isLightMode ? "text-slate-950" : "text-white"
                          }`}
                        >
                          Crimson Light (#F5323D) • Final 15 Tickets Left
                        </p>
                        <p
                          className={`text-caption ${
                            isLightMode ? "text-slate-600" : "text-white/70"
                          }`}
                        >
                          Naperville VIP Pit is nearly at capacity for Saturday
                          night.
                        </p>
                      </div>
                    </div>
                  </Stack>
                </div>
              )}

              {activeTab === "forms" && (
                <div className={styles.uiPanel}>
                  <h3 className={isLightMode ? "text-slate-950" : "text-white"}>
                    Fan Alerts & Form Inputs
                  </h3>
                  <p
                    className={`text-small ${
                      isLightMode ? "text-slate-700" : "text-white/75"
                    }`}
                  >
                    Inputs use Vivid Violet borders with Yellow Green Darker
                    focus rings for clear keyboard accessibility.
                  </p>
                  <Stack gap="md">
                    <label className="flex flex-col gap-2">
                      <span
                        className={`text-caption font-mono uppercase ${
                          isLightMode ? "text-slate-700" : "text-white/75"
                        }`}
                      >
                        Email Address
                      </span>
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => {
                          setEmailInput(e.target.value);
                          setSubscribed(false);
                        }}
                        placeholder="fan@7thheavenband.com"
                        className={styles.inputField}
                      />
                    </label>

                    <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3">
                      <span
                        className={`text-small ${
                          isLightMode ? "text-slate-800" : "text-white/85"
                        }`}
                      >
                        VIP Pre-Sale Alerts
                      </span>
                      <Toggle
                        checked={vipAlerts}
                        onChange={setVipAlerts}
                        label="VIP Pre-Sale Alerts"
                        hideLabel
                        size="md"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3">
                      <span
                        className={`text-small ${
                          isLightMode ? "text-slate-800" : "text-white/85"
                        }`}
                      >
                        SMS Setlist Drops
                      </span>
                      <Toggle
                        checked={smsDrops}
                        onChange={setSmsDrops}
                        label="SMS Setlist Drops"
                        hideLabel
                        size="md"
                      />
                    </div>

                    <div className={styles.ctaRow}>
                      <button
                        type="button"
                        onClick={() => setSubscribed(true)}
                        className={styles.btnForest}
                      >
                        <Bell className="size-4" />
                        <span>
                          {subscribed ? "Subscribed!" : "Save Preferences"}
                        </span>
                      </button>
                    </div>
                  </Stack>
                </div>
              )}
            </div>
          </Stack>
        </PageSection>
      </div>

      {cleanView ? (
        <button
          type="button"
          onClick={() => setCleanView(false)}
          className={styles.floatingRevealBtn}
          aria-label="Show theme test page"
        >
          <Eye className="size-4" />
          <span>Show Page</span>
        </button>
      ) : (
        <aside
          aria-label="Gleechat 3D Canvas Controls"
          className={styles.inspectorAside}
        >
          <div className="flex items-center justify-between gap-2 p-4">
            <div className="flex items-center gap-2 font-mono text-caption font-bold uppercase text-white">
              <SlidersHorizontal className="size-4" />
              <span>3D Canvas</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCleanView(true)}
                aria-label="Hide page content to view raw 3D canvas"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                <EyeOff className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? "Resume animation" : "Pause animation"}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                {isPaused ? (
                  <Play className="size-3.5" />
                ) : (
                  <Pause className="size-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setControlsOpen((o) => !o)}
                aria-label={
                  controlsOpen ? "Collapse controls" : "Expand controls"
                }
                aria-expanded={controlsOpen}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                {controlsOpen ? (
                  <ChevronUp className="size-4" />
                ) : (
                  <ChevronDown className="size-4" />
                )}
              </button>
            </div>
          </div>

          {controlsOpen && (
            <div className="flex flex-col gap-4 border-t border-white/10 p-4 text-caption">
              <div className="flex flex-col gap-2">
                <span className="font-mono uppercase text-white/65">
                  3D Environment
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "midnight", label: "Midnight" },
                      { id: "violet", label: "Violet" },
                      { id: "light", label: "Light" },
                    ] as const
                  ).map((env) => (
                    <button
                      key={env.id}
                      type="button"
                      onClick={() => {
                        setManualEnv(env.id);
                        setActiveEnv(env.id);
                      }}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 font-mono transition-colors ${
                        displayedEnv === env.id
                          ? "border-white bg-white/20 text-white"
                          : "border-white/10 bg-white/5 text-white/70 hover:text-white"
                      }`}
                    >
                      {env.label}
                    </button>
                  ))}
                </div>
                {manualEnv !== null && (
                  <button
                    type="button"
                    onClick={() => setManualEnv(null)}
                    className="cursor-pointer text-left font-mono text-white/60 underline hover:text-white"
                  >
                    Re-enable auto scroll-wipe
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-white/80">Pointer 3D Tilt</span>
                <Toggle
                  checked={parallax}
                  onChange={setParallax}
                  label="Pointer 3D Tilt"
                  hideLabel
                  size="sm"
                />
              </div>
            </div>
          )}
        </aside>
      )}
    </main>
  );
}
