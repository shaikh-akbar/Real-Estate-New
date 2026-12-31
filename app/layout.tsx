import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Newsreader } from "next/font/google";
import { brand } from "@/lib/content";
import "./globals.css";

const display = Newsreader({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz"],
});

const text = Hanken_Grotesk({
  variable: "--font-text",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${brand.name} ${brand.suffix} | Walk through your next home`,
  description: "Walk through the house from your screen, room by room, then come and see it in person.",
};

export const viewport: Viewport = { themeColor: "#1c1424" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
        <noscript>
          <style>{`.curtain{display:none}`}</style>
        </noscript>
      </body>
    </html>
  );
}
