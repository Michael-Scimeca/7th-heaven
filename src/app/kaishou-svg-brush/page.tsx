import type { Metadata } from "next";
import KaishouSvgBrushClient from "./KaishouSvgBrushClient";

export const metadata: Metadata = {
  title: "Kaishou SVG Brush-On — 10 Canvas Setups | 7th Heaven",
  description:
    "Ten canvas setups that paint the Kaishou 7th Heaven wordmark stroke by stroke from SVG outlines and brush centerlines.",
  robots: { index: false, follow: false },
};

export default function KaishouSvgBrushPage() {
  return <KaishouSvgBrushClient />;
}
