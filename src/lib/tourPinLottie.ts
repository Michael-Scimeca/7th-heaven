import { SHOW_TYPE_EMBLEM_SRC } from "@/components/AnimatedMapPinSvgs";

type LottieKeyframe = {
  t: number;
  s: number[];
  i?: { x: number[]; y: number[] };
  o?: { x: number[]; y: number[] };
};

const EASE_OUT = { i: { x: [0.22], y: [1] }, o: { x: [0.36], y: [0] } };
const EASE_IN_OUT = { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] } };
const EASE_POP = { i: { x: [0.16], y: [1] }, o: { x: [0.3], y: [0] } };

function hexToLottieRgb(hex: string): [number, number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [1, 0.882, 0.102, 1];
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
    1,
  ];
}

function makeStarLayer(
  ind: number,
  name: string,
  pos: [number, number],
  color: [number, number, number, number],
  outerR: number,
  tOffset: number,
) {
  const f1 = tOffset;
  const f2 = (tOffset + 22) % 90;
  const f3 = (tOffset + 45) % 90;
  return {
    ddd: 0,
    ind,
    ty: 4,
    nm: name,
    sr: 1,
    ks: {
      o: {
        a: 1,
        k: [
          { t: 0, s: [20], ...EASE_IN_OUT },
          { t: Math.min(89, f1 + 15), s: [100], ...EASE_IN_OUT },
          { t: Math.min(89, f2 + 25), s: [15], ...EASE_IN_OUT },
          { t: 90, s: [20] },
        ],
      },
      r: {
        a: 1,
        k: [
          { t: 0, s: [0], ...EASE_IN_OUT },
          { t: 90, s: [180] },
        ],
      },
      p: { a: 0, k: [pos[0], pos[1], 0] },
      a: { a: 0, k: [0, 0, 0] },
      s: {
        a: 1,
        k: [
          { t: 0, s: [40, 40, 100], ...EASE_POP },
          { t: Math.min(89, f3), s: [120, 120, 100], ...EASE_IN_OUT },
          { t: 90, s: [40, 40, 100] },
        ],
      },
    },
    ao: 0,
    shapes: [
      {
        ty: "gr",
        it: [
          {
            ty: "sr",
            sy: 1,
            d: 1,
            pt: { a: 0, k: 4 },
            p: { a: 0, k: [0, 0] },
            r: { a: 0, k: 0 },
            ir: { a: 0, k: Math.round(outerR * 0.28) },
            is: { a: 0, k: 0 },
            or: { a: 0, k: outerR },
            os: { a: 0, k: 0 },
            nm: "Star",
          },
          {
            ty: "fl",
            c: { a: 0, k: color },
            o: { a: 0, k: 100 },
            r: 1,
            nm: "Fill",
          },
          {
            ty: "tr",
            p: { a: 0, k: [0, 0] },
            a: { a: 0, k: [0, 0] },
            s: { a: 0, k: [100, 100] },
            r: { a: 0, k: 0 },
            o: { a: 0, k: 100 },
          },
        ],
        nm: "Spark",
      },
    ],
    ip: 0,
    op: 90,
    st: 0,
  };
}

