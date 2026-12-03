import type { Metadata } from "next";
import Preloader80sClient from "./Preloader80sClient";

export const metadata: Metadata = {
  title: "20 80s Preloader Versions | 7th Heaven",
  description:
    "20 live HTML5 Canvas + Nano Banana 80s cassette preloader enhancements you can inspect in grid view or launch full-screen.",
};

export default function Preloader80s20Page() {
  return <Preloader80sClient />;
}

