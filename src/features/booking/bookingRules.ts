import type { Result } from "@/lib/result";
import { fail, ok } from "@/lib/result";

import type { Booking } from "./types";

/*
 * Pure booking rules. They mutate the bookings they receive, so callers pass in
 * copies they are willing to change and persist only on success.
 */

export function findBookingInList(bookings: readonly Booking[], bookingId: string): Booking | undefined {
  return bookings.find((booking) => booking.id === bookingId);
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
