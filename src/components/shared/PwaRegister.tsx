"use client";

import { useEffect } from "react";

/** Registers the service worker so the site can be installed and loads fast on repeat visits. */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) {
      return;
    }
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Installation is optional. The site works normally without the service worker.
    });
  }, []);

  return null;
}
