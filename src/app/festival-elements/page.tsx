import type { Metadata } from "next";
import FestivalElementsClient from "./FestivalElementsClient";

export const metadata: Metadata = {
  title: "Music Festival Elements & Design System | 7th Heaven",
  description:
    "Nano Banana concert stickers, zine cutouts, animated festival UI elements, and the complete 7th Heaven music festival design system.",
};

export default function FestivalElementsPage() {
  return <FestivalElementsClient />;
}

