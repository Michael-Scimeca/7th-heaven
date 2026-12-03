import type { Metadata } from "next";
import PreloaderTestClient from "./PreloaderTestClient";

export const metadata: Metadata = {
  title: "Live Preloader Test | 7th Heaven",
  description:
    "Full-screen live test bench for the 7th Heaven 80s cassette preloader with playback speed, timeline scrubbing, and full-viewport reveal testing.",
};

export default function PreloaderTestPage() {
  return <PreloaderTestClient />;
}

