export type AnimatedSvgPinId =
  | "svg-pulse-pick"
  | "svg-spin-vinyl"
  | "svg-eq-tower"
  | "svg-volt-flicker"
  | "svg-radar-sonar"
  | "svg-heartbeat-drop"
  | "svg-orbit-star"
  | "svg-waving-flag"
  | "svg-amp-vibe"
  | "svg-marquee-bulbs"
  | "svg-laser-cone"
  | "svg-cassette-reels"
  | "svg-disco-sparkle"
  | "svg-mic-wave"
  | "svg-crown-glow"
  | "svg-hex-spin"
  | "svg-diamond-blink"
  | "svg-ticket-shake"
  | "svg-brush-slash"
  | "svg-flame-rock";

export interface AnimatedSvgPinMeta {
  id: AnimatedSvgPinId;
  label: string;
  desc: string;
}

export const ANIMATED_SVG_PIN_OPTIONS: AnimatedSvgPinMeta[] = [
  { id: "svg-pulse-pick", label: "Pulse Pick", desc: "Guitar pick with expanding electric shockwave" },
  { id: "svg-spin-vinyl", label: "Spin Vinyl", desc: "Rotating grooved LP disc on pin needle" },
  { id: "svg-eq-tower", label: "EQ Bars Pin", desc: "5 live bouncing concert equalizer bars" },
  { id: "svg-volt-flicker", label: "Volt Flicker", desc: "Crackling gold lightning strike + target pulse" },
  { id: "svg-radar-sonar", label: "Stage Sonar", desc: "Dual expanding radar rings + sweeping arm" },
  { id: "svg-heartbeat-drop", label: "Bass Thump", desc: "Teardrop pin with sub-bass speaker thump" },
  { id: "svg-orbit-star", label: "Orbit Star", desc: "Rock star pin with orbiting gold sparks" },
  { id: "svg-waving-flag", label: "Gig Pennant", desc: "Rippling concert stage flag on pole" },
  { id: "svg-amp-vibe", label: "Amp Stack", desc: "Dual PA speaker cones vibrating live" },
  { id: "svg-marquee-bulbs", label: "Marquee Pin", desc: "Theater marquee pin with chasing gold bulbs" },
  { id: "svg-laser-cone", label: "Stage Lasers", desc: "Sweeping violet & gold concert spotlights" },
  { id: "svg-cassette-reels", label: "Mixtape Reels", desc: "Mini cassette pin with twin spinning reels" },
  { id: "svg-disco-sparkle", label: "Mirrorball", desc: "Faceted mirrorball with twinkling starbursts" },
  { id: "svg-mic-wave", label: "Vocal Wave", desc: "Stage mic emitting animated sound waves" },
  { id: "svg-crown-glow", label: "Headliner Crown", desc: "7H crown pin with breathing gold aura" },
  { id: "svg-hex-spin", label: "Hex Stage", desc: "Industrial hex bolt with rotating inner ring" },
  { id: "svg-diamond-blink", label: "Strobe Diamond", desc: "Grunge diamond pin with strobing facets" },
  { id: "svg-ticket-shake", label: "VIP Ticket", desc: "Backstage ticket stub with energetic wiggle" },
  { id: "svg-brush-slash", label: "Impasto Slash", desc: "Jagged brush tag with pulsing gold slash" },
  { id: "svg-flame-rock", label: "Encore Flame", desc: "Flickering violet & gold rock flame pin" },
];

export const ANIMATED_SVG_PIN_SET = new Set<string>(
  ANIMATED_SVG_PIN_OPTIONS.map((o) => o.id),
);

export type FlagEmblemType = "show-type" | "star" | "bolt" | "letter" | "none";

export const SHOW_TYPE_EMBLEM_SRC: Record<string, string> = {
  full: "/images/tour/show-type-full.png?v=3",
  unplugged: "/images/tour/show-type-unplugged.png?v=2",
  outdoor: "/images/tour/show-type-outdoor.png?v=2",
  casino: "/images/tour/show-type-casino.png?v=2",
  tv: "/images/tour/show-type-tv.png?v=2",
  fundraiser: "/images/tour/show-type-fundraiser.png?v=2",
  special: "/images/tour/show-type-special.png?v=2",
};

