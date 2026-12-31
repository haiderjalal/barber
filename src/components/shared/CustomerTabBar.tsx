"use client";

import { CalendarPlus, House, Ticket } from "lucide-react";
import { useSyncExternalStore } from "react";

import { readLastBookingId } from "@/lib/pwa/lastBooking";

import { MobileTabBar, type TabItem } from "./MobileTabBar";

/** Browser storage is read on the client only. The server renders the tabs without "My ticket". */
function subscribeToStorage(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

/** Customer tabs on phones. "My ticket" appears once this device has a booking. */
export function CustomerTabBar() {
  const lastBookingId = useSyncExternalStore(subscribeToStorage, readLastBookingId, () => null);

  const items: TabItem[] = [
    { href: "/", label: "Home", icon: House },
    { href: "/book", label: "Book", icon: CalendarPlus },
  ];
  if (lastBookingId) {
    items.push({
      href: `/queue/${lastBookingId}`,
      label: "My ticket",
      icon: Ticket,
      matchPrefix: "/queue/",
    });
  }

  return <MobileTabBar label="Customer navigation" items={items} />;
}
