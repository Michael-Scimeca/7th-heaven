# 7th Heaven — Grunge Asset Kit

Brush, paper, type and grit assets pulled from the reference collage, built for the
7th Heaven Next.js site. Nothing here adds a font or a dependency.

## What's in it

```
textures/
  brush/   17 strokes — 3 scanned paint strokes (textured + solid cuts),
           swipes, highlight blocks, a drippy block, slashes, 2 painted bolts
  paper/   5 torn edges (SVG) + 2 torn card masks (PNG)
  tape/    3 tape strips
  marks/   18 hand-drawn marks — scribbles, arrows, star, burst, barcode, badge ring,
           6 lightning bolts…
  grit/    grain, halftone, canvas weave, photocopy, dust & scratches
components/
  grunge.css  + 10 React components
preview/
  index.html  open this in a browser to see everything
```

## Scanned paint

`BRUSH.paint` holds the three real painted strokes. Their alpha carries the bristle
striations and paint ridges from the scan, so they read as paint rather than as a shape
cut to a brush outline — `BrushHighlight` and `BrushUnderline` use them by default.

Because that texture means the stroke is partly see-through, there's a second set,
`BRUSH.paintSolid`: the same three strokes as flat silhouettes. Use those wherever the
stroke has to actually cover what's behind it — `BrushWipe` defaults to them for exactly
that reason.

```tsx
<BrushHighlight variant={1}>Tonight</BrushHighlight>                    {/* scanned paint */}
<BrushHighlight texture="paintSolid" textColor="#000">Tonight</BrushHighlight>
<BrushHighlight texture="block">Tonight</BrushHighlight>                {/* procedural */}
```

One thing to watch: when dark text sits **on** the paint, the textured version lets the
dark page show through the striations and the text loses contrast. Pass
`texture="paintSolid"` in that case. Text sitting next to or over a light stroke is fine
either way.

The scans are 1037×315, 754×226 and 429×253. They stretch fine behind a headline; past
roughly double those widths the striations start to soften, so reach for the procedural
blocks at hero scale.

## The one thing to know

**Every texture is an alpha mask, not a coloured image.** The shape lives in the alpha
channel and the colour comes from CSS. So one brush file paints purple, yellow, white or
anything else:

```css
.my-stroke {
  background-color: var(--sh-purple);   /* ← the colour */
  mask-image: url(/grunge/brush/brush-swipe-01.png);  /* ← the shape */
  mask-size: 100% 100%;
  mask-repeat: no-repeat;
}
```

That means no re-exporting when the theme changes, and the strokes always match the
site tokens.

## Install

1. Copy `textures/` into the project as `public/grunge/`:

   ```bash
   cp -R textures <project>/public/grunge
   ```

2. Copy `components/` into `src/components/grunge/` (or wherever components live).

3. Import the stylesheet once, in `app/layout.tsx`:

   ```tsx
   import "@/components/grunge/grunge.css";
   ```

4. Nothing to configure for colour — the kit's variables already read the site's own
   tokens (`--color-ground`, `--color-violet-brand`, `--color-gold`, `--color-light-violet`,
   `--color-white-ink`, `--color-card`), with the current hex values as fallbacks. Move a
   site token and the brushes follow.

If the textures end up somewhere other than `public/grunge`, change `ASSET_BASE` at the
top of `components/assets.ts`.

## Components

```tsx
import {
  BrushHighlight, BrushUnderline, BrushWipe, TornDivider,
  TapedPhoto, StackedType, SlantMarquee, GritOverlay, Mark, BadgeRing, KnockoutText,
} from "@/components/grunge";
```

**BrushHighlight** — painted block behind a headline, paints on when scrolled into view.

```tsx
<h1>
  <BrushHighlight color="var(--sh-yellow)" textColor="#000">Tonight</BrushHighlight> we play loud
</h1>
```

**BrushUnderline** — a swipe under a heading. `<BrushUnderline color="var(--sh-purple)" />`

**BrushWipe** — the three-swipe page wipe, alternating left/right/left. Mount it, give it
`play="in"`, navigate in `onDone`, then `play="out"` on the new page.

```tsx
<BrushWipe play="in" onDone={() => router.push(href)} />
```

Defaults to yellow → purple → white. Pass `strokes` to change colours, angles or timing.

**TornDivider** — ripped edge between sections. `color` is the paper being torn, so it's
usually the *next* section's background.

```tsx
<TornDivider side="top" color="var(--sh-paper)" variant={1} />
```

**TapedPhoto** — photo with ripped edges and tape. Grayscale by default.

```tsx
<TapedPhoto src="/press/live.jpg" alt="7th Heaven live" caption="Chicago · 2026" rotate={-3} />
```

**StackedType** — the repeating, staggered word stack.
`<StackedType word="7th Heaven" rows={5} fade />`

**SlantMarquee** — angled infinite strip. Never pauses on hover.
`<SlantMarquee items={["New single out now", "Tour dates"]} rotate={-3} />`

**KnockoutText** — type with video or an image showing through it.
`<KnockoutText src="/video/live.mp4">Tonight</KnockoutText>`

**GritOverlay** — grain, dust and halftone over a section. Needs a positioned parent,
or pass `fixed` for the whole viewport.
`<GritOverlay grain={0.5} dust={0.45} animated />`

**Mark** — any of the 12 marks, tinted and rotated.
`<Mark name="arrowCurve" color="var(--sh-yellow)" size={120} rotate={-12} />`

**BadgeRing** — rotating circular-text stamp.
`<BadgeRing text="7TH HEAVEN • LIVE • " size={160} />`

### Lightning bolts

Six bolt marks, all usable through `Mark`:

```tsx
<Mark name="bolt"        color="var(--sh-yellow)" size={80} />   {/* sharp */}
<Mark name="boltRough"   color="var(--sh-yellow)" size={80} />   {/* torn, hand-cut */}
<Mark name="boltOutline" color="#fff" size={80} />
<Mark name="boltDouble"  color="var(--sh-yellow)" width={160} /> {/* the ⚡⚡ pair */}
<Mark name="boltStrike"  color="#fff" size={90} />               {/* bolt + spark ticks */}
<Mark name="boltSpark"   color="var(--sh-purple)" size={40} />   {/* small accent */}
```

Two painted versions live with the brushes (`BRUSH.bolt`) for when a bolt should look
brushed on rather than cut out — same silhouette, dragged bristle texture along the
diagonal. Use them like any other mask:

```tsx
<span style={{ background: "var(--sh-purple)", width: 90, height: 150, ...maskStyle(BRUSH.bolt[0]) }} />
```

## Notes

- Headlines stay uppercase — the type components set `text-transform: uppercase`
  themselves and inherit whatever font is already on the element. No new fonts.
- Animation respects `prefers-reduced-motion`: paint-ons become instant, the marquee
  and badge stop.
- The reveal components are `"use client"` and use IntersectionObserver; the purely
  presentational ones (`TornDivider`, `SlantMarquee`, `GritOverlay`, `BadgeRing`) render
  on the server fine.
- Variant picks are deterministic from the `variant` prop, so SSR and client markup
  agree — no hydration mismatch.
- Textures `grain`, `halftone`, `canvas-weave` and `photocopy` tile seamlessly;
  `dust-scratches` is a one-shot overlay meant to be stretched to cover.

## Regenerating

The textures are procedural. The scripts that made them are in `tools/` — change a seed
or a parameter and re-run to get a different set of strokes in the same style.
