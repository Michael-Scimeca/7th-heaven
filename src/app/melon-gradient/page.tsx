import type { Metadata } from "next";
import MelonGradientClient from "./MelonGradientClient";

export const metadata: Metadata = {
  title: "Melon Studio Background Gradient Setup — 7th Heaven",
  description:
    "Exact recreation of the melon.studio WebGL2 bounded sine-wave grain gradient, color-dodge/darken SVG blend masks, and Oklab scroll tone transitions.",
  robots: { index: false, follow: false },
};

export default function MelonGradientPage() {
  return <MelonGradientClient />;
}

