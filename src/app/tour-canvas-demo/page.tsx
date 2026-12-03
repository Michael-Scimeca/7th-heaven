import type { Metadata } from "next";
import TourCanvasDemoClient from "./TourCanvasDemoClient";

export const metadata: Metadata = {
  title: "Upcoming Tour Dates — 10 Canvas Concepts | 7th Heaven",
  description:
    "Interactive gallery of 10 HTML5 Canvas visualizations for the 7th Heaven upcoming tour dates map.",
};

export default function TourCanvasDemoPage() {
  return <TourCanvasDemoClient />;
}

