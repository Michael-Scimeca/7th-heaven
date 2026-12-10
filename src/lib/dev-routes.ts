import fs from "node:fs";
import path from "node:path";

export type DevRouteGroup =
  | "Frontend"
  | "Live & Crew"
  | "Admin"
  | "Backend & Tools"
  | "Design & UI"
  | "Tests & Previews";

export const DEV_ROUTE_GROUPS: DevRouteGroup[] = [
  "Frontend",
  "Live & Crew",
  "Admin",
  "Backend & Tools",
  "Design & UI",
  "Tests & Previews",
];

export interface DevRoute {
  path: string;
  label: string;
  group: DevRouteGroup;
  isDynamic: boolean;
}

const DESIGN_PATHS = new Set(["/ui-kit", "/festival-elements", "/site-identity"]);

const ADMIN_ROOTS = new Set(["admin", "crm", "studio"]);

const BACKEND_ROOTS = new Set([
  "planner",
  "payment",
  "notifications",
  "push-updates",
  "qr",
  "claim",
  "all-pages",
]);

const BACKEND_EXACT = new Set(["/cruise/dashboard", "/cruise/verify"]);

const FRONTEND_ROOTS = new Set([
  "",
  "book",
  "contact",
  "cruise",
  "fan-media",
  "fans",
  "faq",
  "media",
  "media-v2",
  "media-reel",
  "merch",
  "news",
  "rock-and-roll-kids",
  "rrk",
  "7hrrk",
  "shows",
  "video",
  "privacy",
  "terms",
  "returns",
  "offline",
  "sitemap",
  "work",
]);

function classifyGroup(routePath: string): DevRouteGroup {
  if (DESIGN_PATHS.has(routePath)) return "Design & UI";
  if (BACKEND_EXACT.has(routePath)) return "Backend & Tools";

  const first = routePath.replace(/^\//, "").split("/")[0] || "";

  if (ADMIN_ROOTS.has(first)) return "Admin";
  if (BACKEND_ROOTS.has(first)) return "Backend & Tools";
  if (first === "live" || first === "crew" || first.startsWith("crew-")) {
    return "Live & Crew";
  }

  // Catch test/preview/version sub-routes under frontend folders
  if (
    routePath.includes("test") ||
    routePath.includes("preview") ||
    routePath.includes("demo") ||
    routePath.includes("/version") ||
    routePath.includes("/[version]") ||
    first === "hambuger" ||
    first === "hamburger-waves" ||
    first === "tbwa-effect"
  ) {
    return "Tests & Previews";
  }

  if (FRONTEND_ROOTS.has(first)) return "Frontend";
  return "Tests & Previews";
}

function toLabel(routePath: string): string {
  if (routePath === "/") return "Home";
  return routePath
    .replace(/^\//, "")
    .split("/")
    .map((seg) =>
      seg.startsWith("[")
        ? seg
        : seg
            .split(/[-_]/g)
            .filter(Boolean)
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" "),
    )
    .join(" / ");
}

function walkAppDir(dir: string, segments: string[], out: DevRoute[]) {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "api" || entry.name.startsWith("_") || entry.name.startsWith(".")) {
        continue;
      }
      const nextSegments =
        entry.name.startsWith("(") && entry.name.endsWith(")")
          ? segments
          : [...segments, entry.name];
      walkAppDir(full, nextSegments, out);
    } else if (entry.isFile() && /^page\.(tsx|ts|jsx|js)$/.test(entry.name)) {
      try {
        if (fs.statSync(full).size === 0) continue;
      } catch {
        continue;
      }
      const routePath = segments.length === 0 ? "/" : `/${segments.join("/")}`;
      out.push({
        path: routePath,
        label: toLabel(routePath),
        group: classifyGroup(routePath),
        isDynamic: routePath.includes("["),
      });
    }
  }
}

let cachedRoutes: { routes: DevRoute[]; expiresAt: number } | null = null;

export function getDevAppRoutes(): DevRoute[] {
  const now = Date.now();
  if (cachedRoutes && now < cachedRoutes.expiresAt) {
    return cachedRoutes.routes;
  }
  const appDir = path.join(process.cwd(), "src", "app");
  const routes: DevRoute[] = [];
  walkAppDir(appDir, [], routes);
  routes.sort((a, b) => {
    if (a.path === "/") return -1;
    if (b.path === "/") return 1;
    return a.path.localeCompare(b.path);
  });
  cachedRoutes = { routes, expiresAt: now + 30_000 };
  return routes;
}
