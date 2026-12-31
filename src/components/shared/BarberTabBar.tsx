"use client";

import { CalendarClock, ClipboardList } from "lucide-react";

import { MobileTabBar, type TabItem } from "./MobileTabBar";

const BARBER_TABS: readonly TabItem[] = [
  { href: "/admin", label: "Bookings", icon: ClipboardList },
  { href: "/admin/schedule", label: "Schedule", icon: CalendarClock },
];

/** Barber tabs on phones. */
export function BarberTabBar() {
  return <MobileTabBar label="Barber navigation" items={BARBER_TABS} />;
}
