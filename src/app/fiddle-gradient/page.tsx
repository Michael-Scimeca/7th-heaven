import type { Metadata } from "next";
import FiddleGradientClient from "./FiddleGradientClient";

export const metadata: Metadata = {
  title: "Fiddle.Digital Canvas Gradient Background — 7th Heaven",
  description:
    "Exact WebGL2 canvas gradient background recreation from exp.fiddle.digital featuring the elliptical horizon oval, LiquidGlass refractive lens pass, and 4-color Prismatic Aura Carve orbital blob frame.",
  robots: { index: false, follow: false },
};

export default function FiddleGradientPage() {
  return <FiddleGradientClient />;
}