function getHeroKeyframes(showType: string, bounceY: number): {
  p: LottieKeyframe[];
  s: LottieKeyframe[];
  r: LottieKeyframe[];
} {
  const lift = Math.max(4, Math.min(28, bounceY));
  const baseY = 104;

  switch (showType) {
    case "casino":
      return {
        p: [
          { t: 0, s: [100, baseY, 0], ...EASE_OUT },
          { t: 14, s: [100, baseY + 4, 0], ...EASE_POP },
          { t: 42, s: [100, baseY - lift * 1.2, 0], ...EASE_IN_OUT },
          { t: 70, s: [100, baseY, 0], ...EASE_OUT },
          { t: 90, s: [100, baseY, 0] },
        ],
        s: [
          { t: 0, s: [76, 76, 100], ...EASE_OUT },
          { t: 14, s: [84, 68, 100], ...EASE_POP },
          { t: 42, s: [72, 82, 100], ...EASE_IN_OUT },
          { t: 70, s: [80, 73, 100], ...EASE_OUT },
          { t: 90, s: [76, 76, 100] },
        ],
        r: [
          { t: 0, s: [0], ...EASE_OUT },
          { t: 14, s: [-11], ...EASE_POP },
          { t: 42, s: [15], ...EASE_IN_OUT },
          { t: 70, s: [-4], ...EASE_OUT },
          { t: 90, s: [0] },
        ],
      };
    case "unplugged":
      return {
        p: [
          { t: 0, s: [100, baseY, 0], ...EASE_IN_OUT },
          { t: 45, s: [100, baseY - lift * 0.7, 0], ...EASE_IN_OUT },
          { t: 90, s: [100, baseY, 0] },
        ],
        s: [
          { t: 0, s: [76, 76, 100], ...EASE_IN_OUT },
          { t: 45, s: [80, 80, 100], ...EASE_IN_OUT },
          { t: 90, s: [76, 76, 100] },
        ],
        r: [
          { t: 0, s: [-6], ...EASE_IN_OUT },
          { t: 45, s: [6], ...EASE_IN_OUT },
          { t: 90, s: [-6] },
        ],
      };
    case "fundraiser":
      return {
        p: [
          { t: 0, s: [100, baseY, 0], ...EASE_IN_OUT },
          { t: 45, s: [100, baseY - lift * 0.6, 0], ...EASE_IN_OUT },
          { t: 90, s: [100, baseY, 0] },
        ],
        s: [
          { t: 0, s: [76, 76, 100], ...EASE_POP },
          { t: 15, s: [88, 88, 100], ...EASE_OUT },
          { t: 28, s: [74, 74, 100], ...EASE_POP },
          { t: 42, s: [84, 84, 100], ...EASE_OUT },
          { t: 90, s: [76, 76, 100] },
        ],
        r: [
          { t: 0, s: [0], ...EASE_IN_OUT },
          { t: 90, s: [0] },
        ],
      };
    case "special":
      return {
        p: [
          { t: 0, s: [100, baseY, 0], ...EASE_IN_OUT },
          { t: 45, s: [100, baseY - lift * 0.85, 0], ...EASE_IN_OUT },
          { t: 90, s: [100, baseY, 0] },
        ],
        s: [
          { t: 0, s: [76, 76, 100], ...EASE_IN_OUT },
          { t: 45, s: [82, 82, 100], ...EASE_IN_OUT },
          { t: 90, s: [76, 76, 100] },
        ],
        r: [
          { t: 0, s: [-7], ...EASE_IN_OUT },
          { t: 24, s: [6], ...EASE_IN_OUT },
          { t: 54, s: [-5], ...EASE_IN_OUT },
          { t: 76, s: [5], ...EASE_IN_OUT },
          { t: 90, s: [-7] },
        ],
      };
    case "full":
    default:
      // Amp Stack + Guitar: speaker bass punch + rock tilt + elastic lift
      return {
        p: [
          { t: 0, s: [100, baseY, 0], ...EASE_OUT },
          { t: 12, s: [100, baseY + 3, 0], ...EASE_POP },
          { t: 38, s: [100, baseY - lift, 0], ...EASE_IN_OUT },
          { t: 66, s: [100, baseY, 0], ...EASE_OUT },
          { t: 90, s: [100, baseY, 0] },
        ],
        s: [
          { t: 0, s: [76, 76, 100], ...EASE_OUT },
          { t: 12, s: [85, 69, 100], ...EASE_POP },
          { t: 38, s: [73, 83, 100], ...EASE_IN_OUT },
          { t: 66, s: [81, 73, 100], ...EASE_OUT },
          { t: 90, s: [76, 76, 100] },
        ],
        r: [
          { t: 0, s: [0], ...EASE_OUT },
          { t: 12, s: [-4], ...EASE_POP },
          { t: 38, s: [4.5], ...EASE_IN_OUT },
          { t: 66, s: [-2], ...EASE_OUT },
          { t: 90, s: [0] },
        ],
      };
  }
}

