import type { Metadata } from "next";
import KaishouBrushDemoClient from "./KaishouBrushDemoClient";

export const metadata: Metadata = {
  title: "Kaishou Brush-In Canvas — 8 Concepts | 7th Heaven",
  description:
    "Eight HTML5 2D Canvas calligraphy brush-in reveal animations for the Kaishou 7th Heaven wordmark behind the 80s cassette preloader.",
};

export default function KaishouBrushDemoPage() {
  return <KaishouBrushDemoClient />;
}

