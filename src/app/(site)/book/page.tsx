import type { Metadata } from "next";

import { SERVICES, getShopTimeZone } from "@/config/shop";
import { listActiveBarbers } from "@/features/barber/barberRepository";
import { getBookableDates } from "@/features/booking/availability";
import { BookingWizard } from "@/features/booking/components/BookingWizard";
import { getShopNow } from "@/lib/time";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book a slot",
  description: "Choose a service, a barber, a day and a time, then get your live queue number.",
};

export default async function BookPage() {
  const today = getShopNow(getShopTimeZone()).date;
  const barbers = await listActiveBarbers();

  return (
    <main className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <header className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-gold">Book your visit</p>
        <h1 className="mt-4 font-display text-4xl text-cream sm:text-5xl">Reserve your chair in five steps</h1>
      </header>

      <BookingWizard services={SERVICES} barbers={barbers} dates={getBookableDates(today)} />
    </main>
  );
}
