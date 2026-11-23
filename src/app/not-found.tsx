import Link from "next/link";

import { buttonClasses } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <p className="font-display text-7xl text-gold">404</p>
      <h1 className="mt-4 font-display text-3xl text-cream">We couldn&apos;t find that page</h1>
      <p className="mt-3 max-w-md text-muted">The link may be out of date. Head back and reserve a new slot.</p>
      <Link href="/" className={buttonClasses({ size: "lg", className: "mt-10" })}>
        Back to home
      </Link>
    </main>
  );
}
