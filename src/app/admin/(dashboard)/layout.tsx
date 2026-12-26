import type { ReactNode } from "react";

import { requireBarber } from "@/features/barber/barberAuth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // Every barber page is private. Visitors without an active barber session are sent to sign-in.
  await requireBarber();
  return <div className="min-h-dvh">{children}</div>;
}
