import "server-only";

import { getShopTimeZone } from "@/config/shop";
import { createBooking } from "@/features/booking/bookingService";
import {
  buildDaySlots,
  getSlotStartTimes,
  hasSlotStarted,
  isBookableDate,
} from "@/features/booking/availability";
import {
  addSlotClosure,
  findBookingById,
  listBookingsForBarberDate,
  listBookingsForBarberDates,
  listClosedStartTimes,
  removeSlotClosure,
  saveBookingStatuses,
} from "@/features/booking/bookingRepository";
import type { Booking, BookingSlot } from "@/features/booking/types";
import {
  countByStatus,
  planCallBooking,
  planCallNext,
  planOwnerStatusChange,
  sortForDashboard,
  type OwnerStatusChange,
  type StatusCounts,
} from "@/features/queue/queueRules";
import { fail, ok, type Result } from "@/lib/result";
import { getShopNow } from "@/lib/time";

export interface DayDashboard {
  date: string;
  bookings: Booking[];
  counts: StatusCounts;
  nowServing: Booking | null;
  nextWaiting: Booking | null;
}

export async function getDayDashboard(barberId: string, date: string): Promise<DayDashboard> {
  const bookings = sortForDashboard(await listBookingsForBarberDate(barberId, date));

  return {
    date,
    bookings,
    counts: countByStatus(bookings),
    nowServing: bookings.find((booking) => booking.status === "serving") ?? null,
    nextWaiting: bookings.find((booking) => booking.status === "waiting") ?? null,
  };
}

/** Number of people still to be served (waiting or being served) for each date. */
export async function getPendingCountsByDate(
  barberId: string,
  dates: readonly string[],
): Promise<Record<string, number>> {
  const bookings = await listBookingsForBarberDates(barberId, dates);
  const counts: Record<string, number> = Object.fromEntries(dates.map((date) => [date, 0]));

  for (const booking of bookings) {
    if (booking.status === "waiting" || booking.status === "serving") {
      counts[booking.date] = (counts[booking.date] ?? 0) + 1;
    }
  }
  return counts;
}

/**
 * Applies a queue rule to one barber's bookings for one date, then saves only the rows that changed.
 * The rule runs on copies, so a failed rule writes nothing.
 */
async function applyQueueChange(
  barberId: string,
  date: string,
  change: (bookings: Booking[]) => Result<Booking>,
): Promise<Result<Booking>> {
  const bookings = await listBookingsForBarberDate(barberId, date);
  const originals = bookings.map((booking) => ({ ...booking }));

  const result = change(bookings);
  if (!result.success) {
    return result;
  }

  const changed = bookings.filter(
    (booking, index) =>
      booking.status !== originals[index]?.status || booking.updatedAt !== originals[index]?.updatedAt,
  );
  await saveBookingStatuses(changed);
  return result;
}

/** Loads a booking only if it belongs to this barber. Other barbers' bookings look like "not found". */
async function findOwnBooking(barberId: string, bookingId: string): Promise<Booking | null> {
  const booking = await findBookingById(bookingId);
  return booking && booking.barberId === barberId ? booking : null;
}

export async function callNextBooking(barberId: string, date: string): Promise<Result<Booking>> {
  const nowIso = new Date().toISOString();
  return applyQueueChange(barberId, date, (bookings) => planCallNext(bookings, date, nowIso));
}

export async function callBooking(barberId: string, bookingId: string): Promise<Result<Booking>> {
  const booking = await findOwnBooking(barberId, bookingId);
  if (!booking) {
    return fail("Booking not found.");
  }
  const nowIso = new Date().toISOString();
  return applyQueueChange(barberId, booking.date, (bookings) => planCallBooking(bookings, bookingId, nowIso));
}

export async function updateBookingStatus(
  barberId: string,
  bookingId: string,
  nextStatus: OwnerStatusChange,
): Promise<Result<Booking>> {
  const booking = await findOwnBooking(barberId, bookingId);
  if (!booking) {
    return fail("Booking not found.");
  }
  const nowIso = new Date().toISOString();
  return applyQueueChange(barberId, booking.date, (bookings) =>
    planOwnerStatusChange(bookings, bookingId, nextStatus, nowIso),
  );
}

export interface DaySchedule {
  date: string;
  slots: BookingSlot[];
  /** Start times the barber has closed, "HH:mm". */
  closedStartTimes: string[];
  /** Start times that have already passed. They cannot be changed. */
  startedStartTimes: string[];
}

/** The barber's slot grid for one date, including which slots they have closed. */
export async function getDaySchedule(barberId: string, date: string): Promise<DaySchedule> {
  const [bookings, closedStartTimes] = await Promise.all([
    listBookingsForBarberDate(barberId, date),
    listClosedStartTimes(barberId, date),
  ]);
  const shopNow = getShopNow(getShopTimeZone());
  return {
    date,
    slots: buildDaySlots({ date, today: shopNow, bookings, closedStartTimes }),
    closedStartTimes,
    startedStartTimes: getSlotStartTimes().filter((startTime) => hasSlotStarted(date, startTime, shopNow)),
  };
}

/**
 * Opens or closes one time slot for a barber. A slot with customers booked cannot be closed,
 * so no one is left without a barber. Closing a slot only stops new bookings.
 */
export async function setSlotOpen(
  barberId: string,
  date: string,
  startTime: string,
  isOpen: boolean,
): Promise<Result<null>> {
  const shopNow = getShopNow(getShopTimeZone());
  if (!isBookableDate(date, shopNow.date)) {
    return fail("Slots can only be changed for the next 7 days.");
  }
  if (!getSlotStartTimes().includes(startTime)) {
    return fail("Choose a valid time.");
  }
  if (hasSlotStarted(date, startTime, shopNow)) {
    return fail("This time has already passed.");
  }

  if (isOpen) {
    await removeSlotClosure(barberId, date, startTime);
    return ok(null);
  }

  const bookings = await listBookingsForBarberDate(barberId, date);
  const hasActiveBooking = bookings.some(
    (booking) => booking.startTime === startTime && (booking.status === "waiting" || booking.status === "serving"),
  );
  if (hasActiveBooking) {
    return fail("Customers are booked in this slot. Complete or cancel those bookings first.");
  }

  await addSlotClosure(barberId, date, startTime);
  return ok(null);
}

export interface WalkInInput {
  serviceId: string;
  date: string;
  startTime: string;
  customerName: string;
  customerPhone: string;
}

/**
 * Books a walk-in for this barber. Reuses the customer booking rules, so a full, blocked or passed
 * slot is refused the same way, and the database still assigns the queue number.
 */
export async function createWalkInBooking(barberId: string, input: WalkInInput): Promise<Result<Booking>> {
  return createBooking({ ...input, barberId });
}