/**
 * Generates a real Bodymovin Lottie v5.7.4 JSON animation object for any
 * 7th Heaven show-type map pin (multi-layer: hero icon + shockwave ring + twinkling sparks).
 */
export function buildShowTypeLottieJson(
  showType: string,
  opts: { glowColor?: string; bounceY?: number } = {},
) {
  const st = showType || "full";
  const imgSrc = SHOW_TYPE_EMBLEM_SRC[st] || SHOW_TYPE_EMBLEM_SRC.full;
  const gold = hexToLottieRgb(opts.glowColor || "#FFE11A");
  const lilac: [number, number, number, number] = [0.608, 0.49, 1, 1];
  const hero = getHeroKeyframes(st, opts.bounceY ?? 12);

  return {
    v: "5.7.4",
    fr: 60,
    ip: 0,
    op: 90,
    w: 200,
    h: 200,
    nm: `7h-pin-${st}`,
    ddd: 0,
    assets: [
      {
        id: "pin_img",
        w: 200,
        h: 200,
        u: "",
        p: imgSrc,
        e: 0,
      },
    ],
    layers: [
      // Layer 1: Top-right twinkling gold 4-point star spark
      makeStarLayer(1, "Spark Gold", [158, 42], gold, 18, 8),
      // Layer 2: Bottom-left twinkling light-violet 4-point star spark
      makeStarLayer(2, "Spark Lilac", [40, 150], lilac, 13, 36),
      // Layer 3: Hero Show-Type PNG Icon with bespoke Lottie transform choreography
      {
        ddd: 0,
        ind: 3,
        ty: 2,
        nm: "Hero Icon",
        refId: "pin_img",
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 1, k: hero.r },
          p: { a: 1, k: hero.p },
          a: { a: 0, k: [100, 100, 0] },
          s: { a: 1, k: hero.s },
        },
        ao: 0,
        ip: 0,
        op: 90,
        st: 0,
      },
      // Layer 4: Expanding Lottie Shockwave Ring behind icon
      {
        ddd: 0,
        ind: 4,
        ty: 4,
        nm: "Pulse Ring",
        sr: 1,
        ks: {
          o: {
            a: 1,
            k: [
              { t: 0, s: [75], ...EASE_OUT },
              { t: 72, s: [0], ...EASE_OUT },
              { t: 90, s: [0] },
            ],
          },
          r: { a: 0, k: 0 },
          p: { a: 0, k: [100, 104, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: {
            a: 1,
            k: [
              { t: 0, s: [48, 48, 100], ...EASE_OUT },
              { t: 72, s: [122, 122, 100], ...EASE_OUT },
              { t: 90, s: [122, 122, 100] },
            ],
          },
        },
        ao: 0,
        shapes: [
          {
            ty: "gr",
            it: [
              {
                ty: "el",
                d: 1,
                s: { a: 0, k: [128, 128] },
                p: { a: 0, k: [0, 0] },
                nm: "Ring",
              },
              {
                ty: "st",
                c: { a: 0, k: gold },
                o: { a: 0, k: 100 },
                w: { a: 0, k: 4 },
                lc: 2,
                lj: 2,
                nm: "Stroke",
              },
              {
                ty: "tr",
                p: { a: 0, k: [0, 0] },
                a: { a: 0, k: [0, 0] },
                s: { a: 0, k: [100, 100] },
                r: { a: 0, k: 0 },
                o: { a: 0, k: 100 },
              },
            ],
            nm: "Ring Group",
          },
        ],
        ip: 0,
        op: 90,
        st: 0,
      },
    ],
  };
}

