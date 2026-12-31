import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import type { ReactNode } from "react";

import { Providers } from "@/components/shared/Providers";
import { PwaRegister } from "@/components/shared/PwaRegister";
import { SHOP_NAME } from "@/config/shop";

import "./globals.css";

const displayFont = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display-family",
  display: "swap",
});

const bodyFont = Inter({
  subsets: ["latin"],
  variable: "--font-body-family",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SHOP_NAME} · Book & track your queue`,
    template: `%s · ${SHOP_NAME}`,
  },
  description: "Book a time slot, get your live queue number, and get notified the moment you're next.",
  applicationName: SHOP_NAME,
  appleWebApp: {
    capable: true,
    title: SHOP_NAME,
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0d",
  width: "device-width",
  initialScale: 1,
  // Lets the layout use the full screen on notched phones. Safe-area padding keeps content clear of the edges.
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body className="min-h-dvh antialiased">
        <Providers>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(214,162,74,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(184,56,47,0.1),transparent_45%)]"
          />
          {children}
          <PwaRegister />
        </Providers>
      </body>
    </html>
  );
}
