"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  ArrowRight,
  Sparkles,
  Calendar,
  Music,
  Mail,
  Phone,
} from "lucide-react";
import Logo from "@/components/Logo";
import PageSection from "@/components/PageSection";
import SectionHeader from "@/components/SectionHeader";
import Stack from "@/components/Stack";
import { Button } from "@/components/Button";
import { SeventhButton } from "@/components/SeventhButton";
import { Toggle } from "@/components/Toggle";
import InputField from "@/components/InputField";
import GlassCard from "@/components/ui/GlassCard";
import FormField from "@/components/ui/FormField";
import StatusBadge from "@/components/ui/StatusBadge";
import { NavLinkButton } from "@/components/ui/NavLinkButton";
import { SiteLink } from "@/components/ui/SiteLink";
import { ElvaButton } from "@/components/ui/ElvaButton";
import BeamButton from "@/components/ui/BeamButton";

const SURFACE_SWATCHES = [
  {
    name: "JJettas Purple Deep",
    hex: "#2C1352",
    token: "--color-jj-purple-deep",
    role: "jjettas.com [data-theme=tone-purple] primary background",
  },
  {
    name: "JJettas Purple Rich",
    hex: "#4F2BAB",
    token: "--color-jj-purple-rich",
    role: "jjettas.com rich royal violet surface & spotlight",
  },
  {
    name: "JJettas Lavender",
    hex: "#9E6DE9",
    token: "--color-jj-lavender",
    role: "jjettas.com luminous lavender rim & glow",
  },
  {
    name: "JJettas Purple Fog",
    hex: "#563B80",
    token: "--color-jj-purple-fog",
    role: "jjettas.com atmospheric mid-tone violet",
  },
  {
    name: "JJettas Gold",
    hex: "#D4A24A",
    token: "--color-jj-gold",
    role: "jjettas.com signature metallic gold (--theme-accent)",
  },
  {
    name: "JJettas Gold Bright",
    hex: "#F2C766",
    token: "--color-jj-gold-bright",
    role: "jjettas.com bright gold active & highlight tone",
  },
  {
    name: "JJettas CTA Yellow",
    hex: "#EEAC1A",
    token: "--color-jj-cta-yellow",
    role: "jjettas.com high-impact CTA yellow-gold",
  },
  {
    name: "JJettas Bone",
    hex: "#F4EFE6",
    token: "--color-jj-bone",
    role: "jjettas.com warm editorial ivory (--theme-fg / foundation bg)",
  },
  {
    name: "JJettas Sand",
    hex: "#D3C8BA",
    token: "--color-jj-sand",
    role: "jjettas.com [data-theme=home] warm sand canvas",
  },
  {
    name: "JJettas Taupe Deep",
    hex: "#746C62",
    token: "--color-jj-taupe-deep",
    role: "jjettas.com grounded warm taupe neutral",
  },
  {
    name: "JJettas Purple Ink",
    hex: "#1A0E30",
    token: "--color-jj-purple-ink",
    role: "jjettas.com deep violet ink",
  },
  {
    name: "JJettas Ink Deep",
    hex: "#171220",
    token: "--color-jj-ink-deep",
    role: "jjettas.com dark editorial ink (--theme-fg on light)",
  },
] as const;

const PURPLE_SCALE = [
  { step: "50", hex: "#fbf6fc" },
  { step: "100", hex: "#f3e3f6" },
  { step: "200", hex: "#e7c7ed" },
  { step: "300", hex: "#d598e0" },
  { step: "400", hex: "#c06ad1" },
  { step: "500", hex: "#ab3fc1" },
  { step: "600", hex: "#951cb1" },
  { step: "700", hex: "#7a1591" },
  { step: "800", hex: "#5d106f" },
  { step: "900", hex: "#3f0a4c" },
  { step: "950", hex: "#210e2a" },
] as const;

