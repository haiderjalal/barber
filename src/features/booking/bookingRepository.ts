import "server-only";

import { mutateStore, readStore } from "@/lib/db/jsonStore";

import type { Booking } from "./types";

/** Reads are lock-free because the store is written atomically. Writes go through mutateBookings. */

export async function findBookingById(id: string): Promise<Booking | null> {
  const { bookings } = await readStore();
  return bookings.find((booking) => booking.id === id) ?? null;
}

export async function listBookingsForDate(date: string): Promise<Booking[]> {
  const { bookings } = await readStore();
  return bookings.filter((booking) => booking.date === date).sort((a, b) => a.token - b.token);
}

export async function listBookingsForDates(dates: readonly string[]): Promise<Booking[]> {
  const wanted = new Set(dates);
  const { bookings } = await readStore();
  return bookings.filter((booking) => wanted.has(booking.date));
}

/**
 * Runs a write under the store lock. The mutator receives the live array, so it
 * must be a pure planner from the booking or queue rules.
 */
export function mutateBookings<T>(mutator: (bookings: Booking[]) => T): Promise<T> {
  return mutateStore((data) => mutator(data.bookings));
}
