"use client";

import { useEffect, useState } from "react";

import type { ApiResponse } from "@/lib/result";

interface PollingState<T> {
  data: T;
  /** True after a failed refresh. The last good data is kept on screen. */
  isStale: boolean;
}

/** Fetches a JSON API endpoint on an interval. Keeps the last good data if a request fails. */
export function usePolling<T>(url: string, initialData: T, intervalMs: number): PollingState<T> {
  const [data, setData] = useState<T>(initialData);
  const [isStale, setIsStale] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    async function refresh(): Promise<void> {
      try {
        const response = await fetch(url, { cache: "no-store" });
        const body = (await response.json()) as ApiResponse<T>;
        if (!response.ok || !body.success) {
          throw new Error(`Request to ${url} failed`);
        }
        if (!isCancelled) {
          setData(body.data);
          setIsStale(false);
        }
      } catch {
        if (!isCancelled) {
          setIsStale(true);
        }
      }
    }

    const timer = window.setInterval(() => {
      void refresh();
    }, intervalMs);

    return () => {
      isCancelled = true;
      window.clearInterval(timer);
    };
  }, [url, intervalMs]);

  return { data, isStale };
}
