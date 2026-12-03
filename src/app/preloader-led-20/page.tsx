import type { Metadata } from "next";
import PreloaderLed20Client from "./PreloaderLed20Client";

export const metadata: Metadata = {
  title: "20 Dark-Grain 80s LED Bar Styles | 7th Heaven",
  description:
    "20 dark analog film-grain 80s stylings of the segmented LED soundbar preloader using Nano Banana textures and HTML5 Canvas with live UI controls.",
};

export default function PreloaderLed20Page() {
  return <PreloaderLed20Client />;
}

