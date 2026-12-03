import type { Metadata } from "next";
import nextDynamic from "next/dynamic";
import { fetchPageContent } from "@/lib/sanity";

const HomeNewsSection = nextDynamic(() => import("@/components/HomeNewsSection"));

export const metadata: Metadata = {
  title: "Latest Band News | 7th Heaven",
  description:
    "Official 7th Heaven announcements, tour updates, new music releases, and exclusive band stories.",
  alternates: { canonical: "https://7thheavenband.com/news" },
};

export const revalidate = 60;

export default async function NewsPage() {
  const sanityContent = await fetchPageContent("home");

  return (
    <main id="news-page" className="page-container relative min-h-screen">
      <HomeNewsSection sanityContent={sanityContent} headingLevel="h1" />
    </main>
  );
}
