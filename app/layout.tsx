import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/shared/Header";
import { SmoothScroll } from "@/components/shared/SmoothScroll";
import { profile } from "@/content/profile";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-face-display",
  weight: ["600", "700"],
});

const body = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-face-body",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-face-mono",
  weight: ["400", "500"],
});

/**
 * Canonical origin for metadata and Open Graph URLs.
 * Set NEXT_PUBLIC_SITE_URL only for a custom domain — on Vercel the production
 * URL is derived automatically, so this stays correct whatever the project is
 * named, and a stale hardcoded domain can't leak into OG tags.
 */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
const description =
  "Software engineer building the interfaces AI products need: screens to launch an agent run, watch it stream, and review what it produced before it ships.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${profile.name} — ${profile.role}`,
    template: `%s — ${profile.name}`,
  },
  description,
  openGraph: {
    title: `${profile.name} — ${profile.role}`,
    description,
    url: siteUrl,
    siteName: profile.name,
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#edeff1",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline script below adds `js` to this
    // element before hydration, which React would otherwise flag as a
    // className mismatch.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <head>
        {/*
          Marks the document as JS-capable before first paint so pre-animation
          states only ever apply where a timeline can actually resolve them.
          Without JS the class never lands and the page renders complete.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
      </head>
      <body className="antialiased">
        <a
          href="#main"
          className="sr-only rounded-none focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:z-50 focus-visible:bg-ink focus-visible:px-3 focus-visible:py-2 focus-visible:font-mono focus-visible:text-xs focus-visible:text-paper"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <Header />
        {children}
      </body>
    </html>
  );
}
