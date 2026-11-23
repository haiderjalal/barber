import "server-only";

import { randomUUID } from "node:crypto";

import { getShopTimeZone } from "@/config/shop";
import { type Result } from "@/lib/result";
import { getShopNow } from "@/lib/time";

import { buildDaySlots } from "./availability";
import { listBookingsForDate, mutateBookings } from "./bookingRepository";
import { planCreateBooking, planCustomerCancel } from "./bookingRules";
import type { Booking, CreateBookingInput, DayAvailability } from "./types";

export async function createBooking(input: CreateBookingInput): Promise<Result<Booking>> {
  const now = new Date();
  const context = {
    id: randomUUID(),
    nowIso: now.toISOString(),
    shopNow: getShopNow(getShopTimeZone(), now),
  };
  return mutateBookings((bookings) => planCreateBooking(bookings, input, context));
}

export async function getDayAvailability(date: string): Promise<DayAvailability> {
  const bookings = await listBookingsForDate(date);
  const shopNow = getShopNow(getShopTimeZone());
  return { date, slots: buildDaySlots({ date, today: shopNow, bookings }) };
}

export async function cancelBookingByCustomer(bookingId: string): Promise<Result<Booking>> {
  const nowIso = new Date().toISOString();
  return mutateBookings((bookings) => planCustomerCancel(bookings, bookingId, nowIso));
}