const TYPE_SPECIMENS = [
  {
    level: "Display",
    role: "Hero Marquee",
    token: "--font-size-display",
    range: "44px → 88px",
    className: "font-heading text-display uppercase text-white",
    sample: "7TH HEAVEN LIVE ARENA",
  },
  {
    level: "H1",
    role: "Page Title (One per page)",
    token: "--font-size-h1",
    range: "36px → 64px",
    className: "font-heading text-h1 uppercase text-white",
    sample: "CONCERT BOOKING & TOUR DATES",
  },
  {
    level: "H2",
    role: "Section Header (<SectionHeader>)",
    token: "--font-size-h2",
    range: "28px → 48px",
    className: "font-heading text-h2 uppercase text-white",
    sample: "UPCOMING MIDWEST FESTIVALS",
  },
  {
    level: "H3",
    role: "Card Group / Subsection Title",
    token: "--font-size-h3",
    range: "21.6px → 36px",
    className: "font-heading text-h3 uppercase text-white",
    sample: "VIP EXPERIENCE & CRUISE CABINS",
  },
  {
    level: "H4",
    role: "Card / Modal Header",
    token: "--font-size-h4",
    range: "18.4px → 28px",
    className: "font-heading text-h4 uppercase text-white",
    sample: "30 SONGS IN 30 MINUTES MEDLEY",
  },
  {
    level: "Body",
    role: "Standard Paragraph Copy",
    token: "--font-size-body",
    range: "16px → 20px",
    className: "font-sans text-body text-secondary",
    sample:
      "Chicago's premier rock band with #1 Billboard chart hits and 40 years of high-energy live concerts.",
  },
  {
    level: "Button / Action",
    role: "Single Unified Button & Action Link Text Size",
    token: "--font-size-button",
    range: "14px (0.875rem fixed)",
    className: "font-sans text-small font-bold uppercase text-action",
    sample: "BOOK 7TH HEAVEN • VIEW TOUR DATES • SIGN IN",
  },
  {
    level: "Caption",
    role: "Metadata & Timestamps",
    token: "--font-size-caption",
    range: "12px (0.75rem fixed)",
    className: "font-sans text-caption uppercase text-muted",
    sample: "SATURDAY • OCTOBER 31 • HARD ROCK CASINO",
  },
] as const;

