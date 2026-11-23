"use client";

import { Button } from "@/components/ui/Button";

interface ErrorPageProps {
  reset: () => void;
}

/** Friendly fallback for unexpected failures. Never shows internal error details. */
export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <p className="font-display text-5xl text-danger">Something went wrong</p>
      <p className="mt-4 max-w-md text-muted">
        We couldn&apos;t load this page. Please try again. If the problem continues, contact the shop.
      </p>
      <Button size="lg" className="mt-10" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
