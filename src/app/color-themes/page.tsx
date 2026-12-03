import type { Metadata } from "next";
import ColorThemesClient from "./ColorThemesClient";

export const metadata: Metadata = {
  title: "Color Theme Design Systems | 7th Heaven",
  description:
    "Interactive design system studio comparing five Dark Purple, Black & White color themes on live 7th Heaven UI components.",
};

export default function ColorThemesPage() {
  return <ColorThemesClient />;
}

