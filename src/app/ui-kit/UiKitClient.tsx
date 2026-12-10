"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Info,
  Mail,
  Minus,
  Plus,
  Search,
  Ticket,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Toggle } from "@/components/Toggle";

const BASE_COLORS = [
  { name: "Ground", hex: "#0B0912", role: "Page ground / dark canvas", swatchClass: "bg-[#0B0912]" },
  { name: "Card", hex: "#16121F", role: "Elevated cards, panels, and inputs", swatchClass: "bg-[#16121F]" },
  { name: "Off-White", hex: "#F6F3FC", role: "Main headlines and body text", swatchClass: "bg-[#F6F3FC]" },
  { name: "Violet", hex: "#5B2EE6", role: "Secondary buttons & blocks (#F6F3FC text)", swatchClass: "bg-[#5B2EE6]" },
  { name: "Light Violet", hex: "#9B7DFF", role: "Purple headlines, links, outlines & focus rings", swatchClass: "bg-[#9B7DFF]" },
  { name: "Gold", hex: "#FFE11A", role: "Primary page action & highlights (#0B0912 text)", swatchClass: "bg-[#FFE11A]" },
];

const DROPDOWN_OPTIONS = [
  "All Upcoming Shows",
  "Chicagoland & Suburbs",
  "Summer Festivals",
  "Private & Corporate",
  "2026 Cruise Dates",
];

const FILTER_CHIPS = ["All Shows", "Chicagoland", "Festivals", "All Ages", "21+ Only", "VIP Available"];

const RADIO_TIERS = [
  { id: "ga", title: "General Admission", price: "$25", desc: "Main floor access + full 80s rock setlist" },
  { id: "vip", title: "VIP Backstage Pass", price: "$75", desc: "Front-row viewing, soundcheck & signed cassette" },
  { id: "cruise", title: "7th Heaven Cruise", price: "$499", desc: "3-night oceanfront deck shows + private acoustic set" },
];

const PIN_SLOTS = ["pin-1", "pin-2", "pin-3", "pin-4"] as const;

const FAQ_ITEMS = [
  {
    id: "doors",
    q: "What time do doors open for live shows?",
    a: "Doors typically open one hour before set time. Check each tour listing for venue-specific entry and age policies.",
  },
  {
    id: "merch",
    q: "Can I pick up merch at the venue?",
    a: "Yes — the 7th Heaven merch table is open before, during, and after every live show with exclusive tour shirts and cassettes.",
  },
];

