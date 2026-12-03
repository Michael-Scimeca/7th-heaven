import type { Metadata } from "next";
import PreloaderSoundbarsClient from "./PreloaderSoundbarsClient";

export const metadata: Metadata = {
  title: "20 Soundbar Preloader Styles | 7th Heaven",
  description:
    "20 full-bleed 80s soundbar and equalizer styles behind the 7th Heaven cassette preloader with live color, gradient, blur, opacity, and column controls.",
};

export default function PreloaderSoundbars20Page() {
  return <PreloaderSoundbarsClient />;
}

