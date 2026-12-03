import type { Metadata } from "next";
import PrismGradientClient from "./PrismGradientClient";

export const metadata: Metadata = {
  title: "Prism Canvas Gradient Background — 7th Heaven",
  description:
    "Interactive WebGL2 & Canvas 2D organic prism mesh gradient background featuring cobalt-cyan canopy, solar amber-gold core, coral ribbon, and hot magenta bloom.",
  robots: { index: false, follow: false },
};

export default function PrismGradientPage() {
  return <PrismGradientClient />;
}
