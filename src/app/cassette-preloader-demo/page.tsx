import type { Metadata } from "next";
import CassettePreloaderDemoClient from "./CassettePreloaderDemoClient";

export const metadata: Metadata = {
  title: "80s Cassette Preloader — 10 Canvas 2D Versions | 7th Heaven",
  description:
    "Ten interactive HTML5 2D Canvas glide-in preloader animations built around the Kaishou 7th Heaven backdrop and 80s cassette tape.",
};

export default function CassettePreloaderDemoPage() {
  return <CassettePreloaderDemoClient />;
}

