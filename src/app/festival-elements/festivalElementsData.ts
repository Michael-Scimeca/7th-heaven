export type ElementCategory = "all" | "stickers" | "cutouts" | "badges" | "stage";

export interface NanoBananaElement {
  id: string;
  name: string;
  category: Exclude<ElementCategory, "all">;
  src: string;
  alt: string;
  usage: string;
  animation: "spin" | "float" | "pulse" | "tilt" | "none";
  tiltDeg: number;
  cssToken: string;
}

export const NANO_BANANA_ELEMENTS: NanoBananaElement[] = [
  {
    id: "vinyl-spin-badge",
    name: "Vinyl Spin Stamp",
    category: "stickers",
    src: "/images/festival-elements/vinyl-spin-badge.jpg",
    alt: "80s rock festival spinning vinyl record die-cut sticker in electric violet, gold, and off-white",
    usage: "Album drops, DJ set callouts, rotating corner seal on tour posters",
    animation: "spin",
    tiltDeg: 0,
    cssToken: "--el-vinyl-stamp",
  },
  {
    id: "cassette-mixtape-sticker",
    name: "Mixtape Deck Sticker",
    category: "stickers",
    src: "/images/festival-elements/cassette-mixtape-sticker.jpg",
    alt: "Tilted 80s electric-violet cassette tape die-cut sticker with gold reels",
    usage: "Setlist sections, Side A / Side B dividers, preloader & audio player accents",
    animation: "float",
    tiltDeg: -5,
    cssToken: "--el-cassette-sticker",
  },
  {
    id: "stage-mic-cutout",
    name: "Stage Mic Halftone Cutout",
    category: "cutouts",
    src: "/images/festival-elements/stage-mic-cutout.jpg",
    alt: "Halftone newsprint concert vocal microphone zine cutout with gold rim and violet lightning sparks",
    usage: "Live show hero collages, vocal / karaoke / encore callouts",
    animation: "tilt",
    tiltDeg: -3,
    cssToken: "--el-mic-cutout",
  },
  {
    id: "disco-mirrorball-badge",
    name: "Festival Mirrorball",
    category: "stage",
    src: "/images/festival-elements/disco-mirrorball-badge.jpg",
    alt: "Faceted violet and off-white festival mirror ball sticker with gold starburst sparkles",
    usage: "Afterparty announcements, dancefloor & cruise deck nights",
    animation: "float",
    tiltDeg: 0,
    cssToken: "--el-mirrorball",
  },
  {
    id: "guitar-pick-crest",
    name: "Rock Pick Crest",
    category: "badges",
    src: "/images/festival-elements/guitar-pick-crest.jpg",
    alt: "Oversized electric violet guitar pick badge with gold star and lightning bolt",
    usage: "Headliner markers, guitar solo highlights, merch & VIP badges",
    animation: "pulse",
    tiltDeg: 4,
    cssToken: "--el-guitar-pick",
  },
  {
    id: "amp-speaker-stack",
    name: "PA Speaker Stack",
    category: "stage",
    src: "/images/festival-elements/amp-speaker-stack.jpg",
    alt: "Retro concert PA speaker cabinet stack sticker with violet cones and gold lightning bolts",
    usage: "Soundcheck / doors-open modules, main stage lineup headers",
    animation: "pulse",
    tiltDeg: -2,
    cssToken: "--el-speaker-stack",
  },
  {
    id: "lightning-shades-sticker",
    name: "Volt Shades",
    category: "stickers",
    src: "/images/festival-elements/lightning-shades-sticker.jpg",
    alt: "80s rockstar sunglasses sticker with bright gold lightning bolt lenses",
    usage: "Summer festival promos, outdoor block party & fan club promos",
    animation: "tilt",
    tiltDeg: 6,
    cssToken: "--el-volt-shades",
  },
  {
    id: "vip-all-access-pass",
    name: "All-Access Laminate",
    category: "badges",
    src: "/images/festival-elements/vip-all-access-pass.jpg",
    alt: "Backstage VIP laminate pass sticker with electric violet lanyard and gold diagonal stripe",
    usage: "VIP ticket tiers, meet-and-greet access, backstage photo galleries",
    animation: "float",
    tiltDeg: -6,
    cssToken: "--el-vip-pass",
  },
];

