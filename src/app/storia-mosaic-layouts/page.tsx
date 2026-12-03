import type { Metadata } from "next";
import StoriaMosaicLabClient from "@/components/media/storia/mosaicLab/StoriaMosaicLabClient";

export const metadata: Metadata = {
  title: "Storia Mosaic Layouts — 7th Heaven",
  robots: { index: false, follow: false },
};

export default function StoriaMosaicLayoutsPage() {
  return <StoriaMosaicLabClient />;
}

