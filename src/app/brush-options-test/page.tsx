import type { Metadata } from "next";
import BrushOptionsTestClient from "./BrushOptionsTestClient";

export const metadata: Metadata = {
  title: "Three-Swipe Brush Transition Test | 7th Heaven",
  description:
    "Test page for the three-swipe brush wipe: yellow, purple and black swipes that cover the page as a preloader exit and a page transition.",
  robots: { index: false, follow: false },
};

export default function BrushOptionsTestPage() {
  return <BrushOptionsTestClient />;
}