export const FESTIVAL_PALETTE = [
  {
    name: "Ground",
    hex: "#0B0912",
    token: "--color-ground",
    swatchClass: "bg-[#0B0912]",
    festivalRole: "Dark analog film-grain stage canvas & die-cut cutout backdrop",
  },
  {
    name: "Surface",
    hex: "#16121F",
    token: "--color-card",
    swatchClass: "bg-[#16121F]",
    festivalRole: "Recessed console strips, EQ sockets & backstage pass bodies",
  },
  {
    name: "Off-White",
    hex: "#F6F3FC",
    token: "--color-white-ink",
    swatchClass: "bg-[#F6F3FC]",
    festivalRole: "Die-cut sticker borders, halftone highlights & primary poster type",
  },
  {
    name: "Electric Violet",
    hex: "#5B2EE6",
    token: "--color-violet-brand",
    swatchClass: "bg-[#5B2EE6]",
    festivalRole: "Primary festival stamp fills, ticket stubs & tape shells (#F6F3FC text)",
  },
  {
    name: "Light Violet",
    hex: "#9B7DFF",
    token: "--color-light-violet",
    swatchClass: "bg-[#9B7DFF]",
    festivalRole: "Secondary headlines, speaker cone rings, outlines & focus states",
  },
  {
    name: "Headliner Gold",
    hex: "#FFE11A",
    token: "--color-gold",
    swatchClass: "bg-[#FFE11A]",
    festivalRole: "Main CTA, lightning bolts, starbursts & headliner tape strips (#0B0912 text)",
  },
] as const;

export const FESTIVAL_TYPOGRAPHY = [
  {
    name: "Godthem",
    role: "Main Stage Headlines & Poster Titles",
    token: "font-display",
    sample: "MUSIC FEST 26",
    spec: "Uppercase · Tight leading (0.94) · Zero tracking · #F6F3FC or #FFE11A",
  },
  {
    name: "Black Witch",
    role: "Raw Brush Callouts & Zine Accents",
    token: "font-black-witch",
    sample: "LIVE ON STAGE!",
    spec: "Tilted -4° to +4° · Brush energy for tour hype & encore stamps",
  },
  {
    name: "Kaishou",
    role: "Signature Band Script & Watermarks",
    token: "font-kaishou",
    sample: "7th Heaven",
    spec: "Large atmospheric background script & hand-signed cassette labels",
  },
  {
    name: "Switzer",
    role: "Lineup Metadata, Venues & Body Copy",
    token: "font-body",
    sample: "Doors 7:00 PM · Main Stage · All Ages · Chicagoland Summer Tour",
    spec: "14–18px · Clean tabular numerals for dates, set times & ticket prices",
  },
] as const;

export const FESTIVAL_GEOMETRY_RULES = [
  {
    title: "Die-Cut Sticker Borders",
    value: "4px–6px #F6F3FC",
    detail: "Every sticker graphic carries a crisp off-white or #FFE11A outer rim so it pops cleanly off the dark film-grain ground.",
  },
  {
    title: "Zine Tape & Ticket Strips",
    value: "0px Sharp Corners",
    detail: "All buttons, ticket stubs, and tilted genre tape strips use strict 0px radius — no soft SaaS pill badges.",
  },
  {
    title: "Collage Tilt Angles",
    value: "-6° to +6°",
    detail: "Use subtle hand-pasted rotations on tape strips, cutouts, and laminate passes; keep readable lineup schedules at 0°.",
  },
  {
    title: "Open-Canvas Layering",
    value: "Zero Boxed Sections",
    detail: "Stickers, cutouts, and ticket strips sit directly on the #0B0912 film-grain canvas without enclosing bordered card wrappers.",
  },
] as const;

export const FESTIVAL_MOTION_TOKENS = [
  {
    name: "Turntable Spin",
    token: "--motion-vinyl-spin",
    value: "14s linear infinite",
    usage: "Circular vinyl records, rotating festival stamps & circular seals",
  },
  {
    name: "Stage Float",
    token: "--motion-sticker-float",
    value: "3.6s ease-in-out infinite",
    usage: "Mirrorballs, cassette stickers & VIP passes hovering over hero art",
  },
  {
    name: "Bass Pulse",
    token: "--motion-bass-pulse",
    value: "1.4s cubic-bezier(0.22, 1, 0.36, 1)",
    usage: "PA speaker cones, guitar pick crests & live equalizer bars",
  },
  {
    name: "Zine Stamp Hover",
    token: "--motion-stamp-hover",
    value: "220ms cubic-bezier(0.2, 0.9, 0.3, 1.2)",
    usage: "Interactive stickers snap upright (0° tilt) and scale 1.05 on hover",
  },
] as const;

