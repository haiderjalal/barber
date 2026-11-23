import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { BarberPole } from "@/components/shared/BarberPole";
import { LoginForm } from "@/features/admin/components/LoginForm";
import { isOwnerSignedIn } from "@/lib/auth/ownerSession";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await isOwnerSignedIn()) {
    redirect("/admin");
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <div className="mb-10 flex flex-col items-center text-center">
          <BarberPole className="mb-6 h-28 w-8" />
          <h1 className="font-display text-4xl text-cream">Owner sign in</h1>
          <p className="mt-2 text-muted">Manage bookings and the live queue.</p>
        </div>

        <div className="surface-glass rounded-3xl p-8 shadow-2xl shadow-black/40">
          <LoginForm />
        </div>

        <Link href="/" className="mt-8 block text-center text-sm text-muted transition-colors hover:text-cream">
          ← Back to the website
        </Link>
      </div>
    </main>
  );
}
