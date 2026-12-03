import type { Metadata } from "next";
import CassetteDropdownsClient from "./CassetteDropdownsClient";

export const metadata: Metadata = {
  title: "80s Cassette Filter Bar Styles | 7th Heaven",
  description:
    "Interactive gallery of 8 retro 1980s music cassette and tape-deck styles for the 7th Heaven tour filter controls.",
};

export default function CassetteDropdownsPage() {
  return <CassetteDropdownsClient />;
}

