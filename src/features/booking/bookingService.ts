import "server-only";

import { BOOKING_WINDOW_DAYS, findService, getShopTimeZone } from "@/config/shop";
import { findActiveBarberById } from "@/features/barber/barberRepository";
import { fail, ok, type Result } from "@/lib/result";
import { getShopNow } from "@/lib/time";

import { buildDaySlots, isBookableDate } from "./availability";
import {
  BookingRejectedError,
  findBookingById,
  insertBooking,
  listBookingsForBarberDate,
  listClosedStartTimes,
  saveBookingStatuses,
} from "./bookingRepository";
import { planCustomerCancel } from "./bookingRules";
import type { Booking, CreateBookingInput, DayAvailability } from "./types";

const SLOT_UNAVAILABLE_MESSAGE = "That time slot is no longer available. Please pick another time.";

const REJECTION_MESSAGES: Readonly<Record<string, string>> = {
  barber_unavailable: "That barber is not taking bookings right now. Please pick another barber.",
  slot_closed: SLOT_UNAVAILABLE_MESSAGE,
  slot_full: SLOT_UNAVAILABLE_MESSAGE,
};

export async function createBooking(input: CreateBookingInput): Promise<Result<Booking>> {
  const service = findService(input.serviceId);
  if (!service) {
    return fail("That service is not available.");
  }

  const shopNow = getShopNow(getShopTimeZone());
  if (!isBookableDate(input.date, shopNow.date)) {
    return fail(`Bookings are open for the next ${BOOKING_WINDOW_DAYS} days only.`);
  }

  const barber = await findActiveBarberById(input.barberId);
  if (!barber) {
    return fail(REJECTION_MESSAGES.barber_unavailable);
  }

  // Early check for a friendly message. The database trigger is the final check under concurrency.
  const availability = await getDayAvailability(input.barberId, input.date);
  const slot = availability.slots.find((candidate) => candidate.startTime === input.startTime);
  if (!slot?.isAvailable) {
    return fail(SLOT_UNAVAILABLE_MESSAGE);
  }

  try {
    const booking = await insertBooking({
      ...input,
      serviceName: service.name,
      durationMinutes: service.durationMinutes,
    });
    return ok(booking);
  } catch (error) {
    if (error instanceof BookingRejectedError) {
      return fail(REJECTION_MESSAGES[error.code] ?? SLOT_UNAVAILABLE_MESSAGE);
    }
    throw error;
  }
}

/** Slot availability for one barber on one date. */
export async function getDayAvailability(barberId: string, date: string): Promise<DayAvailability> {
  const [bookings, closedStartTimes] = await Promise.all([
    listBookingsForBarberDate(barberId, date),
    listClosedStartTimes(barberId, date),
  ]);
  const shopNow = getShopNow(getShopTimeZone());
  return {
    barberId,
    date,
    slots: buildDaySlots({ date, today: shopNow, bookings, closedStartTimes }),
  };
}

export async function cancelBookingByCustomer(bookingId: string): Promise<Result<Booking>> {
  const booking = await findBookingById(bookingId);
  if (!booking) {
    return fail("Booking not found.");
  }

  const result = planCustomerCancel([booking], bookingId, new Date().toISOString());
  if (result.success) {
    await saveBookingStatuses([result.data]);
  }
  return result;
}

