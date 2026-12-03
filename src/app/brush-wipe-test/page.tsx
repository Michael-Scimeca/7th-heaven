import type { Metadata } from "next";
import BrushWipeTestClient from "./BrushWipeTestClient";

export const metadata: Metadata = {
  title: "Brush Wipe Tuner | 7th Heaven",
  description:
    "Test page for the brush wipe page transition: a coloured spiky tip with a trail behind it, with full control over timing, shape and colour.",
  robots: { index: false, follow: false },
};

export default function BrushWipeTestPage() {
  return <BrushWipeTestClient />;
}
