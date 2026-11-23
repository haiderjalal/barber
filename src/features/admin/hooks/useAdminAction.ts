"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import type { Result } from "@/lib/result";

/** Runs an owner server action, shows its error message, and refreshes the dashboard on success. */
export function useAdminAction() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function run(action: () => Promise<Result<unknown>>): void {
    setErrorMessage(null);
    startTransition(async () => {
      const result = await action();
      if (!result.success) {
        setErrorMessage(result.message);
        return;
      }
      router.refresh();
    });
  }

  return { run, isPending, errorMessage };
}