export default function SiteIdentityClient() {
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const [buttonsDisabled, setButtonsDisabled] = useState(false);
  const [showButtonIcons, setShowButtonIcons] = useState(true);
  const [demoToggleMd, setDemoToggleMd] = useState(true);
  const [demoToggleSm, setDemoToggleSm] = useState(false);
  const [demoInput, setDemoInput] = useState("");

  const copyText = (value: string, label: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(value);
    setCopiedLabel(label);
    window.setTimeout(() => setCopiedLabel(null), 2000);
  };

  return (
    <main
      id="site-identity-page"
      className="min-h-screen text-white selection:bg-action selection:text-black"
    >
      {/* ── Hero Header (No content-boxing, no pill badges above h1) ── */}
      <header className="relative overflow-hidden border-b border-white/10 pt-28 pb-16">
        <div className="site-container relative z-10 flex flex-col items-start gap-6">
          <h1 className="font-heading text-display uppercase text-white">
            7th Heaven Site Identity
          </h1>
          <p className="max-w-3xl font-sans text-body text-secondary">
            The canonical brand identity and component architecture for 7th
            Heaven. Every interactive button and action link across the site is
            built from shared primitives in{" "}
            <code className="font-mono text-small text-action">
              @/components/ui
            </code>{" "}
            and locked to one unified button text size (
            <code className="font-mono text-small text-action">
              --font-size-button: 0.875rem
            </code>
            ).
          </p>

          <nav
            aria-label="Site identity sections"
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <NavLinkButton href="#brand" variant="secondary" color="white" size="sm">
              Brand & Logo
            </NavLinkButton>
            <NavLinkButton href="#buttons" variant="secondary" color="amber" size="sm">
              Unified Buttons
            </NavLinkButton>
            <NavLinkButton href="#links" variant="secondary" color="purple" size="sm">
              Unified Links
            </NavLinkButton>
            <NavLinkButton href="#typography" variant="secondary" color="white" size="sm">
              Typography
            </NavLinkButton>
            <NavLinkButton href="#colors" variant="secondary" color="white" size="sm">
              Color Palette
            </NavLinkButton>
            <NavLinkButton href="#primitives" variant="secondary" color="white" size="sm">
              Controls & Layout
            </NavLinkButton>
          </nav>
        </div>
      </header>

      {copiedLabel && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-full bg-action px-4 py-2.5 font-sans text-small font-bold text-black shadow-2xl"
        >
          <Check className="size-4" />
          <span>Copied {copiedLabel}</span>
        </div>
      )}

      {/* ── Section 1: Brand Mark & Core Identity Rules ── */}
      <PageSection id="brand" aria-labelledby="brand-heading" size="md">
        <SectionHeader
          id="brand-heading"
          title="Brand Mark & Visual Identity Pillars"
          subtitle="Four decades of Midwest arena rock distilled into a dark-stage Violet Nocturne canvas with high-contrast warm gold interactive triggers."
        />

        <Stack gap="lg">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <GlassCard variant="default" padding="lg">
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="flex items-center justify-center py-6">
                  <Logo className="text-white" />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-heading text-h4 uppercase text-white">
                    Official 7th Vector Mark
                  </h3>
                  <p className="font-sans text-small text-secondary">
                    Rendered via the shared{" "}
                    <code className="font-mono text-action">&lt;Logo /&gt;</code>{" "}
                    component. Inherits current text color and scales cleanly
                    across the fixed header and stage overlays.
                  </p>
                </div>
              </div>
            </GlassCard>

            <GlassCard variant="default" padding="lg">
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="flex flex-col gap-2">
                  <h3 className="font-heading text-h4 uppercase text-white">
                    Single Button Text Size Rule
                  </h3>
                  <p className="font-sans text-small text-secondary">
                    All buttons across the site — whether primary gold CTAs,
                    neon purple SeventhButtons, nav buttons, or beam buttons —
                    render their label at exactly{" "}
                    <strong className="text-white">
                      0.875rem (14px / --font-size-button)
                    </strong>
                    . Size variants only adjust container padding and height,
                    never font size.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" size="md">
                    14px Primary
                  </Button>
                  <SeventhButton icon={false}>14px Seventh</SeventhButton>
                </div>
              </div>
            </GlassCard>

            <GlassCard variant="default" padding="lg">
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="flex flex-col gap-2">
                  <h3 className="font-heading text-h4 uppercase text-white">
                    Component-First Interactive Rule
                  </h3>
                  <p className="font-sans text-small text-secondary">
                    Never write raw ad-hoc button or link classes. Use{" "}
                    <code className="font-mono text-action">&lt;Button&gt;</code>,{" "}
                    <code className="font-mono text-action">
                      &lt;SeventhButton&gt;
                    </code>
                    ,{" "}
                    <code className="font-mono text-action">
                      &lt;NavLinkButton&gt;
                    </code>
                    , and{" "}
                    <code className="font-mono text-action">
                      &lt;SiteLink&gt;
                    </code>{" "}
                    from{" "}
                    <code className="font-mono text-action">
                      @/components/ui
                    </code>
                    .
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <SiteLink href="/book" variant="action" showArrow>
                    Action Link
                  </SiteLink>
                  <SiteLink href="/media" variant="nav" showArrow>
                    Nav Link
                  </SiteLink>
                </div>
              </div>
            </GlassCard>
          </div>
        </Stack>
      </PageSection>

      {/* ── Section 2: Canonical Button System (One Text Size) ── */}
      <PageSection id="buttons" aria-labelledby="buttons-heading" size="md">
        <SectionHeader
          id="buttons-heading"
          title="Canonical Button Components"
          subtitle="Every button primitive shares the exact same 0.875rem (14px) label size (--font-size-button). Toggle icons or disabled states below to test consistency across all variants."
        />

        <Stack gap="lg">
          <GlassCard variant="default" padding="md">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="font-sans text-small font-semibold text-white">
                Live Button State Inspector
              </span>
              <div className="flex flex-wrap items-center gap-6">
                <Toggle
                  size="sm"
                  label="Show Leading Icon"
                  checked={showButtonIcons}
                  onChange={setShowButtonIcons}
                />
                <Toggle
                  size="sm"
                  label="Disabled State"
                  checked={buttonsDisabled}
                  onChange={setButtonsDisabled}
                />
              </div>
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* 1. <Button> (Primary, Secondary, Tertiary) */}
            <GlassCard variant="default" padding="lg">
              <Stack gap="md">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-h4 uppercase text-white">
                    1. &lt;Button /&gt; (Primary / Secondary / Tertiary)
                  </h3>
                  <Button
                    variant="tertiary"
                    onClick={() =>
                      copyText(
                        `<Button variant="primary" size="md">Book Now</Button>`,
                        "<Button /> JSX"
                      )
                    }
                    icon={<Copy className="size-3.5" />}
                  >
                    Copy JSX
                  </Button>
                </div>
                <p className="font-sans text-small text-secondary">
                  Standard site CTA component. Supports{" "}
                  <code className="font-mono text-action">
                    variant=&quot;primary | secondary | tertiary&quot;
                  </code>{" "}
                  and{" "}
                  <code className="font-mono text-action">
                    size=&quot;sm | md | lg&quot;
                  </code>
                  . All sizes keep{" "}
                  <code className="font-mono text-action">text-small (14px)</code>.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={buttonsDisabled}
                    icon={
                      showButtonIcons ? (
                        <Sparkles className="size-4" />
                      ) : undefined
                    }
                  >
                    Primary Small
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    disabled={buttonsDisabled}
                    icon={
                      showButtonIcons ? (
                        <Calendar className="size-4" />
                      ) : undefined
                    }
                  >
                    Primary Medium
                  </Button>
                  <Button
                    variant="primary"
                    size="lg"
                    disabled={buttonsDisabled}
                    icon={
                      showButtonIcons ? (
                        <ArrowRight className="size-4" />
                      ) : undefined
                    }
                    iconPosition="right"
                  >
                    Primary Large
                  </Button>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Button
                    variant="secondary"
                    size="md"
                    disabled={buttonsDisabled}
                    icon={
                      showButtonIcons ? <Music className="size-4" /> : undefined
                    }
                  >
                    Secondary Seventh
                  </Button>
                  <Button
                    variant="tertiary"
                    size="md"
                    disabled={buttonsDisabled}
                    icon={
                      showButtonIcons ? (
                        <ArrowRight className="size-4" />
                      ) : undefined
                    }
                    iconPosition="right"
                  >
                    Tertiary Action
                  </Button>
                </div>
              </Stack>
            </GlassCard>

            {/* 2. <SeventhButton> */}
            <GlassCard variant="default" padding="lg">
              <Stack gap="md">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-h4 uppercase text-white">
                    2. &lt;SeventhButton /&gt; (Signature Purple Pill)
                  </h3>
                  <Button
                    variant="tertiary"
                    onClick={() =>
                      copyText(
                        `<SeventhButton href="/book">Book Online</SeventhButton>`,
                        "<SeventhButton /> JSX"
                      )
                    }
                    icon={<Copy className="size-3.5" />}
                  >
                    Copy JSX
                  </Button>
                </div>
                <p className="font-sans text-small text-secondary">
                  Signature 7th Heaven gradient pill used in the global header (
                  <code className="font-mono text-action">SIGN IN</code>), tour
                  cards, and cruise booking flows. Locked to{" "}
                  <code className="font-mono text-action">
                    --font-size-button (14px)
                  </code>
                  .
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <SeventhButton
                    disabled={buttonsDisabled}
                    icon={
                      showButtonIcons ? <Music className="size-4" /> : false
                    }
                  >
                    SIGN IN
                  </SeventhButton>
                  <SeventhButton
                    isActive
                    disabled={buttonsDisabled}
                    icon={
                      showButtonIcons ? (
                        <Calendar className="size-4" />
                      ) : false
                    }
                  >
                    Book Online →
                  </SeventhButton>
                  <SeventhButton
                    href="/media"
                    disabled={buttonsDisabled}
                    icon={false}
                  >
                    Explore Archive
                  </SeventhButton>
                </div>
              </Stack>
            </GlassCard>

            {/* 3. <NavLinkButton> */}
            <GlassCard variant="default" padding="lg">
              <Stack gap="md">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-h4 uppercase text-white">
                    3. &lt;NavLinkButton /&gt; (Navigation & Filter Pills)
                  </h3>
                  <Button
                    variant="tertiary"
                    onClick={() =>
                      copyText(
                        `<NavLinkButton href="/media" variant="secondary" color="purple">Media Vault</NavLinkButton>`,
                        "<NavLinkButton /> JSX"
                      )
                    }
                    icon={<Copy className="size-3.5" />}
                  >
                    Copy JSX
                  </Button>
                </div>
                <p className="font-sans text-small text-secondary">
                  Used for section jump bars, category filters, and secondary
                  navigation actions. All sizes render at{" "}
                  <code className="font-mono text-action">text-small (14px)</code>.
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <NavLinkButton
                    href="/site-identity#buttons"
                    variant="primary"
                    size="sm"
                  >
                    Primary Nav
                  </NavLinkButton>
                  <NavLinkButton
                    href="/site-identity#buttons"
                    variant="secondary"
                    color="amber"
                    size="sm"
                  >
                    Secondary Amber
                  </NavLinkButton>
                  <NavLinkButton
                    href="/site-identity#buttons"
                    variant="subtle"
                    color="purple"
                    size="sm"
                  >
                    Subtle Purple
                  </NavLinkButton>
                  <NavLinkButton
                    href="/site-identity#buttons"
                    variant="ghost"
                    color="white"
                    size="sm"
                  >
                    Ghost White
                  </NavLinkButton>
                </div>
              </Stack>
            </GlassCard>

            {/* 4. <BeamButton> & <ElvaButton> */}
            <GlassCard variant="default" padding="lg">
              <Stack gap="md">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-h4 uppercase text-white">
                    4. &lt;BeamButton /&gt; &amp; &lt;ElvaButton /&gt;
                  </h3>
                  <Button
                    variant="tertiary"
                    onClick={() =>
                      copyText(
                        `<BeamButton size="md">See Tour Dates</BeamButton>`,
                        "<BeamButton /> JSX"
                      )
                    }
                    icon={<Copy className="size-3.5" />}
                  >
                    Copy JSX
                  </Button>
                </div>
                <p className="font-sans text-small text-secondary">
                  Specialty hero and showcase buttons with animated conic border
                  beams and frosted glass laser strokes — also unified to{" "}
                  <code className="font-mono text-action">
                    --font-size-button (14px)
                  </code>
                  .
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <BeamButton size="sm" disabled={buttonsDisabled}>
                    Beam Small
                  </BeamButton>
                  <BeamButton size="md" disabled={buttonsDisabled}>
                    Beam Medium
                  </BeamButton>
                  <ElvaButton disabled={buttonsDisabled}>
                    Elva Glass Pill
                  </ElvaButton>
                </div>
              </Stack>
            </GlassCard>
          </div>
        </Stack>
      </PageSection>

      {/* ── Section 3: Canonical Link System (<SiteLink>) ── */}
      <PageSection id="links" aria-labelledby="links-heading" size="md">
        <SectionHeader
          id="links-heading"
          title="Canonical Link Component (<SiteLink />)"
          subtitle="All standalone action links, inline text links, navigation links, and contact links use <SiteLink /> for consistent typography, focus rings, and automatic internal/external routing."
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <GlassCard variant="default" padding="lg">
            <Stack gap="md">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-h4 uppercase text-white">
                  Action &amp; Inline Links
                </h3>
                <Button
                  variant="tertiary"
                  onClick={() =>
                    copyText(
                      `<SiteLink href="/book" variant="action" showArrow>Book 7th Heaven</SiteLink>`,
                      "<SiteLink /> JSX"
                    )
                  }
                  icon={<Copy className="size-3.5" />}
                >
                  Copy JSX
                </Button>
              </div>
              <p className="font-sans text-small text-secondary">
                Use{" "}
                <code className="font-mono text-action">
                  variant=&quot;action&quot;
                </code>{" "}
                for standalone warm-gold CTA links (14px) and{" "}
                <code className="font-mono text-action">
                  variant=&quot;inline&quot;
                </code>{" "}
                for links embedded inside body paragraphs.
              </p>
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <SiteLink href="/book" variant="action" showArrow>
                  Book 7th Heaven
                </SiteLink>
                <SiteLink
                  href="https://www.youtube.com"
                  variant="action"
                  showArrow
                >
                  Official YouTube
                </SiteLink>
                <SiteLink href="/faq" variant="inline">
                  Read Frequently Asked Questions
                </SiteLink>
              </div>
            </Stack>
          </GlassCard>

          <GlassCard variant="default" padding="lg">
            <Stack gap="md">
              <h3 className="font-heading text-h4 uppercase text-white">
                Navigation, Subtle &amp; Contact Links
              </h3>
              <p className="font-sans text-small text-secondary">
                Use{" "}
                <code className="font-mono text-action">
                  variant=&quot;nav&quot;
                </code>{" "}
                or{" "}
                <code className="font-mono text-action">
                  variant=&quot;subtle&quot;
                </code>{" "}
                for utility/footer links, and{" "}
                <code className="font-mono text-action">mailto:</code> /{" "}
                <code className="font-mono text-action">tel:</code> hrefs for
                booking contact triggers.
              </p>
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <SiteLink href="/media" variant="nav" showArrow>
                  Media Archive
                </SiteLink>
                <SiteLink href="/privacy" variant="subtle">
                  Privacy Policy
                </SiteLink>
                <SiteLink
                  href="mailto:info@NTDManagement.com"
                  variant="action"
                  icon={<Mail className="size-4" />}
                >
                  info@NTDManagement.com
                </SiteLink>
                <SiteLink
                  href="tel:+18475515363"
                  variant="nav"
                  icon={<Phone className="size-4" />}
                >
                  (847) 551-5363
                </SiteLink>
              </div>
            </Stack>
          </GlassCard>
        </div>
      </PageSection>

      {/* ── Section 4: Typography & Fluid Type Scale ── */}
      <PageSection
        id="typography"
        aria-labelledby="typography-heading"
        size="md"
      >
        <SectionHeader
          id="typography-heading"
          title="Typography & Heading Hierarchy"
          subtitle="Anton display headlines paired with Inter UI copy. One h1 per page, no skipped heading levels, zero letter-spacing overrides, and no decorative pill badges above headlines."
        />

        <div className="flex flex-col gap-3 rounded-[var(--radius-box)] border border-white/10 bg-black/40 p-6">
          {TYPE_SPECIMENS.map((spec) => (
            <div
              key={spec.level}
              onClick={() => copyText(`var(${spec.token})`, spec.level)}
              className="group flex cursor-pointer flex-col justify-between gap-4 rounded-[var(--radius-box)] border border-white/5 bg-black/30 p-4 transition-colors hover:border-purple-500/40 md:flex-row md:items-center"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-sans text-caption font-bold uppercase text-action">
                    {spec.level}
                  </span>
                  <span className="font-sans text-caption text-muted">
                    {spec.role}
                  </span>
                  <span className="font-mono text-caption text-purple-300">
                    ({spec.range})
                  </span>
                </div>
                <p className={`${spec.className} truncate`}>{spec.sample}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2 font-mono text-caption text-muted group-hover:text-white">
                <span>{spec.token}</span>
                <Copy className="size-3.5" />
              </div>
            </div>
          ))}
        </div>
      </PageSection>

      {/* ── Section 5: Color Palette & Contrast Hierarchy ── */}
      <PageSection id="colors" aria-labelledby="colors-heading" size="md">
        <SectionHeader
          id="colors-heading"
          title="Violet Nocturne & Solitary Action Gold"
          subtitle="Warm gold (#F5B942) is the solitary warm accent across the entire site, achieving an 11.6:1 AAA contrast ratio on the dark Violet Nocturne stage."
        />

        <Stack gap="lg">
          <GlassCard variant="interactive" padding="lg">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="flex max-w-2xl flex-col gap-2">
                <h3 className="font-heading text-h3 uppercase text-action">
                  #F5B942 • Solitary Action Gold (--color-action)
                </h3>
                <p className="font-sans text-small text-secondary">
                  Reserved exclusively for primary CTA buttons, active states,
                  and clickable action links. Click below to copy the token.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  onClick={() => copyText("var(--color-action)", "--color-action")}
                  icon={<Copy className="size-4" />}
                >
                  Copy var(--color-action)
                </Button>
              </div>
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SURFACE_SWATCHES.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => copyText(s.hex, s.name)}
                className="group flex h-36 cursor-pointer flex-col justify-between rounded-[var(--radius-box)] border border-white/10 bg-black/40 p-4 text-left transition-colors hover:border-purple-400/50"
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    style={{ "--swatch-color": s.hex } as React.CSSProperties}
                    className="size-7 rounded-full border border-white/20 bg-[var(--swatch-color)]"
                  />
                  <Copy className="size-3.5 text-muted group-hover:text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="font-sans text-small font-bold text-white">
                    {s.name}
                  </span>
                  <span className="font-mono text-caption text-action">
                    {s.hex} • {s.token}
                  </span>
                  <span className="font-sans text-caption text-muted">
                    {s.role}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11">
            {PURPLE_SCALE.map((p) => (
              <button
                key={p.step}
                type="button"
                onClick={() => copyText(p.hex, `Purple ${p.step}`)}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-[var(--radius-box)] border border-white/10 bg-black/40 p-3 transition-colors hover:border-purple-400"
              >
                <span
                  style={{ "--swatch-color": p.hex } as React.CSSProperties}
                  className="h-8 w-full rounded border border-white/10 bg-[var(--swatch-color)]"
                />
                <span className="font-sans text-caption font-bold text-white">
                  {p.step}
                </span>
                <span className="font-mono text-caption text-muted">
                  {p.hex}
                </span>
              </button>
            ))}
          </div>
        </Stack>
      </PageSection>

      {/* ── Section 6: Controls, Surfaces & Standard Section Recipe ── */}
      <PageSection
        id="primitives"
        aria-labelledby="primitives-heading"
        size="md"
      >
        <SectionHeader
          id="primitives-heading"
          title="Form Controls, Surfaces & Section Recipe"
          subtitle="All on/off switches use <Toggle>, inputs use <InputField>, cards use <GlassCard>, and sections follow the <PageSection> + <SectionHeader> + <Stack> recipe."
        />

        <Stack gap="lg">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GlassCard variant="default" padding="lg">
              <Stack gap="md">
                <h3 className="font-heading text-h4 uppercase text-white">
                  Unified Squishy Toggle (&lt;Toggle /&gt;) &amp; Status Badges
                </h3>
                <div className="flex flex-wrap items-center gap-6">
                  <Toggle
                    size="md"
                    label={`Standard Toggle (md): ${demoToggleMd ? "On" : "Off"}`}
                    checked={demoToggleMd}
                    onChange={setDemoToggleMd}
                  />
                  <Toggle
                    size="sm"
                    label={`Compact Toggle (sm): ${demoToggleSm ? "On" : "Off"}`}
                    checked={demoToggleSm}
                    onChange={setDemoToggleSm}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <StatusBadge status="success" dot>
                    Confirmed Show
                  </StatusBadge>
                  <StatusBadge status="warning" dot>
                    Hold Pending
                  </StatusBadge>
                  <StatusBadge status="info" dot>
                    Cruise Event
                  </StatusBadge>
                  <StatusBadge status="error" dot>
                    Sold Out
                  </StatusBadge>
                </div>
              </Stack>
            </GlassCard>

            <GlassCard variant="default" padding="lg">
              <Stack gap="md">
                <h3 className="font-heading text-h4 uppercase text-white">
                  Standard Form Inputs (&lt;InputField /&gt; &amp; &lt;FormField /&gt;)
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InputField
                    label="Event Planner Name"
                    placeholder="e.g. Richard Hofherr"
                    value={demoInput}
                    onChange={(e) => setDemoInput(e.target.value)}
                  />
                  <FormField
                    label="Booking Contact Email"
                    helperText="Direct confirmation sent within 24 hours."
                  >
                    <input
                      type="email"
                      placeholder="info@NTDManagement.com"
                      className="form-input w-full"
                    />
                  </FormField>
                </div>
              </Stack>
            </GlassCard>
          </div>
        </Stack>
      </PageSection>
    </main>
  );
}
