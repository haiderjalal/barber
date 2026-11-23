import {
  BOOKING_WINDOW_DAYS,
  CLOSING_MINUTES,
  OPENING_MINUTES,
  SLOT_CAPACITY,
  SLOT_INTERVAL_MINUTES,
} from "@/config/shop";
import { addDays, formatTime12h, fromMinutes, type ShopNow } from "@/lib/time";

import type { Booking, BookingSlot } from "./types";

/** Calendar dates customers may book, starting today. */
export function getBookableDates(today: string): string[] {
  return Array.from({ length: BOOKING_WINDOW_DAYS }, (_, index) => addDays(today, index));
}

export function isBookableDate(date: string, today: string): boolean {
  return getBookableDates(today).includes(date);
}

interface BuildDaySlotsInput {
  date: string;
  today: ShopNow;
  bookings: readonly Booking[];
}

/**
 * Lists every appointment slot for a date. A slot is unavailable when it has
 * already started or when it has reached capacity. Cancelled bookings free their seat.
 */
export function buildDaySlots({ date, today, bookings }: BuildDaySlotsInput): BookingSlot[] {
  const slots: BookingSlot[] = [];

  for (let minutes = OPENING_MINUTES; minutes < CLOSING_MINUTES; minutes += SLOT_INTERVAL_MINUTES) {
    const startTime = fromMinutes(minutes);
    const hasStarted = date < today.date || (date === today.date && minutes <= today.minutes);
    const booked = bookings.filter(
      (booking) =>
        booking.date === date && booking.startTime === startTime && booking.status !== "cancelled",
    ).length;
    const remaining = Math.max(0, SLOT_CAPACITY - booked);
    const isAvailable = !hasStarted && remaining > 0;

    slots.push({
      startTime,
      label: formatTime12h(startTime),
      remaining: hasStarted ? 0 : remaining,
      isAvailable,
    });
  }

  return slots;
}
