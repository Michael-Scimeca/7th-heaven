import type { Metadata } from "next";
import DesignSystemClient from "./DesignSystemClient";

export const metadata: Metadata = {
  title: "Design System Styling Library | 7th Heaven",
  description:
    "Comprehensive 7th Heaven design system library combining tokens, 5 fonts, 9 impasto brush lockups, 12 kinetic bar titles, glitch/brick/duotone blocks, video knockouts, grunge tape, and production UI components.",
};

export default function DesignSystemPage() {
  return <DesignSystemClient />;
}