export default function UiKitClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [pin, setPin] = useState(["7", "8", "", ""]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedDropdown, setSelectedDropdown] = useState(DROPDOWN_OPTIONS[0]);
  const [nativeSelect, setNativeSelect] = useState("date-asc");
  const [activeChips, setActiveChips] = useState<string[]>(["All Shows", "Chicagoland"]);
  const [activeTab, setActiveTab] = useState<"tour" | "music" | "merch" | "vip">("tour");
  const [radioTier, setRadioTier] = useState("vip");
  const [radioSimple, setRadioSimple] = useState("email");
  const [checks, setChecks] = useState({ alerts: true, vip: false, sms: true });
  const [toggleMd, setToggleMd] = useState(true);
  const [toggleSm, setToggleSm] = useState(false);
  const [volume, setVolume] = useState(72);
  const [weaveSize, setWeaveSize] = useState(102);
  useEffect(() => {
    try {
      const v = Number(localStorage.getItem("site-canvas-weave-size-v2"));
      if (v >= 5 && v <= 500) setWeaveSize(v);
    } catch {
      // storage can be unavailable
    }
  }, []);
  const changeWeaveSize = (v: number) => {
    setWeaveSize(v);
    document.documentElement.style.setProperty("--site-canvas-weave-size", `${v}%`);
    try {
      localStorage.setItem("site-canvas-weave-size-v2", String(v));
    } catch {
      // storage can be unavailable
    }
  };
  const [qty, setQty] = useState(2);
  const [page, setPage] = useState(2);
  const [openFaq, setOpenFaq] = useState<string | null>("doors");

  const toggleChip = (chip: string) => {
    setActiveChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip],
    );
  };

  return (
    <main className="relative min-h-screen w-full text-[#F6F3FC]">
      <div className="mx-auto flex max-w-6xl flex-col gap-16 px-6 py-28">
        {/* Page Header */}
        <header className="flex flex-col gap-4 pb-6">
          <h1 className="font-heading text-5xl tracking-tight uppercase md:text-7xl">
            <span className="text-[#F6F3FC]">7TH HEAVEN </span>
            <span className="text-[#FFE11A]">UI KIT</span>
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#F6F3FC]/75">
            Every interactive component across the site — inputs, search fields, dropdowns, buttons,
            links, radio buttons, checkboxes, toggles, sliders, and alerts — built on the locked
            6-color system, Godthem display headlines, Switzer body copy, and sharp 0px corners.
          </p>
        </header>

        {/* 1. Color System & Typography */}
        <section
          id="tokens-section"
          aria-labelledby="tokens-section-heading"
          className="flex flex-col gap-8"
        >
          <div className="flex flex-col gap-2">
            <h2
              id="tokens-section-heading"
              className="font-heading text-3xl uppercase text-[#9B7DFF]"
            >
              Color System &amp; Typography
            </h2>
            <p className="text-sm text-[#F6F3FC]/70">
              Six locked colors + Godthem headings + Magnificient display + Switzer body copy.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-6">
            {BASE_COLORS.map((c) => (
              <div key={c.hex} className="flex flex-col gap-3">
                <div className={`h-12 w-full ${c.swatchClass}`} />
                <div className="flex flex-col gap-0.5">
                  <span className="font-heading text-base uppercase text-[#F6F3FC]">{c.name}</span>
                  <span className="font-mono text-xs text-[#FFE11A]">{c.hex}</span>
                  <span className="mt-1 text-xs leading-snug text-[#F6F3FC]/65">{c.role}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="flex flex-col gap-3">
              <span className="font-mono text-xs uppercase text-[#9B7DFF]">Display / Godthem</span>
              <p className="font-heading text-4xl uppercase text-[#F6F3FC]">LIVE THIS FRIDAY</p>
              <p className="font-heading text-2xl uppercase text-[#FFE11A]">
                40 YEARS OF 80S ROCK
              </p>
              <p className="font-heading text-lg uppercase text-[#9B7DFF]">
                SECTION SUBHEADING EXAMPLE
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <span className="font-mono text-xs uppercase text-[#9B7DFF]">
                Accent / Magnificient
              </span>
              <p className="font-magnificient text-5xl leading-none text-[#F6F3FC]">
                7th Heaven
              </p>
              <p className="font-magnificient text-3xl leading-tight text-[#FFE11A]">
                LIVE ON STAGE · ENCORE!
              </p>
              <p className="font-magnificient text-xl leading-snug text-[#9B7DFF]">
                Aa Bb Cc Dd Ee Ff 0123456789
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <span className="font-mono text-xs uppercase text-[#9B7DFF]">Body / Switzer</span>
              <p className="text-base leading-relaxed text-[#F6F3FC]">
                Loud guitars, big choruses and a room full of people singing every word back. Doors
                open at seven and the band is on at eight.
              </p>
              <p className="text-sm leading-relaxed text-[#F6F3FC]/70">
                Secondary paragraph copy in Switzer at 70% off-white for helper notes, captions, and
                venue metadata.
              </p>
              <p className="font-mono text-xs tracking-wider uppercase text-[#FFE11A]">
                SIDE A // 00:42:18 // CHICAGOLAND
              </p>
            </div>
          </div>
        </section>

        {/* 2. Buttons, Links & Tabs */}
        <section
          id="buttons-section"
          aria-labelledby="buttons-section-heading"
          className="flex flex-col gap-8"
        >
          <div className="flex flex-col gap-2">
            <h2
              id="buttons-section-heading"
              className="font-heading text-3xl uppercase text-[#9B7DFF]"
            >
              Buttons, Links &amp; Segmented Tabs
            </h2>
            <p className="text-sm text-[#F6F3FC]/70">
              Sharp 0px corners across every button. Gold (#FFE11A) reserved for the one primary
              action per page.
            </p>
          </div>

          <div className="flex flex-col gap-8">
            {/* Button Variants */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="flex cursor-pointer items-center gap-2 bg-[#FFE11A] px-6 py-3.5 text-sm font-bold tracking-wider uppercase text-[#0B0912] transition-opacity hover:opacity-90"
              >
                <Ticket className="h-4 w-4" />
                <span>Primary Gold CTA</span>
              </button>

              <button
                type="button"
                className="flex cursor-pointer items-center gap-2 bg-[#5B2EE6] px-6 py-3.5 text-sm font-bold tracking-wider uppercase text-[#F6F3FC] transition-opacity hover:opacity-90"
              >
                <span>Secondary Violet</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                className="flex cursor-pointer items-center gap-2 bg-[#16121F] px-6 py-3.5 text-sm font-bold tracking-wider uppercase text-[#F6F3FC] transition-colors hover:bg-[#5B2EE6]/30"
              >
                <Download className="h-4 w-4 text-[#9B7DFF]" />
                <span>Surface / Ghost</span>
              </button>

              <button
                type="button"
                className="flex cursor-pointer items-center gap-2 bg-red-500/20 px-5 py-3.5 text-sm font-bold tracking-wider uppercase text-red-200 transition-colors hover:bg-red-500/30"
              >
                <Trash2 className="h-4 w-4" />
                <span>Destructive</span>
              </button>

              <button
                type="button"
                disabled
                className="flex cursor-not-allowed items-center gap-2 bg-[#F6F3FC]/10 px-6 py-3.5 text-sm font-bold tracking-wider uppercase text-[#F6F3FC]/35"
              >
                <span>Disabled</span>
              </button>

              <button
                type="button"
                title="Icon button"
                className="flex h-11 w-11 cursor-pointer items-center justify-center bg-[#16121F] text-[#F6F3FC] hover:bg-[#FFE11A] hover:text-[#0B0912]"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>

            {/* Links Row */}
            <div className="flex flex-wrap items-center gap-6 pt-2 text-sm">
              <a
                href="#buttons-section"
                className="font-medium text-[#9B7DFF] underline decoration-[#9B7DFF]/50 underline-offset-4 transition-colors hover:text-[#FFE11A] hover:decoration-[#FFE11A]"
              >
                Inline Text Link
              </a>
              <a
                href="#buttons-section"
                className="inline-flex items-center gap-1.5 font-semibold tracking-wider uppercase text-[#F6F3FC] transition-colors hover:text-[#FFE11A]"
              >
                <span>Action Link</span>
                <ArrowRight className="h-4 w-4 text-[#9B7DFF]" />
              </a>
              <a
                href="#buttons-section"
                className="inline-flex items-center gap-1 font-medium text-[#9B7DFF] transition-colors hover:text-[#F6F3FC]"
              >
                <span>External Venue Site</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="#buttons-section"
                className="border-b-2 border-[#FFE11A] pb-0.5 font-heading text-base uppercase text-[#F6F3FC]"
              >
                Active Nav Link
              </a>
            </div>

            {/* Segmented Tabs */}
            <div className="flex flex-col gap-2 pt-2">
              <span className="font-mono text-xs uppercase text-[#F6F3FC]/60">Segmented Tabs</span>
              <div className="inline-flex w-fit bg-[#16121F] p-1">
                {(["tour", "music", "merch", "vip"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`cursor-pointer px-5 py-2 text-xs font-bold tracking-wider uppercase transition-colors ${
                      activeTab === tab
                        ? "bg-[#5B2EE6] text-[#F6F3FC]"
                        : "text-[#F6F3FC]/65 hover:text-[#F6F3FC]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Inputs, Search & Textareas */}
        <section
          id="inputs-section"
          aria-labelledby="inputs-section-heading"
          className="flex flex-col gap-8"
        >
          <div className="flex flex-col gap-2">
            <h2
              id="inputs-section-heading"
              className="font-heading text-3xl uppercase text-[#9B7DFF]"
            >
              Inputs, Search Fields &amp; Textareas
            </h2>
            <p className="text-sm text-[#F6F3FC]/70">
              Surface `#16121F` or `#0B0912` inputs with crisp `#9B7DFF` focus outlines and clear
              validation states.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Search Field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ui-search" className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                Search Field
              </label>
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9B7DFF]" />
                <input
                  id="ui-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search shows, venues, or cities..."
                  className="w-full border-0 bg-[#16121F] py-3 pr-10 !pl-11 text-sm text-[#F6F3FC] placeholder:text-[#F6F3FC]/40 focus:ring-0 focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 flex h-6 w-6 cursor-pointer items-center justify-center text-[#F6F3FC]/60 hover:text-[#FFE11A]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="pointer-events-none absolute right-3 bg-[#0B0912] px-1.5 py-0.5 font-mono text-[10px] text-[#F6F3FC]/50">
                    /
                  </span>
                )}
              </div>
            </div>

            {/* Email Input */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ui-email" className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                Email Input
              </label>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#F6F3FC]/45" />
                <input
                  id="ui-email"
                  type="email"
                  placeholder="fan@7thheavenband.com"
                  className="w-full border-0 bg-[#16121F] py-3 pr-4 !pl-11 text-sm text-[#F6F3FC] placeholder:text-[#F6F3FC]/40 focus:ring-0 focus:outline-none"
                />
              </div>
              <span className="text-xs text-[#F6F3FC]/55">We only send tour dates and VIP drops.</span>
            </div>

            {/* Password Input */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ui-pass" className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                Password Input
              </label>
              <div className="relative flex items-center">
                <input
                  id="ui-pass"
                  type={showPassword ? "text" : "password"}
                  defaultValue="cassette1985"
                  className="w-full border-0 bg-[#16121F] py-3 pr-11 pl-4 text-sm text-[#F6F3FC] focus:ring-0 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 flex h-7 w-7 cursor-pointer items-center justify-center text-[#9B7DFF] hover:text-[#FFE11A]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Error State Input */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ui-err" className="text-xs font-semibold uppercase text-red-300">
                Error State Input
              </label>
              <input
                id="ui-err"
                type="text"
                defaultValue="invalid-email@"
                aria-invalid="true"
                className="w-full border-0 bg-red-500/15 px-4 py-3 text-sm text-[#F6F3FC] focus:ring-0 focus:outline-none"
              />
              <span className="flex items-center gap-1.5 text-xs text-red-300">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Please enter a valid email address.</span>
              </span>
            </div>

            {/* Success State Input */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ui-ok" className="text-xs font-semibold uppercase text-[#FFE11A]">
                Verified / Success Input
              </label>
              <div className="relative flex items-center">
                <input
                  id="ui-ok"
                  type="text"
                  defaultValue="7TH-VIP-2026"
                  readOnly
                  className="w-full border-0 bg-[#FFE11A]/10 py-3 pr-10 pl-4 font-mono text-sm text-[#F6F3FC] focus:ring-0 focus:outline-none"
                />
                <CheckCircle2 className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#FFE11A]" />
              </div>
            </div>

            {/* Disabled Input */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ui-dis" className="text-xs font-semibold uppercase text-[#F6F3FC]/40">
                Disabled Input
              </label>
              <input
                id="ui-dis"
                type="text"
                disabled
                value="Read-only / locked field"
                className="w-full cursor-not-allowed border-0 bg-[#16121F]/45 px-4 py-3 text-sm text-[#F6F3FC]/35"
              />
            </div>

            {/* Textarea */}
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <div className="flex justify-between">
                <label htmlFor="ui-msg" className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                  Textarea (Booking / Contact Message)
                </label>
                <span className="font-mono text-xs text-[#F6F3FC]/50">{message.length} / 300</span>
              </div>
              <textarea
                id="ui-msg"
                rows={3}
                maxLength={300}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your event date, venue, and expected crowd size..."
                className="w-full resize-y border-0 bg-[#16121F] p-4 text-sm text-[#F6F3FC] placeholder:text-[#F6F3FC]/40 focus:ring-0 focus:outline-none"
              />
            </div>

            {/* 4-Digit PIN / Verification Input */}
            <div className="flex flex-col gap-2 md:col-span-2">
              <span className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                4-Digit Verification PIN Input
              </span>
              <div className="flex gap-3">
                {PIN_SLOTS.map((slotId, idx) => (
                  <input
                    key={slotId}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={`PIN digit ${idx + 1}`}
                    value={pin[idx]}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 1);
                      setPin((prev) => prev.map((d, i) => (i === idx ? val : d)));
                    }}
                    className="h-14 w-14 border-0 bg-[#16121F] text-center font-heading text-2xl text-[#FFE11A] focus:bg-[#5B2EE6]/25 focus:ring-0 focus:outline-none"
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Dropdowns, Selects & Filter Chips */}
        <section
          id="dropdowns-section"
          aria-labelledby="dropdowns-section-heading"
          className="flex flex-col gap-8"
        >
          <div className="flex flex-col gap-2">
            <h2
              id="dropdowns-section-heading"
              className="font-heading text-3xl uppercase text-[#9B7DFF]"
            >
              Dropdowns, Selects &amp; Filter Chips
            </h2>
            <p className="text-sm text-[#F6F3FC]/70">
              Custom interactive dropdown menu, styled native select, and toggleable filter bar.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Custom Dropdown */}
            <div className="relative flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                Custom Dropdown Menu
              </span>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-expanded={dropdownOpen}
                className="flex w-full cursor-pointer items-center justify-between bg-[#16121F] px-4 py-3 text-sm text-[#F6F3FC] hover:bg-[#5B2EE6]/25"
              >
                <span>{selectedDropdown}</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#FFE11A] transition-transform ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {dropdownOpen && (
                <div className="absolute top-full right-0 left-0 z-30 mt-1 flex flex-col bg-[#16121F] shadow-2xl">
                  {DROPDOWN_OPTIONS.map((opt) => {
                    const active = opt === selectedDropdown;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSelectedDropdown(opt);
                          setDropdownOpen(false);
                        }}
                        className={`flex cursor-pointer items-center justify-between px-4 py-2.5 text-left text-sm transition-colors ${
                          active
                            ? "bg-[#5B2EE6] font-semibold text-[#F6F3FC]"
                            : "text-[#F6F3FC]/80 hover:bg-[#0B0912]/60 hover:text-[#FFE11A]"
                        }`}
                      >
                        <span>{opt}</span>
                        {active && <Check className="h-4 w-4 text-[#FFE11A]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Native Styled Select */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="ui-native-select"
                className="text-xs font-semibold uppercase text-[#F6F3FC]/80"
              >
                Native Select
              </label>
              <div className="relative flex items-center">
                <select
                  id="ui-native-select"
                  value={nativeSelect}
                  onChange={(e) => setNativeSelect(e.target.value)}
                  className="w-full appearance-none border-0 bg-[#16121F] py-3 pr-10 pl-4 text-sm text-[#F6F3FC] focus:ring-0 focus:outline-none"
                >
                  <option value="date-asc">Sort: Soonest Date First</option>
                  <option value="date-desc">Sort: Latest Date First</option>
                  <option value="city">Sort: City (A → Z)</option>
                  <option value="venue">Sort: Venue Name</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#9B7DFF]" />
              </div>
            </div>

            {/* Multi-Select Filter Chips */}
            <div className="flex flex-col gap-2 md:col-span-2">
              <span className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                Multi-Select Filter Bar
              </span>
              <div className="flex flex-wrap gap-2">
                {FILTER_CHIPS.map((chip) => {
                  const active = activeChips.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => toggleChip(chip)}
                      className={`cursor-pointer px-4 py-2 text-xs font-bold tracking-wider uppercase transition-colors ${
                        active
                          ? "bg-[#FFE11A] text-[#0B0912]"
                          : "bg-[#16121F] text-[#F6F3FC]/75 hover:bg-[#5B2EE6]/30 hover:text-[#F6F3FC]"
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Radio Buttons, Checkboxes & Unified Toggles */}
        <section
          id="selection-section"
          aria-labelledby="selection-section-heading"
          className="flex flex-col gap-8"
        >
          <div className="flex flex-col gap-2">
            <h2
              id="selection-section-heading"
              className="font-heading text-3xl uppercase text-[#9B7DFF]"
            >
              Radio Buttons, Checkboxes &amp; Toggles
            </h2>
            <p className="text-sm text-[#F6F3FC]/70">
              Standard radio options, selectable radio cards, checkboxes, and the unified Toggle
              switch.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Radio Buttons (Standard) */}
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-2 text-xs font-semibold uppercase text-[#F6F3FC]/80">
                Radio Buttons
              </legend>
              {[
                { id: "email", label: "Email Show Alerts" },
                { id: "sms", label: "SMS Text Alerts" },
                { id: "both", label: "Both Email & SMS" },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className="flex cursor-pointer items-center gap-3 text-sm text-[#F6F3FC]/85"
                >
                  <input
                    type="radio"
                    name="alert-channel"
                    checked={radioSimple === opt.id}
                    onChange={() => setRadioSimple(opt.id)}
                    className="h-4 w-4 cursor-pointer accent-[#FFE11A]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </fieldset>

            {/* Checkboxes */}
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-2 text-xs font-semibold uppercase text-[#F6F3FC]/80">
                Checkboxes
              </legend>
              {(
                [
                  { key: "alerts", label: "Notify me about Chicagoland shows" },
                  { key: "vip", label: "Early access to VIP Cruise cabins" },
                  { key: "sms", label: "Include exclusive 80s merch drops" },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center gap-3 text-sm text-[#F6F3FC]/85"
                >
                  <input
                    type="checkbox"
                    checked={checks[item.key]}
                    onChange={(e) =>
                      setChecks((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="h-4 w-4 cursor-pointer accent-[#FFE11A]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </fieldset>

            {/* Unified Toggles */}
            <div className="flex flex-col gap-4">
              <span className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                Unified Toggle Switches
              </span>
              <Toggle
                size="md"
                checked={toggleMd}
                onChange={setToggleMd}
                label="Standard Toggle (md)"
              />
              <Toggle
                size="sm"
                checked={toggleSm}
                onChange={setToggleSm}
                label="Compact Admin Toggle (sm)"
              />
            </div>

            {/* Selectable Radio Cards */}
            <div className="flex flex-col gap-3 pt-2 lg:col-span-3">
              <span className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                Radio Options (Ticket / Package Selector)
              </span>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {RADIO_TIERS.map((tier) => {
                  const selected = radioTier === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setRadioTier(tier.id)}
                      className={`flex cursor-pointer flex-col gap-2 p-5 text-left transition-colors ${
                        selected
                          ? "bg-[#5B2EE6]"
                          : "bg-[#16121F] hover:bg-[#5B2EE6]/30"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-heading text-lg uppercase text-[#F6F3FC]">
                          {tier.title}
                        </span>
                        <span className="font-mono text-sm font-bold text-[#FFE11A]">
                          {tier.price}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#F6F3FC]/80">{tier.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 6. Sliders, Quantity Steppers, Date & File Upload */}
        <section
          id="specialized-section"
          aria-labelledby="specialized-section-heading"
          className="flex flex-col gap-8"
        >
          <div className="flex flex-col gap-2">
            <h2
              id="specialized-section-heading"
              className="font-heading text-3xl uppercase text-[#9B7DFF]"
            >
              Sliders, Steppers, Date &amp; File Upload
            </h2>
            <p className="text-sm text-[#F6F3FC]/70">
              Controls used in audio/visual tuners, merch cart, and booking forms.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {/* Range Slider */}
            <label className="flex flex-col gap-2 text-xs font-semibold uppercase text-[#F6F3FC]/80">
              <div className="flex justify-between">
                <span>Range Slider</span>
                <span className="font-mono text-[#FFE11A]">{volume}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </label>

            {/* Canvas texture size: drives the site background weave live */}
            <label className="flex flex-col gap-2 text-xs font-semibold uppercase text-[#F6F3FC]/80">
              <div className="flex justify-between">
                <span>Canvas texture size (% of screen)</span>
                <span className="font-mono text-[#FFE11A]">{weaveSize}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={500}
                step={1}
                value={weaveSize}
                onChange={(e) => changeWeaveSize(Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
              <span className="text-[11px] font-normal normal-case text-[#F6F3FC]/60">
                How big the canvas weave is. 100% means one copy spans the screen; lower repeats it smaller.
              </span>
            </label>

            {/* Quantity Stepper */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                Quantity Stepper
              </span>
              <div className="inline-flex w-fit items-center bg-[#16121F]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#F6F3FC] hover:bg-[#5B2EE6]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-mono text-sm font-bold text-[#FFE11A]">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#F6F3FC] hover:bg-[#5B2EE6]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Date Picker */}
            <div className="flex flex-col gap-2">
              <label htmlFor="ui-date" className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                Event Date Input
              </label>
              <div className="relative flex items-center">
                <Calendar className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#9B7DFF]" />
                <input
                  id="ui-date"
                  type="date"
                  defaultValue="2026-07-18"
                  className="w-full border-0 bg-[#16121F] py-2.5 pr-4 !pl-11 text-sm text-[#F6F3FC] focus:ring-0 focus:outline-none"
                />
              </div>
            </div>

            {/* File Upload Dropzone */}
            <div className="flex flex-col gap-2 md:col-span-3">
              <span className="text-xs font-semibold uppercase text-[#F6F3FC]/80">
                File Upload Dropzone
              </span>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 bg-[#16121F] p-8 text-center transition-colors hover:bg-[#5B2EE6]/20">
                <Upload className="h-6 w-6 text-[#FFE11A]" />
                <span className="text-sm font-medium text-[#F6F3FC]">
                  Drop stage plot or rider PDF here, or click to browse
                </span>
                <span className="text-xs text-[#F6F3FC]/50">PDF, PNG, JPG up to 10MB</span>
                <input type="file" className="sr-only" />
              </label>
            </div>
          </div>
        </section>

        {/* 7. Alerts, Pagination & Accordion */}
        <section
          id="feedback-section"
          aria-labelledby="feedback-section-heading"
          className="flex flex-col gap-8"
        >
          <div className="flex flex-col gap-2">
            <h2
              id="feedback-section-heading"
              className="font-heading text-3xl uppercase text-[#9B7DFF]"
            >
              Alerts, Pagination &amp; Accordion
            </h2>
            <p className="text-sm text-[#F6F3FC]/70">
              Inline callouts, page navigation, and expandable FAQ rows.
            </p>
          </div>

          <div className="flex flex-col gap-8">
            {/* Alerts */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="flex items-start gap-3 border-l-4 border-[#FFE11A] bg-[#0B0912] p-4">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FFE11A]" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold uppercase text-[#FFE11A]">Confirmed</span>
                  <span className="text-xs text-[#F6F3FC]/75">Your VIP show alert is active.</span>
                </div>
              </div>

              <div className="flex items-start gap-3 border-l-4 border-[#9B7DFF] bg-[#0B0912] p-4">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9B7DFF]" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold uppercase text-[#9B7DFF]">Show Update</span>
                  <span className="text-xs text-[#F6F3FC]/75">Doors open at 7:00 PM sharp.</span>
                </div>
              </div>

              <div className="flex items-start gap-3 border-l-4 border-red-500 bg-[#0B0912] p-4">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold uppercase text-red-300">Sold Out</span>
                  <span className="text-xs text-[#F6F3FC]/75">Only waitlist spots remain.</span>
                </div>
              </div>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#F6F3FC]/65">
                <a href="#tokens-section" className="hover:text-[#FFE11A]">
                  Home
                </a>
                <span>/</span>
                <a href="#buttons-section" className="hover:text-[#FFE11A]">
                  Tour
                </a>
                <span>/</span>
                <span className="text-[#F6F3FC]">Chicagoland</span>
              </nav>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center bg-[#16121F] text-[#F6F3FC] hover:bg-[#5B2EE6]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    className={`h-9 w-9 cursor-pointer font-mono text-xs font-bold ${
                      page === num
                        ? "bg-[#FFE11A] text-[#0B0912]"
                        : "bg-[#16121F] text-[#F6F3FC]/80 hover:bg-[#5B2EE6]/30"
                    }`}
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(4, p + 1))}
                  aria-label="Next page"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center bg-[#16121F] text-[#F6F3FC] hover:bg-[#5B2EE6]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Accordion */}
            <div className="flex flex-col gap-2">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaq === item.id;
                return (
                  <div key={item.id} className="flex flex-col bg-[#16121F]">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[#F6F3FC] hover:text-[#FFE11A]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#9B7DFF] transition-transform ${
                          isOpen ? "rotate-180 text-[#FFE11A]" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="px-5 pb-4 text-sm leading-relaxed text-[#F6F3FC]/70">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