export type OutdoorSkyMode = "cycle" | "day" | "night";

/**
 * Custom Lottie-style animated SVG for Outdoor shows:
 * - "day": Action-Gold Sun + rotating rays behind the bandshell (for daytime shows before 6 PM)
 * - "night": Crescent Half-Moon + twinkling stars behind the bandshell (for nighttime shows 6 PM+)
 * - "cycle": Loops smoothly between Sun -> Half-Moon & Stars (for showcase previews)
 */
export function renderOutdoorDayNightSvg(
  size = 84,
  cycleSec = 5.6,
  uid = "odn",
  mode: OutdoorSkyMode = "cycle",
): string {
  const clipId = `sky-clip-${uid}`;

  const sunGroup =
    mode === "night"
      ? ""
      : `<g>
        ${
          mode === "cycle"
            ? `<animateTransform
          attributeName="transform"
          type="translate"
          values="0 0; 0 -2; 0 0; 0 38; 0 38; 0 38; 0 0"
          keyTimes="0; 0.18; 0.36; 0.5; 0.84; 0.9; 1"
          calcMode="spline"
          keySplines="0.4 0 0.2 1; 0.4 0 0.2 1; 0.6 0 0.4 1; 0 0 1 1; 0 0 1 1; 0.2 0.8 0.2 1"
          dur="${cycleSec}s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="1; 1; 0; 0; 1"
          keyTimes="0; 0.38; 0.48; 0.9; 1"
          dur="${cycleSec}s"
          repeatCount="indefinite"
        />`
            : `<animateTransform
          attributeName="transform"
          type="translate"
          values="0 0; 0 -3; 0 0"
          dur="2.8s"
          repeatCount="indefinite"
        />`
        }
        <g stroke="#FFE11A" stroke-width="4.2" stroke-linecap="butt">
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="-5 50 56; 5 50 56; -5 50 56"
            dur="${mode === "cycle" ? cycleSec : 4.2}s"
            repeatCount="indefinite"
          />
          <line x1="50" y1="10" x2="50" y2="24" />
          <line x1="35" y1="14" x2="40" y2="27" />
          <line x1="65" y1="14" x2="60" y2="27" />
          <line x1="22" y1="23" x2="31" y2="33" />
          <line x1="78" y1="23" x2="69" y2="33" />
          <line x1="13" y1="36" x2="25" y2="42" />
          <line x1="87" y1="36" x2="75" y2="42" />
          <line x1="10" y1="51" x2="23" y2="52" />
          <line x1="90" y1="51" x2="77" y2="52" />
        </g>
        <circle cx="50" cy="54" r="18" fill="#FFE11A" stroke="#0B0912" stroke-width="2.2" />
      </g>`;

  const moonGroup =
    mode === "day"
      ? ""
      : `<g>
        ${
          mode === "cycle"
            ? `<animateTransform
          attributeName="transform"
          type="translate"
          values="0 38; 0 38; 0 -2; 0 0; 0 -2; 0 38"
          keyTimes="0; 0.44; 0.58; 0.72; 0.84; 0.96"
          calcMode="spline"
          keySplines="0 0 1 1; 0.2 0.9 0.2 1; 0.4 0 0.6 1; 0.4 0 0.6 1; 0.6 0 0.8 1"
          dur="${cycleSec}s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0; 0; 1; 1; 0; 0"
          keyTimes="0; 0.45; 0.54; 0.86; 0.94; 1"
          dur="${cycleSec}s"
          repeatCount="indefinite"
        />`
            : `<animateTransform
          attributeName="transform"
          type="translate"
          values="0 0; 0 -3; 0 0"
          dur="3.2s"
          repeatCount="indefinite"
        />`
        }
        <path
          d="M55 21C44.5 21 36 29.5 36 40C36 50.5 44.5 59 55 59C60.2 59 64.9 56.9 68.3 53.5C61.8 54.4 55.3 50.8 52.8 44.3C50.2 37.5 53.4 29.9 60 27C62.2 26 64.5 25.6 66.8 25.8C63.6 22.8 59.5 21 55 21Z"
          fill="#FFE11A"
          stroke="#F6F3FC"
          stroke-width="1.8"
          stroke-linejoin="round"
        />
        <path d="M22 22L24 27L29 29L24 31L22 36L20 31L15 29L20 27Z" fill="#FFE11A">
          <animate attributeName="opacity" values="0.2; 1; 0.3; 1; 0.2" dur="1.4s" repeatCount="indefinite" />
        </path>
        <path d="M77 18L79 23L84 25L79 27L77 32L75 27L70 25L75 23Z" fill="#F6F3FC">
          <animate attributeName="opacity" values="1; 0.25; 1; 0.35; 1" dur="1.15s" repeatCount="indefinite" />
        </path>
        <path d="M31 11L32.3 14.5L35.8 15.8L32.3 17.1L31 20.6L29.7 17.1L26.2 15.8L29.7 14.5Z" fill="#9B7DFF">
          <animate attributeName="opacity" values="0.3; 1; 0.2; 1; 0.3" dur="1.65s" repeatCount="indefinite" />
        </path>
        <circle cx="83" cy="40" r="2.2" fill="#FFE11A">
          <animate attributeName="opacity" values="0.2; 1; 0.2" dur="1.2s" repeatCount="indefinite" />
        </circle>
        <circle cx="16" cy="43" r="1.9" fill="#F6F3FC">
          <animate attributeName="opacity" values="1; 0.2; 1" dur="1.5s" repeatCount="indefinite" />
        </circle>
      </g>`;

  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <clipPath id="${clipId}">
        <rect x="0" y="0" width="100" height="62" />
      </clipPath>
    </defs>

    <g clip-path="url(#${clipId})">
      ${sunGroup}
      ${moonGroup}
    </g>

    <g stroke="#0B0912" stroke-width="2.4" stroke-linejoin="round">
      <path d="M13 84A37 37 0 0 1 87 84Z" fill="#F6F3FC" />
      <path d="M19 84A31 31 0 0 1 81 84Z" fill="#5B2EE6" />
      <path d="M25 84A25 25 0 0 1 75 84Z" fill="#9B7DFF" />
      <path d="M31 84A19 19 0 0 1 69 84Z" fill="#5B2EE6" />
      <path d="M37 84A13 13 0 0 1 63 84Z" fill="#16121F" />
      <path d="M51 71A13 13 0 0 1 63 84H50Z" fill="#F6F3FC" opacity="0.85" />
      <rect x="10" y="83" width="80" height="7" rx="1.5" fill="#F6F3FC" />
      <line x1="13" y1="86.5" x2="87" y2="86.5" stroke="#5B2EE6" stroke-width="1.8" />
    </g>
  </svg>`;
}

export function renderAnimatedSvgPin(
  id: AnimatedSvgPinId,
  opts: {
    w: number;
    h: number;
    fill: string;
    stroke: string;
    ink: string;
    letter?: string;
    showType?: string;
    isBouncing: boolean;
    glowPx: number;
    flagPoleColor?: string;
    flagPoleWidth?: number;
    flagStrokeWidth?: number;
    flagEmblemColor?: string;
    flagEmblem?: FlagEmblemType;
    flagWaveSpeedSec?: number;
    flagWaveAmp?: number;
  },
): string {
  const {
    w,
    h,
    fill,
    stroke,
    ink,
    letter = "7",
    showType = "full",
    isBouncing,
    glowPx,
    flagPoleColor,
    flagPoleWidth = 7,
    flagStrokeWidth = 4,
    flagEmblemColor = "#FFE11A",
    flagEmblem = "show-type",
    flagWaveSpeedSec = 1.3,
    flagWaveAmp = 9,
  } = opts;
  const gold = "#FFE11A";
  const violet = fill || "#5B2EE6";
  const lilac = "#9B7DFF";
  const ground = "#0B0912";
  const white = stroke || "#F6F3FC";
  const cls = isBouncing ? "map-pin-jump" : "";
  const filter = isBouncing
    ? `drop-shadow(0 4px 10px rgba(0,0,0,0.85)) drop-shadow(0 0 ${glowPx}px ${violet})`
    : `drop-shadow(0 3px 6px rgba(0,0,0,0.75))${glowPx > 0 ? ` drop-shadow(0 0 ${Math.round(glowPx * 0.4)}px ${violet}66)` : ""}`;

  let inner = "";
  switch (id) {
    case "svg-pulse-pick":
      inner = `
        <circle cx="50" cy="48" r="26" fill="none" stroke="${gold}" stroke-width="3">
          <animate attributeName="r" values="24;46;24" dur="1.8s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.9;0;0.9" dur="1.8s" repeatCount="indefinite"/>
        </circle>
        <path d="M50 122C34 100 12 66 12 36C12 15 29 6 50 6C71 6 88 15 88 36C88 66 66 100 50 122Z" fill="${violet}" stroke="${white}" stroke-width="5"/>
        <path d="M54 22L34 54H50L44 82L68 46H52Z" fill="${gold}">
          <animate attributeName="opacity" values="1;0.45;1" dur="0.9s" repeatCount="indefinite"/>
        </path>`;
      break;
    case "svg-spin-vinyl":
      inner = `
        <path d="M50 126L34 86H66Z" fill="${gold}" stroke="${white}" stroke-width="4" stroke-linejoin="round"/>
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 50 48" to="360 50 48" dur="3.6s" repeatCount="indefinite"/>
          <circle cx="50" cy="48" r="40" fill="${ground}" stroke="${white}" stroke-width="4.5"/>
          <circle cx="50" cy="48" r="30" fill="none" stroke="${violet}" stroke-width="3" stroke-dasharray="18 10"/>
          <circle cx="50" cy="48" r="22" fill="none" stroke="${lilac}" stroke-width="2" stroke-dasharray="12 8"/>
          <circle cx="50" cy="48" r="13" fill="${gold}"/>
          <circle cx="50" cy="48" r="4" fill="${ground}"/>
        </g>`;
      break;
    case "svg-eq-tower":
      inner = `
        <path d="M12 14H88V80L50 124L12 80Z" fill="${ground}" stroke="${white}" stroke-width="4.5"/>
        <rect x="22" y="34" width="9" height="36" fill="${violet}">
          <animate attributeName="height" values="14;42;18;38;14" dur="0.9s" repeatCount="indefinite"/>
          <animate attributeName="y" values="56;28;52;32;56" dur="0.9s" repeatCount="indefinite"/>
        </rect>
        <rect x="34" y="24" width="9" height="46" fill="${gold}">
          <animate attributeName="height" values="40;16;46;22;40" dur="0.75s" repeatCount="indefinite"/>
          <animate attributeName="y" values="30;54;24;48;30" dur="0.75s" repeatCount="indefinite"/>
        </rect>
        <rect x="46" y="30" width="9" height="40" fill="${lilac}">
          <animate attributeName="height" values="22;48;14;40;22" dur="0.82s" repeatCount="indefinite"/>
          <animate attributeName="y" values="48;22;56;30;48" dur="0.82s" repeatCount="indefinite"/>
        </rect>
        <rect x="58" y="26" width="9" height="44" fill="${gold}">
          <animate attributeName="height" values="36;12;44;26;36" dur="0.68s" repeatCount="indefinite"/>
          <animate attributeName="y" values="34;58;26;44;34" dur="0.68s" repeatCount="indefinite"/>
        </rect>
        <rect x="70" y="38" width="9" height="32" fill="${violet}">
          <animate attributeName="height" values="16;38;24;44;16" dur="0.95s" repeatCount="indefinite"/>
          <animate attributeName="y" values="54;32;46;26;54" dur="0.95s" repeatCount="indefinite"/>
        </rect>`;
      break;
    case "svg-volt-flicker":
      inner = `
        <ellipse cx="50" cy="112" rx="18" ry="8" fill="none" stroke="${lilac}" stroke-width="3">
          <animate attributeName="rx" values="10;32;10" dur="1.4s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="1;0.1;1" dur="1.4s" repeatCount="indefinite"/>
        </ellipse>
        <path d="M58 6L16 66H46L34 114L84 48H54Z" fill="${gold}" stroke="${white}" stroke-width="4.5" stroke-linejoin="miter">
          <animate attributeName="opacity" values="1;0.55;1;0.35;1" dur="1.1s" repeatCount="indefinite"/>
        </path>`;
      break;
    case "svg-radar-sonar":
      inner = `
        <circle cx="50" cy="64" r="14" fill="none" stroke="${gold}" stroke-width="3">
          <animate attributeName="r" values="14;46" dur="1.6s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.95;0" dur="1.6s" repeatCount="indefinite"/>
        </circle>
        <circle cx="50" cy="64" r="14" fill="none" stroke="${lilac}" stroke-width="2.5">
          <animate attributeName="r" values="14;46" dur="1.6s" begin="0.8s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.95;0" dur="1.6s" begin="0.8s" repeatCount="indefinite"/>
        </circle>
        <circle cx="50" cy="64" r="22" fill="${violet}" stroke="${white}" stroke-width="4"/>
        <line x1="50" y1="64" x2="50" y2="44" stroke="${gold}" stroke-width="4" stroke-linecap="round">
          <animateTransform attributeName="transform" type="rotate" from="0 50 64" to="360 50 64" dur="1.8s" repeatCount="indefinite"/>
        </line>
        <circle cx="50" cy="64" r="5" fill="${gold}"/>`;
      break;
    case "svg-heartbeat-drop":
      inner = `
        <path d="M50 126C50 126 14 86 14 48C14 22 30 6 50 6C70 6 86 22 86 48C86 86 50 126 50 126Z" fill="${violet}" stroke="${white}" stroke-width="5"/>
        <circle cx="50" cy="48" r="22" fill="${ground}" stroke="${lilac}" stroke-width="3">
          <animate attributeName="r" values="19;25;19;22;19" dur="0.85s" repeatCount="indefinite"/>
        </circle>
        <circle cx="50" cy="48" r="10" fill="${gold}">
          <animate attributeName="r" values="8;13;8;10;8" dur="0.85s" repeatCount="indefinite"/>
        </circle>`;
      break;
    case "svg-orbit-star":
      inner = `
        <path d="M43 84L50 124L57 84Z" fill="${white}"/>
        <path d="M50 10L61 36L90 39L68 58L75 86L50 71L25 86L32 58L10 39L39 36Z" fill="${gold}" stroke="${white}" stroke-width="4"/>
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 50 52" to="360 50 52" dur="2.8s" repeatCount="indefinite"/>
          <circle cx="50" cy="8" r="6" fill="${violet}" stroke="${white}" stroke-width="2"/>
          <circle cx="92" cy="52" r="5" fill="${lilac}"/>
          <circle cx="8" cy="52" r="4.5" fill="${gold}"/>
        </g>`;
      break;
    case "svg-waving-flag": {
      const poleCol = flagPoleColor || white;
      const amp = Math.max(0, flagWaveAmp);
      const topUp = 14 - amp;
      const topDn = 14 + amp;
      const tipUp = 22 - Math.round(amp * 0.5);
      const tipDn = 14 + Math.round(amp * 0.5);
      const botUp = 54 - Math.round(amp * 0.6);
      const botDn = 68 + Math.round(amp * 0.6);
      const d1 = `M24 14Q58 ${topUp} 92 ${tipUp}L80 44L92 64Q58 ${botUp} 24 68Z`;
      const d2 = `M24 14Q58 ${topDn} 92 ${tipDn}L80 40L92 60Q58 ${botDn} 24 68Z`;
      const waveAnim =
        amp > 0
          ? `<animate attributeName="d" values="${d1};${d2};${d1}" dur="${flagWaveSpeedSec}s" repeatCount="indefinite"/>`
          : "";
      let emblemMarkup = "";
      if (flagEmblem === "star") {
        emblemMarkup = `<path d="M52 26L56.5 36.5L68 38L59.5 45.5L61.5 57L52 51.5L42.5 57L44.5 45.5L36 38L47.5 36.5Z" fill="${flagEmblemColor}"/>`;
      } else if (flagEmblem === "bolt") {
        emblemMarkup = `<path d="M56 22L40 44H51L46 60L64 38H53Z" fill="${flagEmblemColor}"/>`;
      } else if (flagEmblem === "letter") {
        emblemMarkup = `<text x="52" y="43" dy="0.35em" fill="${flagEmblemColor || ink}" style="fill:${flagEmblemColor || ink} !important;" font-size="30" font-weight="900" text-anchor="middle" font-family="system-ui, sans-serif">${letter}</text>`;
      }
      inner = `
        <line x1="22" y1="8" x2="22" y2="124" stroke="${poleCol}" stroke-width="${flagPoleWidth}" stroke-linecap="square"/>
        <path d="${d1}" fill="${violet}" stroke="${white}" stroke-width="${flagStrokeWidth}" stroke-linejoin="miter">
          ${waveAnim}
        </path>
        ${emblemMarkup}`;
      if (flagEmblem === "show-type") {
        const src = SHOW_TYPE_EMBLEM_SRC[showType] || SHOW_TYPE_EMBLEM_SRC.full;
        const iconW = Math.round(w * 0.44);
        const iconH = Math.round(h * 0.34);
        const iconLeft = Math.round(w * 0.31);
        const iconTop = Math.round(h * 0.15);
        return `<div class="${cls}" style="position:relative; width:${w}px; height:${h}px; display:inline-block;">
          <svg width="${w}" height="${h}" viewBox="0 0 100 130" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:${filter};">${inner}</svg>
          <img src="${src}" alt="" width="${iconW}" height="${iconH}" style="position:absolute; left:${iconLeft}px; top:${iconTop}px; width:${iconW}px; height:${iconH}px; object-fit:contain; pointer-events:none; user-select:none; filter:drop-shadow(0 1px 2px rgba(0,0,0,0.85));" />
        </div>`;
      }
      break;
    }
    case "svg-amp-vibe":
      inner = `
        <path d="M14 8H86V94L50 126L14 94Z" fill="${ground}" stroke="${white}" stroke-width="4.5"/>
        <circle cx="50" cy="34" r="17" fill="${violet}" stroke="${lilac}" stroke-width="3">
          <animate attributeName="r" values="15;19;15" dur="0.55s" repeatCount="indefinite"/>
        </circle>
        <circle cx="50" cy="34" r="6" fill="${gold}"/>
        <circle cx="50" cy="72" r="17" fill="${violet}" stroke="${lilac}" stroke-width="3">
          <animate attributeName="r" values="19;15;19" dur="0.55s" repeatCount="indefinite"/>
        </circle>
        <circle cx="50" cy="72" r="6" fill="${gold}"/>`;
      break;
    case "svg-marquee-bulbs":
      inner = `
        <path d="M12 14H88V78L50 124L12 78Z" fill="${violet}" stroke="${white}" stroke-width="4.5"/>
        <rect x="24" y="26" width="52" height="40" fill="${ground}" stroke="${lilac}" stroke-width="2"/>
        <path d="M52 30L38 48H50L46 62L62 44H50Z" fill="${gold}"/>
        <circle cx="20" cy="22" r="3.5" fill="${gold}"><animate attributeName="opacity" values="1;0.2;1" dur="0.8s" begin="0s" repeatCount="indefinite"/></circle>
        <circle cx="50" cy="22" r="3.5" fill="${gold}"><animate attributeName="opacity" values="1;0.2;1" dur="0.8s" begin="0.2s" repeatCount="indefinite"/></circle>
        <circle cx="80" cy="22" r="3.5" fill="${gold}"><animate attributeName="opacity" values="1;0.2;1" dur="0.8s" begin="0.4s" repeatCount="indefinite"/></circle>
        <circle cx="80" cy="70" r="3.5" fill="${gold}"><animate attributeName="opacity" values="1;0.2;1" dur="0.8s" begin="0.6s" repeatCount="indefinite"/></circle>
        <circle cx="20" cy="70" r="3.5" fill="${gold}"><animate attributeName="opacity" values="1;0.2;1" dur="0.8s" begin="0.4s" repeatCount="indefinite"/></circle>`;
      break;
    case "svg-laser-cone":
      inner = `
        <polygon points="50,96 8,10 38,10" fill="${gold}" opacity="0.45">
          <animateTransform attributeName="transform" type="rotate" values="-14 50 96;16 50 96;-14 50 96" dur="2.1s" repeatCount="indefinite"/>
        </polygon>
        <polygon points="50,96 62,10 92,10" fill="${lilac}" opacity="0.5">
          <animateTransform attributeName="transform" type="rotate" values="14 50 96;-16 50 96;14 50 96" dur="2.1s" repeatCount="indefinite"/>
        </polygon>
        <path d="M26 76H74L50 124Z" fill="${violet}" stroke="${white}" stroke-width="4.5"/>
        <circle cx="50" cy="88" r="7" fill="${gold}"/>`;
      break;
    case "svg-cassette-reels":
      inner = `
        <path d="M50 124L36 86H64Z" fill="${white}"/>
        <rect x="8" y="22" width="84" height="62" rx="4" fill="${violet}" stroke="${white}" stroke-width="4.5"/>
        <rect x="18" y="32" width="64" height="32" fill="${ground}"/>
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 34 48" to="360 34 48" dur="2s" repeatCount="indefinite"/>
          <circle cx="34" cy="48" r="10" fill="none" stroke="${gold}" stroke-width="4" stroke-dasharray="5 3"/>
        </g>
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 66 48" to="360 66 48" dur="2s" repeatCount="indefinite"/>
          <circle cx="66" cy="48" r="10" fill="none" stroke="${gold}" stroke-width="4" stroke-dasharray="5 3"/>
        </g>`;
      break;
    case "svg-disco-sparkle":
      inner = `
        <path d="M50 124L38 88H62Z" fill="${violet}" stroke="${white}" stroke-width="3.5"/>
        <circle cx="50" cy="52" r="34" fill="${violet}" stroke="${white}" stroke-width="4.5"/>
        <path d="M16 52H84M50 18V86M24 32H76M24 72H76" stroke="${ground}" stroke-width="2.5"/>
        <path d="M22 22L26 12L30 22L40 26L30 30L26 40L22 30L12 26Z" fill="${gold}">
          <animate attributeName="opacity" values="1;0.1;1" dur="1.1s" repeatCount="indefinite"/>
        </path>
        <path d="M74 62L77 54L80 62L88 65L80 68L77 76L74 68L66 65Z" fill="${gold}">
          <animate attributeName="opacity" values="0.1;1;0.1" dur="1.1s" repeatCount="indefinite"/>
        </path>`;
      break;
    case "svg-mic-wave":
      inner = `
        <path d="M24 34A28 28 0 0 0 24 62" fill="none" stroke="${gold}" stroke-width="4" stroke-linecap="round">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1s" repeatCount="indefinite"/>
        </path>
        <path d="M76 34A28 28 0 0 1 76 62" fill="none" stroke="${gold}" stroke-width="4" stroke-linecap="round">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1s" repeatCount="indefinite"/>
        </path>
        <rect x="34" y="12" width="32" height="52" rx="16" fill="${violet}" stroke="${white}" stroke-width="4.5"/>
        <line x1="34" y1="36" x2="66" y2="36" stroke="${gold}" stroke-width="4"/>
        <path d="M50 64V104L42 124H58L50 104" fill="${white}" stroke="${white}" stroke-width="5" stroke-linejoin="round"/>`;
      break;
    case "svg-crown-glow":
      inner = `
        <path d="M12 28L30 46L50 14L70 46L88 28L80 82L50 124L20 82Z" fill="${violet}" stroke="${white}" stroke-width="4.5"/>
        <circle cx="50" cy="64" r="14" fill="${gold}">
          <animate attributeName="opacity" values="1;0.45;1" dur="1.2s" repeatCount="indefinite"/>
          <animate attributeName="r" values="12;16;12" dur="1.2s" repeatCount="indefinite"/>
        </circle>`;
      break;
    case "svg-hex-spin":
      inner = `
        <path d="M50 6L88 26V72L50 124L12 72V26Z" fill="${violet}" stroke="${white}" stroke-width="4.5"/>
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 50 52" to="360 50 52" dur="4s" repeatCount="indefinite"/>
          <polygon points="50,24 72,38 72,66 50,80 28,66 28,38" fill="none" stroke="${gold}" stroke-width="4" stroke-dasharray="12 6"/>
        </g>
        <circle cx="50" cy="52" r="8" fill="${gold}"/>`;
      break;
    case "svg-diamond-blink":
      inner = `
        <path d="M50 6L92 48L50 124L8 48Z" fill="${violet}" stroke="${white}" stroke-width="4.5"/>
        <polygon points="50,22 74,48 50,92 26,48" fill="${gold}">
          <animate attributeName="opacity" values="1;0.25;1" dur="0.9s" repeatCount="indefinite"/>
        </polygon>
        <polygon points="50,36 62,48 50,68 38,48" fill="${ground}"/>`;
      break;
    case "svg-ticket-shake":
      inner = `
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-4 50 120;4 50 120;-4 50 120" dur="1.6s" repeatCount="indefinite"/>
          <path d="M50 124L38 86H62Z" fill="${white}"/>
          <path d="M12 22H88V40A8 8 0 0 0 88 56V78H12V56A8 8 0 0 0 12 40Z" fill="${gold}" stroke="${white}" stroke-width="4"/>
          <rect x="24" y="34" width="52" height="28" fill="${violet}"/>
          <line x1="34" y1="48" x2="66" y2="48" stroke="${gold}" stroke-width="5"/>
        </g>`;
      break;
    case "svg-brush-slash":
      inner = `
        <path d="M8 24L24 14L90 12L96 30L86 68L64 74L50 124L36 74L10 68L4 42Z" fill="${violet}" stroke="${white}" stroke-width="4"/>
        <path d="M16 44L84 36L78 54L22 58Z" fill="${gold}">
          <animate attributeName="opacity" values="1;0.5;1" dur="1.2s" repeatCount="indefinite"/>
        </path>`;
      break;
    case "svg-flame-rock":
    default:
      inner = `
        <path d="M50 124L34 86H66Z" fill="${white}"/>
        <path d="M50 8C66 26 84 42 80 68C77 84 64 94 50 94C36 94 23 84 20 68C16 44 34 26 50 8Z" fill="${violet}" stroke="${white}" stroke-width="4.5">
          <animateTransform attributeName="transform" type="scale" values="1 1;1.04 0.96;0.97 1.04;1 1" dur="0.9s" repeatCount="indefinite" additive="sum"/>
        </path>
        <path d="M50 32C60 44 68 56 64 72C61 82 56 86 50 86C44 86 39 82 36 72C32 56 40 44 50 32Z" fill="${gold}">
          <animate attributeName="opacity" values="1;0.6;1" dur="0.7s" repeatCount="indefinite"/>
        </path>`;
      break;
  }

  return `<svg class="${cls}" width="${w}" height="${h}" viewBox="0 0 100 130" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:${filter};">${inner}</svg>`;
}
