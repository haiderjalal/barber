import { findService } from "@/config/shop";
import { fail, ok, type Result } from "@/lib/result";
import type { ShopNow } from "@/lib/time";

import { buildDaySlots, isBookableDate } from "./availability";
import type { Booking, CreateBookingInput } from "./types";

/*
 * Pure booking rules. Planners mutate the bookings array they receive, so they
 * must only run inside the store lock (see bookingRepository.mutateBookings).
 */

export interface CreateBookingContext {
  id: string;
  nowIso: string;
  shopNow: ShopNow;
}

export function findBookingInList(bookings: readonly Booking[], bookingId: string): Booking | undefined {
  return bookings.find((booking) => booking.id === bookingId);
}

/** Next queue number for a date. Numbers never repeat on the same date, even after cancellations. */
export function nextTokenForDate(bookings: readonly Booking[], date: string): number {
  const highest = bookings.reduce(
    (max, booking) => (booking.date === date ? Math.max(max, booking.token) : max),
    0,
  );
  return highest + 1;
}

export function planCreateBooking(
  bookings: Booking[],
  input: CreateBookingInput,
  context: CreateBookingContext,
): Result<Booking> {
  const service = findService(input.serviceId);
  if (!service) {
    return fail("That service is not available.");
  }

  if (!isBookableDate(input.date, context.shopNow.date)) {
    return fail("Bookings are open for the next 7 days only.");
  }

  const slot = buildDaySlots({ date: input.date, today: context.shopNow, bookings }).find(
    (candidate) => candidate.startTime === input.startTime,
  );
  if (!slot?.isAvailable) {
    return fail("That time slot is no longer available. Please pick another time.");
  }

  const booking: Booking = {
    id: context.id,
    token: nextTokenForDate(bookings, input.date),
    date: input.date,
    startTime: input.startTime,
    serviceId: service.id,
    serviceName: service.name,
    durationMinutes: service.durationMinutes,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    status: "waiting",
    createdAt: context.nowIso,
    updatedAt: context.nowIso,
  };

  bookings.push(booking);
  return ok(booking);
}

/** Customers can cancel only while they are still waiting in the queue. */
export function planCustomerCancel(bookings: Booking[], bookingId: string, nowIso: string): Result<Booking> {
  const booking = findBookingInList(bookings, bookingId);
  if (!booking) {
    return fail("Booking not found.");
  }
  if (booking.status !== "waiting") {
    return fail("This booking can no longer be cancelled.");
  }

  booking.status = "cancelled";
  booking.updatedAt = nowIso;
  return ok(booking);
}
