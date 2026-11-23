import "server-only";

import { listBookingsForDate, listBookingsForDates, mutateBookings } from "@/features/booking/bookingRepository";
import type { Booking } from "@/features/booking/types";
import {
  countByStatus,
  planCallBooking,
  planCallNext,
  planOwnerStatusChange,
  sortForDashboard,
  type OwnerStatusChange,
  type StatusCounts,
} from "@/features/queue/queueRules";
import type { Result } from "@/lib/result";

export interface DayDashboard {
  date: string;
  bookings: Booking[];
  counts: StatusCounts;
  nowServing: Booking | null;
  nextWaiting: Booking | null;
}

export async function getDayDashboard(date: string): Promise<DayDashboard> {
  const bookings = sortForDashboard(await listBookingsForDate(date));

  return {
    date,
    bookings,
    counts: countByStatus(bookings),
    nowServing: bookings.find((booking) => booking.status === "serving") ?? null,
    nextWaiting: bookings.find((booking) => booking.status === "waiting") ?? null,
  };
}

/** Number of people still to be served (waiting or being served) for each date. */
export async function getPendingCountsByDate(dates: readonly string[]): Promise<Record<string, number>> {
  const bookings = await listBookingsForDates(dates);
  const counts: Record<string, number> = Object.fromEntries(dates.map((date) => [date, 0]));

  for (const booking of bookings) {
    if (booking.status === "waiting" || booking.status === "serving") {
      counts[booking.date] = (counts[booking.date] ?? 0) + 1;
    }
  }
  return counts;
}

export async function callNextBooking(date: string): Promise<Result<Booking>> {
  const nowIso = new Date().toISOString();
  return mutateBookings((bookings) => planCallNext(bookings, date, nowIso));
}

export async function callBooking(bookingId: string): Promise<Result<Booking>> {
  const nowIso = new Date().toISOString();
  return mutateBookings((bookings) => planCallBooking(bookings, bookingId, nowIso));
}

export async function updateBookingStatus(
  bookingId: string,
  nextStatus: OwnerStatusChange,
): Promise<Result<Booking>> {
  const nowIso = new Date().toISOString();
  return mutateBookings((bookings) => planOwnerStatusChange(bookings, bookingId, nextStatus, nowIso));
}
