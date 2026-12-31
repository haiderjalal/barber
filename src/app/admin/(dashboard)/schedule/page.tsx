import type { Metadata } from "next";
import Link from "next/link";

import { getShopTimeZone, SERVICES } from "@/config/shop";
import { buttonClasses } from "@/components/ui/Button";
import { getDaySchedule } from "@/features/admin/adminService";
import { DateStrip } from "@/features/admin/components/DateStrip";
import { ScheduleSlotGrid } from "@/features/admin/components/ScheduleSlotGrid";
import { requireBarber } from "@/features/barber/barberAuth";
import { getBookableDates } from "@/features/booking/availability";
import { formatDisplayDate, getShopNow, isCalendarDate } from "@/lib/time";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My schedule",
  robots: { index: false, follow: false },
};

interface SchedulePageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function SchedulePage({ searchParams }: SchedulePageProps) {
  const barber = await requireBarber();
  const params = await searchParams;
  const today = getShopNow(getShopTimeZone()).date;
  const bookableDates = getBookableDates(today);
  const selectedDate = params.date && isCalendarDate(params.date) && bookableDates.includes(params.date)
    ? params.date
    : today;
  const schedule = await getDaySchedule(barber.id, selectedDate);

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-5 py-10">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-gold">{barber.displayName}&apos;s schedule</p>
          <h1 className="mt-2 font-display text-4xl text-cream sm:text-5xl">{formatDisplayDate(selectedDate)}</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Blocked slots are hidden from customers. Use Walk-in to add someone who arrives without a booking.
          </p>
        </div>
        <Link href="/admin" className={buttonClasses({ variant: "secondary", size: "sm" })}>
          Back to bookings
        </Link>
      </header>

      <DateStrip
        basePath="/admin/schedule"
        dates={bookableDates}
        selectedDate={selectedDate}
        today={today}
        pendingByDate={{}}
      />

      <ScheduleSlotGrid
        date={selectedDate}
        slots={schedule.slots}
        closedStartTimes={schedule.closedStartTimes}
        startedStartTimes={schedule.startedStartTimes}
        services={SERVICES}
      />

      <p className="text-sm text-muted">
        Opening hours and slot length are set in the shop configuration. Your schedule only blocks or frees existing slots.
      </p>
    </main>
  );
}

