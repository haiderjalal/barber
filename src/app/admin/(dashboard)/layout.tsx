import type { ReactNode } from "react";

import { BarberTabBar } from "@/components/shared/BarberTabBar";
import { requireBarber } from "@/features/barber/barberAuth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // Every barber page is private. Visitors without an active barber session are sent to sign-in.
  await requireBarber();
  return (
    <div className="min-h-dvh pb-24 md:pb-0">
      {children}
      <BarberTabBar />
    </div>
  );
}
