import type { Metadata } from "next";
import CassetteDeck from "@/components/cassette/CassetteDeck";

export const metadata: Metadata = {
  title: "Cassette Deck Test | 7th Heaven",
  robots: { index: false, follow: false },
};

export default function CassetteDeckTestPage() {
  return (
    <main className="site-container flex min-h-screen flex-col items-center gap-8 pt-28 pb-28">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="cas-eyebrow">Test page</span>
        <h1>Cassette deck</h1>
        <p className="max-w-xl text-[#f6f3fc]/75">
          Press Play. The reels spin while a song plays and the tape moves from the left
          reel to the right.
        </p>
      </div>
      <div style={{ width: "min(100%, 640px)" }} className="[&_.cas-deck]:w-full">
        <CassetteDeck />
      </div>
    </main>
  );
}
