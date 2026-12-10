import type { Metadata, Viewport } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import { Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { getDevAppRoutes } from "@/lib/dev-routes";

const barlowCondensed = Barlow_Condensed({
  weight: ["600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const switzer = localFont({
  src: [
    {
      path: "../../public/fonts/Switzer-Variable.woff2",
      style: "normal",
    },
    {
      path: "../../public/fonts/Switzer-VariableItalic.woff2",
      style: "italic",
    },
  ],
  variable: "--font-switzer",
  display: "swap",
});

const godthem = localFont({
  src: [
    {
      path: "../../public/fonts/godthem-semibold.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/godthem-semibold.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/fonts/godthem-bold.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../public/fonts/godthem-extrabold.otf",
      weight: "800",
      style: "normal",
    },
    {
      path: "../../public/fonts/godthem-extrabold.otf",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-godthem",
  display: "swap",
  preload: true,
});

const magnificient = localFont({
  src: [
    {
      path: "../../public/fonts/magnificient.woff",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-magnificient",
  display: "swap",
  preload: false,
});

const blackRange = localFont({
  src: [
    {
      path: "../../public/fonts/black-range.otf",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-black-range",
  display: "swap",
  // Only used on /brush-poster; don't preload it on every page.
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0912" },
    { media: "(prefers-color-scheme: light)", color: "#0b0912" },
  ],
};

import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import ProgressiveBlur from "@/components/ProgressiveBlur";
import Providers from "@/components/Providers";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/Preloader";
import dynamic from "next/dynamic";
import { TransitionProvider } from "@/context/TransitionContext";

import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

const PageBlur = dynamic(() => import("@/components/TextTransition/PageBlur"));
const DraftModeExtras = dynamic(() => import("@/components/DraftModeExtras"));
const ScrollToTop = dynamic(() => import("@/components/ScrollToTop"));
const PageNav = dynamic(() =>
  import("@/components/PageNav").then((m) => m.PageNav),
);
const ClientOnlyExtras = dynamic(() => import("@/components/ClientOnlyExtras"));
import GlobalBackgroundLayer from "@/components/background/GlobalBackgroundLayer";
const DevPagesNav =
  process.env.NODE_ENV !== "production"
    ? dynamic(() =>
        import("@/components/DevPagesNav").then((m) => m.DevPagesNav),
      )
    : () => null;

import { ThemeProvider } from "@/components/ThemeProvider";
import defaultThemeTokens from "@/data/theme.json";
import { ThemeTokens } from "@/lib/theme-tokens";
import {
  fetchSanity,
  queries,
  getMediaUrl,
  SanitySiteSettings,
} from "@/lib/sanity";

const PRELOAD_SCRIPT_CONTENT = `(function(){try{var p=location.pathname||"";if(sessionStorage.getItem("7h_preloader_seen")==="1"||location.search.indexOf("bypass=true")!==-1||p.indexOf("/studio")===0||p.indexOf("/admin")===0)return;if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.documentElement.classList.add("is-preloading");setTimeout(function(){document.documentElement.classList.remove("is-preloading");},3500);}catch(e){}})();`;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchSanity<SanitySiteSettings>(queries.siteSettings);

  const title =
    settings?.seo?.metaTitle ||
    (settings?.tagline
      ? `7th Heaven — ${settings.tagline}`
      : "7th Heaven — Official Website");

  const rawDescription =
    settings?.seo?.metaDescription ||
    settings?.bioIntro ||
    "Official website of 7th Heaven, Chicago's premier rock band with #1 Billboard hits, 30 Songs in 30 Minutes medley, and 40 years of unforgettable live tours.";

  const description =
    rawDescription.length > 158
      ? rawDescription.slice(0, 155).replace(/\s+\S*$/, "") + "…"
      : rawDescription;

  const ogImageUrl = settings?.seo?.ogImage
    ? getMediaUrl(settings.seo.ogImage, "/opengraph-image")
    : "/opengraph-image";

  const rawSiteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://7thheavenband.com";
  let metadataBase: URL;
  try {
    const isProd =
      process.env.NODE_ENV === "production" ||
      process.env.CONTEXT === "production" ||
      Boolean(process.env.NETLIFY);
    if (
      isProd &&
      (rawSiteUrl.includes("localhost") || rawSiteUrl.includes("127.0.0.1"))
    ) {
      metadataBase = new URL(process.env.URL || "https://7thheavenband.com");
    } else {
      metadataBase = new URL(rawSiteUrl);
    }
  } catch {
    metadataBase = new URL("https://7thheavenband.com");
  }

  return {
    metadataBase,
    // Stop iOS Safari from auto-linking and underlining phone numbers
    formatDetection: { telephone: false },
    alternates: {
      canonical: "./",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    appleWebApp: {
      capable: true,
      title: "7th Heaven",
      statusBarStyle: "black-translucent",
    },
    title,
    description,
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [
        { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      ],
      shortcut: ["/favicon.ico"],
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: "https://7thheavenband.com",
      siteName: "7th Heaven",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: "7th Heaven Logo",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@7thheavenband",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

// MusicGroup Structured Data for Google Rich Results
const BAND_LD = {
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  name: "7th Heaven",
  alternateName: ["7th Heaven Band", "7thHeaven"],
  description:
    "Chart-topping rock band from Chicago, icons of the Midwest music scene for over 40 years with 3 #1 Billboard hits and 7 major radio singles.",
  genre: ["Rock", "Pop Rock", "Hard Rock"],
  foundingDate: "1985",
  foundingLocation: {
    "@type": "Place",
    name: "Chicago, Illinois, USA",
  },
  url: "https://7thheavenband.com",
  logo: "https://7thheavenband.com/icon-512.png",
  image: "https://7thheavenband.com/images/hero/hero-banner.png",
  sameAs: [
    "https://www.facebook.com/7thheavenband",
    "https://twitter.com/7thheavenband",
    "https://www.instagram.com/7thheavenband",
    "https://www.youtube.com/user/7thheavenband",
    "https://music.apple.com/us/artist/7th-heaven/711717089",
  ],
  member: [
    {
      "@type": "Person",
      name: "Adam Heisler",
      jobTitle: "Lead Vocals",
    },
    {
      "@type": "Person",
      name: "Richard Hofherr",
      jobTitle: "Lead Guitars, Vocals, Keys",
    },
    {
      "@type": "Person",
      name: "Frankie Harchut",
      jobTitle: "Drums, Percussion",
    },
    {
      "@type": "Person",
      name: "Nick Cox",
      jobTitle: "Guitars, Vocals, Piano",
    },
    {
      "@type": "Person",
      name: "Mark Kennetz",
      jobTitle: "Bass, Vocals",
    },
  ],
  album: [
    {
      "@type": "MusicAlbum",
      name: "Be Here",
    },
    {
      "@type": "MusicAlbum",
      name: "Luminous",
    },
    {
      "@type": "MusicAlbum",
      name: "Color In Motion",
    },
    {
      "@type": "MusicAlbum",
      name: "Jukebox",
    },
    {
      "@type": "MusicAlbum",
      name: "Next",
    },
    {
      "@type": "MusicAlbum",
      name: "Medley Time",
    },
  ],
  track: [
    {
      "@type": "MusicRecording",
      name: "Ain't That Just Beautiful",
      url: "https://www.youtube.com/watch?v=BzHUNTZ66zY",
      duration: "PT3M35S",
    },
    {
      "@type": "MusicRecording",
      name: "Be Here",
      inAlbum: "Be Here",
    },
    {
      "@type": "MusicRecording",
      name: "Sing",
      inAlbum: "Luminous",
    },
    {
      "@type": "MusicRecording",
      name: "Better This Way",
      inAlbum: "Color In Motion",
    },
    {
      "@type": "MusicRecording",
      name: "30 Songs in 30 Minutes",
      description: "The world-famous medley of 70s and 80s hits.",
    },
  ],
};

// WebSite Structured Data — controls the site name Google shows above results.
// (Google retired the sitelinks search box in 2024, so no SearchAction.)
const WEBSITE_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "7th Heaven",
  alternateName: ["7th Heaven Band", "7thheavenband.com"],
  url: "https://7thheavenband.com",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const devRoutes = process.env.NODE_ENV !== "production" ? getDevAppRoutes() : [];
  return (
    <html
      lang="en"
      className={`dark ${godthem.variable} ${magnificient.variable} ${blackRange.variable} ${barlowCondensed.variable} ${switzer.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preconnect"
          href="https://cdn.sanity.io"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://img.youtube.com" />
        {/* Decides whether the preloader runs, BEFORE anything paints.
         *
         * This has to be a plain inline <script> in <head> rather than a
         * next/script or a React effect. By the time React mounts, the browser
         * has already painted the real page — you would see it for a frame and
         * then get covered by black, which is worse than no preloader at all.
         *
         * It only adds a class. All styling lives in globals.css
         * (html.is-preloading) and all timing lives in Preloader.tsx, so a
         * blocked or failed script degrades to simply not showing the
         * preloader rather than to a stuck black screen. */}
        <Script
          id="preloader-check"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: PRELOAD_SCRIPT_CONTENT,
          }}
        />
        <script
          id="preloader-gate"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=location.pathname||"";if(sessionStorage.getItem("7h_preloader_seen")==="1"||location.search.indexOf("bypass=true")!==-1||matchMedia("(prefers-reduced-motion: reduce)").matches||p.indexOf("/studio")===0||p.indexOf("/admin")===0||p.indexOf("/preloader-editor")===0){document.documentElement.classList.add("skip-preloader");}}catch(e){}})();`,
          }}
        />
        <script
          id="band-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // Escape <,> and & so that </script> sequences in data values
            // cannot break out of the script tag (OWASP JSON-LD injection defense).
            __html: JSON.stringify(BAND_LD)
              .replace(/</g, "\\u003c")
              .replace(/>/g, "\\u003e")
              .replace(/&/g, "\\u0026"),
          }}
        />
        <script
          id="website-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(WEBSITE_LD)
              .replace(/</g, "\\u003c")
              .replace(/>/g, "\\u003e")
              .replace(/&/g, "\\u0026"),
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <Preloader />
        {process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics ga_id={process.env.NEXT_PUBLIC_GA_ID} />
        )}

        {process.env.NODE_ENV !== "production" && (
          <Script
            id="bypass-animations"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
 if (window.location.search.includes('bypass=true')) {
 var style = document.createElement('style');
 style.innerHTML = '* { animation-duration: 0s !important; animation-delay: 0s !important; transition-duration: 0s !important; transition-delay: 0s !important; animation: none !important; transition: none !important; } #curtain-primary, #curtain-accent, .preloader-overlay { display: none !important; } #page-content-wrapper { opacity: 1 !important; transform: none !important; }';
 document.head.appendChild(style);
 }
 `,
            }}
          />
        )}
        <TransitionProvider>
          <ThemeProvider initialTokens={defaultThemeTokens as ThemeTokens}>
            <Providers>
              <ScrollToTop />
              <GlobalBackgroundLayer />
              <SmoothScroll>
                <ProgressiveBlur position="top" />
                <Header />
                <div
                  id="page-content-wrapper"
                  className="relative flex min-h-screen flex-col"
                >
                  {children}
                  <Footer />
                  <Suspense fallback={null}>
                    <DraftModeExtras />
                  </Suspense>
                  <PageNav />
                  <Suspense fallback={null}>
                    <PageBlur />
                  </Suspense>
                  <ClientOnlyExtras />
                  {devRoutes.length > 0 && <DevPagesNav routes={devRoutes} />}
                  <ServiceWorkerRegister />
                </div>
              </SmoothScroll>
            </Providers>
          </ThemeProvider>
        </TransitionProvider>
      </body>
    </html>
  );
}
