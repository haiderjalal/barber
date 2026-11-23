import type { ReactNode } from "react";

import { requireOwner } from "@/lib/auth/ownerSession";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // Every dashboard page is owner-only. Unauthenticated visitors are redirected to sign-in.
  await requireOwner();
  return <div className="min-h-dvh">{children}</div>;
}
