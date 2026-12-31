import type { Metadata } from "next";
import Link from "next/link";

import { getShopTimeZone } from "@/config/shop";
import { AutoRefresh } from "@/components/shared/AutoRefresh";
import { Button, buttonClasses } from "@/components/ui/Button";
import { logoutAction } from "@/features/admin/actions";
import { getDayDashboard, getPendingCountsByDate } from "@/features/admin/adminService";
import { BookingList } from "@/features/admin/components/BookingList";
import { DateStrip } from "@/features/admin/components/DateStrip";
import { NowServingPanel } from "@/features/admin/components/NowServingPanel";
import { StatsGrid } from "@/features/admin/components/StatsGrid";
import { StatusFilter, parseStatusFilter, type StatusFilterValue } from "@/features/admin/components/StatusFilter";
import { requireBarber } from "@/features/barber/barberAuth";
import type { Booking } from "@/features/booking/types";
import type { StatusCounts } from "@/features/queue/queueRules";
import { addDays, formatDisplayDate, getShopNow, isCalendarDate } from "@/lib/time";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  // The root layout's title template adds the shop name.
  title: "Barber dashboard",
  robots: { index: false, follow: false },
};

interface DashboardPageProps {
  searchParams: Promise<{ date?: string; status?: string }>;
}

/** Yesterday through five days ahead, so the barber can review and plan. */
function getDashboardDates(today: string): string[] {
  return Array.from({ length: 7 }, (_, index) => addDays(today, index - 1));
}

function buildFilterTotals(bookings: readonly Booking[], counts: StatusCounts): Record<StatusFilterValue, number> {
  return {
    all: bookings.length,
    waiting: counts.waiting,
    serving: counts.serving,
    completed: counts.completed,
    no_show: counts.no_show,
    cancelled: counts.cancelled,
  };
}

export default async function AdminDashboardPage({ searchParams }: DashboardPageProps) {
  const barber = await requireBarber();
  const params = await searchParams;
  const today = getShopNow(getShopTimeZone()).date;
  const selectedDate = params.date && isCalendarDate(params.date) ? params.date : today;
  const statusFilter = parseStatusFilter(params.status);
  const dates = getDashboardDates(today);

  const [dashboard, pendingByDate] = await Promise.all([
    getDayDashboard(barber.id, selectedDate),
    getPendingCountsByDate(barber.id, dates),
  ]);

  const visibleBookings =
    statusFilter === "all" ? dashboard.bookings : dashboard.bookings.filter((booking) => booking.status === statusFilter);

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-5 py-10">
      <AutoRefresh intervalMs={5000} />

      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-gold">{barber.displayName}&apos;s queue</p>
          <h1 className="mt-2 font-display text-4xl text-cream sm:text-5xl">{formatDisplayDate(selectedDate)}</h1>
          <p className="mt-2 text-sm text-muted">
            {dashboard.bookings.length} {dashboard.bookings.length === 1 ? "booking" : "bookings"} · updates every 5 seconds
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="hidden md:block">
            <Link href="/admin/schedule" className={buttonClasses({ variant: "secondary", size: "sm" })}>
              My schedule
            </Link>
          </div>
          <Link href="/" className={buttonClasses({ variant: "ghost", size: "sm" })}>
            View site
          </Link>
          <form action={logoutAction}>
            <Button type="submit" variant="ghost" size="sm">
              Sign out
            </Button>
          </form>
        </div>
      </header>

      <DateStrip dates={dates} selectedDate={selectedDate} today={today} pendingByDate={pendingByDate} />

      <StatsGrid counts={dashboard.counts} />

      <NowServingPanel
        date={selectedDate}
        nowServing={dashboard.nowServing}
        nextWaiting={dashboard.nextWaiting}
        waitingCount={dashboard.counts.waiting}
      />

      <section aria-labelledby="bookings-title" className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="bookings-title" className="font-display text-2xl text-cream">
            My bookings
          </h2>
          <StatusFilter
            date={selectedDate}
            active={statusFilter}
            totals={buildFilterTotals(dashboard.bookings, dashboard.counts)}
          />
        </div>
        <BookingList bookings={visibleBookings} />
      </section>
    </main>
  );
}
