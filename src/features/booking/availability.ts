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

/** True once a slot's start time has passed on the shop day. */
export function hasSlotStarted(date: string, startTime: string, today: ShopNow): boolean {
  const [hours = 0, minutes = 0] = startTime.split(":").map(Number);
  const slotMinutes = hours * 60 + minutes;
  return date < today.date || (date === today.date && slotMinutes <= today.minutes);
}

/** Every appointment start time in the shop day, "HH:mm", in order. */
export function getSlotStartTimes(): string[] {
  const startTimes: string[] = [];
  for (let minutes = OPENING_MINUTES; minutes < CLOSING_MINUTES; minutes += SLOT_INTERVAL_MINUTES) {
    startTimes.push(fromMinutes(minutes));
  }
  return startTimes;
}

interface BuildDaySlotsInput {
  date: string;
  today: ShopNow;
  /** One barber's bookings for the date. Cancelled bookings are ignored. */
  bookings: readonly Booking[];
  /** Start times the barber has closed on this date. */
  closedStartTimes?: readonly string[];
}

/**
 * Lists every appointment slot for a date for one barber. A slot is unavailable when it has
 * already started, when the barber has closed it, or when it has reached capacity.
 */
export function buildDaySlots({ date, today, bookings, closedStartTimes = [] }: BuildDaySlotsInput): BookingSlot[] {
  const closed = new Set(closedStartTimes);

  return getSlotStartTimes().map((startTime) => {
    const hasStarted = hasSlotStarted(date, startTime, today);
    const booked = bookings.filter(
      (booking) => booking.date === date && booking.startTime === startTime && booking.status !== "cancelled",
    ).length;
    const remaining = Math.max(0, SLOT_CAPACITY - booked);
    const isClosed = closed.has(startTime);
    const isAvailable = !hasStarted && !isClosed && remaining > 0;

    return {
      startTime,
      label: formatTime12h(startTime),
      remaining: hasStarted || isClosed ? 0 : remaining,
      isAvailable,
    };
  });
}
