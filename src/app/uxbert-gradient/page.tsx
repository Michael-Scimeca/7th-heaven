import type { Metadata } from "next";
import UxbertGradientClient from "./UxbertGradientClient";

export const metadata: Metadata = {
  title: "UXBERT Articles Mesh Gradient Test | 7th Heaven",
  description:
    "Exact WebGL 3D Simplex Noise Deformed Mesh Gradient background extracted from https://uxbert.com/en/articles.",
};

export default function UxbertGradientPage() {
  return <UxbertGradientClient />;
}

