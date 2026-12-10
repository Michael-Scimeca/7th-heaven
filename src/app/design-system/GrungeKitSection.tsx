"use client";

import React from "react";
import {
  BRUSH,
  GRIT,
  PAPER,
  TAPE,
  type MarkName,
  BrushHighlight,
  BrushUnderline,
  TapedPhoto,
  StackedType,
  SlantMarquee,
  GritOverlay,
  Mark,
  BadgeRing,
} from "@/components/grunge";
import { AssetWall } from "@/components/grunge/wall/AssetWall";
import "@/components/grunge/wall/asset-wall.css";

/** One texture shown as a tinted mask, with its filename underneath. */
function MaskTile({
  src,
  label,
  color,
  height = 54,
  contain = false,
  width,
}: {
  src: string;
  label: string;
  color: string;
  height?: number;
  contain?: boolean;
  width?: number;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border border-white/10 bg-[#0B0912] p-5">
      <span
        aria-hidden="true"
        style={{
          display: "block",
          width: width ?? "100%",
          height,
          backgroundColor: color,
          WebkitMaskImage: `url(${src})`,
          maskImage: `url(${src})`,
          WebkitMaskSize: contain ? "contain" : "100% 100%",
          maskSize: contain ? "contain" : "100% 100%",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
        }}
      />
      <span className="text-center font-mono text-[10px] font-bold text-[#9B7DFF] uppercase">
        {label}
      </span>
    </div>
  );
}

function SubHead({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-mono text-[11px] font-bold tracking-[0.25em] text-[#FFE11A] uppercase">
      {children}
    </h3>
  );
}

const MARK_LIST: Array<{ name: MarkName; label: string; color: string; w: number; h: number }> = [
  { name: "scribbleUnderline", label: "scribbleUnderline", color: "#FFE11A", w: 110, h: 34 },
  { name: "circleScribble", label: "circleScribble", color: "#9B7DFF", w: 110, h: 58 },
  { name: "arrowCurve", label: "arrowCurve", color: "#F6F3FC", w: 80, h: 56 },
  { name: "arrowStraight", label: "arrowStraight", color: "#F6F3FC", w: 80, h: 48 },
  { name: "star", label: "star", color: "#FFE11A", w: 48, h: 48 },
  { name: "burst", label: "burst", color: "#F6F3FC", w: 56, h: 56 },
  { name: "zigzag", label: "zigzag", color: "#FFE11A", w: 40, h: 54 },
  { name: "squiggle", label: "squiggle", color: "#9B7DFF", w: 100, h: 30 },
  { name: "barcode", label: "barcode", color: "#F6F3FC", w: 110, h: 38 },
  { name: "cross", label: "cross", color: "#F6F3FC", w: 42, h: 42 },
  { name: "cornerBracket", label: "cornerBracket", color: "#F6F3FC", w: 46, h: 46 },
  { name: "bolt", label: "bolt", color: "#FFE11A", w: 38, h: 62 },
  { name: "boltRough", label: "boltRough", color: "#FFE11A", w: 38, h: 62 },
  { name: "boltOutline", label: "boltOutline", color: "#F6F3FC", w: 38, h: 62 },
  { name: "boltDouble", label: "boltDouble", color: "#FFE11A", w: 76, h: 60 },
  { name: "boltStrike", label: "boltStrike", color: "#F6F3FC", w: 46, h: 68 },
  { name: "boltSpark", label: "boltSpark", color: "#9B7DFF", w: 28, h: 46 },
];

export default function GrungeKitSection() {
  return (
    <section
      aria-labelledby="ds-grunge-kit-heading"
      className="flex flex-col gap-10 border-t border-white/10 pt-12"
    >
      <div className="flex flex-col gap-4">
        <h2 id="ds-grunge-kit-heading" className="text-[#FFE11A]">
          09 · Grunge Asset Kit (Brush · Paper · Marks · Grit)
        </h2>
        <p className="max-w-3xl text-[#F6F3FC]/80">
          155 textures for the brush/cassette direction, cut from your paint scans and generated
          to match. Every file is an{" "}
          <strong className="text-[#F6F3FC]">alpha mask</strong>, not a coloured image — the shape
          lives in the alpha channel and the colour comes from CSS, so one brush paints Electric
          Violet, Action Gold or Off-White without re-exporting. All of it reads the six palette
          tokens, so moving a token moves the strokes with it.
        </p>
        <p className="max-w-3xl font-mono text-xs text-[#9B7DFF]">
          Textures: <span className="text-[#F6F3FC]/70">/public/grunge/</span> · Components:{" "}
          <span className="text-[#F6F3FC]/70">@/components/grunge</span>
        </p>
      </div>

      {/* --- the wall --- */}
      <div className="flex flex-col gap-5">
        <SubHead>The wall — every asset</SubHead>
        <AssetWall />
      </div>

      {/* --- Scanned paint --- */}
      <div className="flex flex-col gap-5">
        <SubHead>Scanned paint — real strokes</SubHead>
        <p className="max-w-3xl font-body text-sm text-[#F6F3FC]/70">
          Scanned from physical paint. The alpha carries the bristle striations and paint ridges,
          so these read as paint rather than a shape cut to a brush outline. Each also ships as a
          solid cut with no internal transparency, for anywhere the stroke has to cover what sits
          behind it — the page wipe uses those.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MaskTile src={BRUSH.paint[0]} label="brush-paint-01" color="#5B2EE6" />
          <MaskTile src={BRUSH.paint[1]} label="brush-paint-02" color="#FFE11A" />
          <MaskTile src={BRUSH.paint[2]} label="brush-paint-03" color="#F6F3FC" height={66} />
          <MaskTile src={BRUSH.paintSolid[0]} label="brush-paint-01-solid" color="#9B7DFF" />
          <MaskTile src={BRUSH.paintSolid[1]} label="brush-paint-02-solid" color="#FFE11A" />
          <MaskTile src={BRUSH.paintSolid[2]} label="brush-paint-03-solid" color="#F6F3FC" height={66} />
        </div>
      </div>

      {/* --- Live type treatments --- */}
      <div className="flex flex-col gap-5">
        <SubHead>Live · painted headlines</SubHead>
        <div className="flex flex-col gap-8 border border-white/10 bg-[#0B0912] p-8">
          <p className="text-3xl leading-tight font-black text-[#F6F3FC] uppercase md:text-5xl">
            <BrushHighlight texture="paintSolid" color="#FFE11A" textColor="#0B0912" variant={1}>
              Tonight
            </BrushHighlight>{" "}
            we play loud
          </p>
          <div className="flex flex-col gap-2">
            <p className="text-3xl leading-tight font-black text-[#F6F3FC] uppercase md:text-5xl">
              New Single
            </p>
            <span className="block w-[340px] max-w-full">
              <BrushUnderline color="#5B2EE6" variant={0} height="26px" />
            </span>
          </div>
          <p className="font-mono text-[10px] text-[#9B7DFF] uppercase">
            BrushHighlight (solid cut, so dark text keeps contrast) · BrushUnderline
          </p>
        </div>
      </div>

      {/* --- Procedural strokes --- */}
      <div className="flex flex-col gap-5">
        <SubHead>Procedural strokes</SubHead>
        <p className="max-w-3xl font-body text-sm text-[#F6F3FC]/70">
          Generated rather than scanned, so they hold up at hero scale where the scans soften.
        </p>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          <MaskTile src={BRUSH.swipe[0]} label="brush-swipe-01" color="#5B2EE6" height={44} />
          <MaskTile src={BRUSH.swipe[1]} label="brush-swipe-02" color="#FFE11A" height={44} />
          <MaskTile src={BRUSH.swipe[2]} label="brush-swipe-03" color="#F6F3FC" height={44} />
          <MaskTile src={BRUSH.block[0]} label="brush-block-01" color="#5B2EE6" height={58} />
          <MaskTile src={BRUSH.block[1]} label="brush-block-02" color="#9B7DFF" height={58} />
          <MaskTile src={BRUSH.block[2]} label="brush-block-03" color="#FFE11A" height={58} />
          <MaskTile src={BRUSH.drip[0]} label="brush-drip-01" color="#5B2EE6" height={76} />
          <MaskTile src={BRUSH.slash[0]} label="brush-slash-01" color="#F6F3FC" height={52} />
          <MaskTile src={BRUSH.slash[1]} label="brush-slash-02" color="#FFE11A" height={52} />
          <MaskTile src={BRUSH.bolt[0]} label="brush-bolt-01" color="#9B7DFF" height={78} contain width={46} />
        </div>
      </div>

      {/* --- Paper, tape, photos --- */}
      <div className="flex flex-col gap-5">
        <SubHead>Torn paper · tape · photos</SubHead>
        <div className="flex flex-wrap items-start gap-8 border border-white/10 bg-[#0B0912] p-8">
          <TapedPhoto
            src="/images/hero/band-performance.webp"
            alt="7th Heaven performing live"
            caption="Chicago · 2026"
            rotate={-2.5}
            width={260}
          />
          <TapedPhoto
            src="/images/hero/band-performance.webp"
            alt="7th Heaven performing live"
            caption="Soundcheck"
            rotate={2}
            torn={false}
            width={240}
          />
          <div className="grid min-w-[240px] flex-1 grid-cols-2 gap-4">
            <MaskTile src={TAPE[0]} label="tape-01" color="rgba(246,243,252,0.72)" height={28} />
            <MaskTile src={TAPE[1]} label="tape-02" color="rgba(246,243,252,0.72)" height={26} />
            <MaskTile src={TAPE[2]} label="tape-03" color="#FFE11A" height={32} />
            <MaskTile src={PAPER.cardMask[0]} label="torn-card-mask-01" color="#9B7DFF" height={70} />
          </div>
        </div>
      </div>

      {/* --- Marks --- */}
      <div className="flex flex-col gap-5">
        <SubHead>Marks &amp; bolts</SubHead>
        <div className="grid grid-cols-3 gap-4 md:grid-cols-5 lg:grid-cols-6">
          {MARK_LIST.map((m) => (
            <div
              key={m.name}
              className="flex flex-col items-center justify-center gap-3 border border-white/10 bg-[#0B0912] p-5"
            >
              <span className="grid h-[70px] place-items-center">
                <Mark name={m.name} color={m.color} width={m.w} height={m.h} />
              </span>
              <span className="text-center font-mono text-[10px] font-bold text-[#9B7DFF] uppercase">
                {m.label}
              </span>
            </div>
          ))}
          <div className="flex flex-col items-center justify-center gap-3 border border-white/10 bg-[#0B0912] p-5">
            <BadgeRing text="7TH HEAVEN • LIVE • " size={104} color="#F6F3FC" fontSize={11}>
              <Mark name="star" color="#FFE11A" size={22} />
            </BadgeRing>
            <span className="text-center font-mono text-[10px] font-bold text-[#9B7DFF] uppercase">
              badgeRing
            </span>
          </div>
        </div>
      </div>

      {/* --- Kinetic type --- */}
      <div className="flex flex-col gap-5">
        <SubHead>Stacked type &amp; slant marquee</SubHead>
        <div className="flex flex-col gap-8 border border-white/10 bg-[#0B0912] p-8">
          <StackedType
            word="7th Heaven"
            rows={5}
            color="#5B2EE6"
            fade
            className="text-2xl font-black md:text-4xl"
          />
          {/* the marquee is full-bleed by design (108% wide, offset left), so it
              gets its own row rather than sharing one with the stack */}
          <div className="overflow-hidden py-4">
            <SlantMarquee
              items={["New single out now", "Tour dates", "Merch"]}
              background="#5B2EE6"
              color="#0B0912"
              rotate={-3}
              className="text-xl font-black"
            />
          </div>
        </div>
      </div>

      {/* --- Grit --- */}
      <div className="flex flex-col gap-5">
        <SubHead>Grit overlays</SubHead>
        <div className="relative overflow-hidden border border-white/10 bg-[#0B0912] px-8 py-14">
          <GritOverlay grain={0.9} dust={0.75} halftone={0} blend="screen" />
          <p className="relative text-2xl font-black text-[#F6F3FC] uppercase md:text-4xl">
            Analog Film Grain &amp; Micro-Dust
          </p>
          <p className="relative mt-3 max-w-2xl font-body text-sm text-[#F6F3FC]/70">
            Fine 16mm dark analog film grain and subtle dust flecks composited with screen blend
            directly over the #0B0912 canvas.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {[
            { src: GRIT.grain, label: "analog-grain", size: "cover" },
            { src: GRIT.halftone, label: "halftone", size: "80px" },
            { src: GRIT.weave, label: "canvas-weave", size: "110px" },
            { src: GRIT.photocopy, label: "photocopy", size: "260px" },
            { src: GRIT.dust, label: "film-dust", size: "cover" },
          ].map((g) => (
            <div key={g.label} className="flex flex-col gap-2">
              <div
                className="h-28 w-full border border-white/10 bg-[#0B0912]"
                style={{ backgroundImage: `url(${g.src})`, backgroundSize: g.size }}
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] font-bold text-[#9B7DFF] uppercase">
                {g.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
