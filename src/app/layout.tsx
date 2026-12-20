import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: `${site.name} — ${site.positioning}`,
  description: site.description,
  openGraph: {
    title: `${site.name} — ${site.positioning}`,
    description: site.description,
    url: site.url,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.positioning}`,
    description: site.description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Preload the display fonts used above the fold.
  for (const f of ["league-gothic-latin-400-normal", "anton-latin-400-normal"]) {
    preload(`/fonts/${f}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }

  return (
    <html lang="en">
      <body>
        <noscript>
          <style>{`.rv{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <div id="app">{children}</div>
      </body>
    </html>
  );
}
