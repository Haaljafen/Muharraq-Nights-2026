import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

// "DIN Arabic" is listed first in the font stack (globals.css); this is the free fallback.
const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ليالي المحرّق 2026 · Muharraq Nights 2026 – Tick list",
  description: "Tick off the places you've visited at Muharraq Nights 2026 (1–30 December, Muharraq, Bahrain).",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#324BB2",
};

// The page is pre-rendered in Arabic. Before first paint, apply ?lang=en|ar or the saved
// choice; if that's English, hide the body until React has switched the text (max 1.5s).
const langScript = `(function(){try{var q=new URLSearchParams(location.search).get("lang");var l=q==="en"||q==="ar"?q:localStorage.getItem("mn26.lang");if(l==="en"){var h=document.documentElement;h.lang="en";h.dir="ltr";h.setAttribute("data-lang-pending","");setTimeout(function(){h.removeAttribute("data-lang-pending")},1500)}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={plex.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
      </head>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
