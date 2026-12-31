import type { MetadataRoute } from "next";

import { SHOP_NAME } from "@/config/shop";

/** Web app manifest. Lets customers and barbers install the site to their home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SHOP_NAME} · Book & track your queue`,
    short_name: SHOP_NAME,
    description: "Book a time slot, get your live queue number, and get notified the moment you're next.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0b0b0d",
    theme_color: "#0b0b0d",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
