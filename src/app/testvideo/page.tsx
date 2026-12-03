import type { Metadata } from "next";
import TestVideoClient from "./TestVideoClient";

export const metadata: Metadata = {
  title: "Media Wall Test | 7th Heaven",
  description: "Internal test of a bento media wall with a full-screen video player.",
  robots: { index: false, follow: false },
};

export default function TestVideoPage() {
  return <TestVideoClient />;
}
