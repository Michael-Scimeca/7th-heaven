"use client";

import { useMemo } from "react";
import LogoTicker, {
  ARTIST_LOGOS,
  PRESS_LOGOS,
  TickerItem,
} from "@/components/LogoTicker";
import { urlFor } from "@/lib/sanity";

export interface SanityLogoItem {
  name?: string;
  alt?: string;
  src?: string;
  image?: unknown;
}

export interface SanityHomeLogosContent {
  logosTitle?: string;
  logosBadge?: string;
  logosSubtitle?: string;
  artistLogos?: SanityLogoItem[];
  pressLogos?: SanityLogoItem[];
}

export default function HomeLogosSection({
  sanityContent,
}: {
  sanityContent?: SanityHomeLogosContent | null;
}) {
  const artistItems: TickerItem[] = useMemo(() => {
    if (
      Array.isArray(sanityContent?.artistLogos) &&
      sanityContent.artistLogos.length > 0
    ) {
      const mapped: TickerItem[] = [];
      for (let i = 0; i < sanityContent.artistLogos.length; i++) {
        const item = sanityContent.artistLogos[i];
        if (item) {
          mapped.push({
            alt: item.alt || item.name || "Artist Logo",
            src: item.image
              ? urlFor(item.image as Parameters<typeof urlFor>[0]).url()
              : item.src,
          });
        }
      }
      if (mapped.length > 0) return mapped;
    }
    return ARTIST_LOGOS;
  }, [sanityContent?.artistLogos]);

  const pressItems: TickerItem[] = useMemo(() => {
    if (
      Array.isArray(sanityContent?.pressLogos) &&
      sanityContent.pressLogos.length > 0
    ) {
      const mapped: TickerItem[] = [];
      for (let i = 0; i < sanityContent.pressLogos.length; i++) {
        const item = sanityContent.pressLogos[i];
        if (item) {
          mapped.push({
            alt: item.alt || item.name || "Press Logo",
            src: item.image
              ? urlFor(item.image as Parameters<typeof urlFor>[0]).url()
              : item.src,
          });
        }
      }
      if (mapped.length > 0) return mapped;
    }
    return PRESS_LOGOS;
  }, [sanityContent?.pressLogos]);

  return (
    <section
      id="logos"
      aria-label={
        sanityContent?.logosTitle ||
        sanityContent?.logosBadge ||
        "Who We've Played With & Where We've Been Featured"
      }
      className="home-logos-stage relative z-20 flex w-full flex-col items-start text-left"
    >
      <div className="home-logos-tilt">
        <div className="home-logos-row-1 w-full">
          <LogoTicker
            items={artistItems}
            direction="left"
            speedSec={45}
            ariaLabel="Artists 7th Heaven has shared the stage with"
          />
        </div>
        <div className="home-logos-row-2 w-full">
          <LogoTicker
            items={pressItems}
            direction="right"
            speedSec={45}
            ariaLabel="Press publications, networks, and sports teams featuring 7th Heaven"
          />
        </div>
      </div>
    </section>
  );
}
