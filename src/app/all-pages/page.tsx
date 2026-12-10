import type { Metadata } from "next";
import { getDevAppRoutes } from "@/lib/dev-routes";
import { AllPagesWallClient } from "./AllPagesWallClient";

export const metadata: Metadata = {
  title: "All Pages Live Visual Wall | 7th Heaven",
  description: "Live visual preview wall of every static page on the 7th Heaven site.",
};

export default function AllPagesPage() {
  const routes = getDevAppRoutes().filter((r) => !r.isDynamic && r.path !== "/all-pages");
  return <AllPagesWallClient routes={routes} />;
}

