import type { Metadata } from "next";
import PreloaderEditorClient from "./PreloaderEditorClient";

export const metadata: Metadata = {
  title: "Preloader Editor | 7th Heaven",
  description:
    "Interactive timeline scrub, transition speed, and visual editor for the site cassette preloader.",
  robots: { index: false, follow: false },
};

export default function PreloaderEditorPage() {
  return <PreloaderEditorClient />;
}
