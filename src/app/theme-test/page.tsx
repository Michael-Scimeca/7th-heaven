import type { Metadata } from "next";
import ThemeTestClient from "./ThemeTestClient";

export const metadata: Metadata = {
  title: "Color Theme Test — 7th Heaven",
  description:
    "Interactive 7th Heaven site color theme test featuring Crimson Light, Midnight Blue Medium, Yellow Green Darker, Purple Darker, Vivid Violet, and Forest Green Pure over a live WebGL2 canvas gradient.",
  robots: { index: false, follow: false },
};

export default function ThemeTestPage() {
  return <ThemeTestClient />;
}
