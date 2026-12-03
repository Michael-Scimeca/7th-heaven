import type { Metadata } from "next";
import SiteIdentityClient from "./SiteIdentityClient";

export const metadata: Metadata = {
  title: "Site Identity & Component System — 7th Heaven",
  description:
    "Official site identity, brand architecture, unified single-text-size button and link components, fluid typography, and Violet Nocturne color tokens for 7th Heaven.",
  robots: { index: false, follow: false },
};

export default function SiteIdentityPage() {
  return <SiteIdentityClient />;
}

