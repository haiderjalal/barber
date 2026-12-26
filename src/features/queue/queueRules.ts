import { findBookingInList } from "@/features/booking/bookingRules";
import type { Booking, BookingStatus } from "@/features/booking/types";
import { fail, ok, type Result } from "@/lib/result";
import { fromMinutes, toMinutes, type ShopNow } from "@/lib/time";

/*
 * Queue rules. Pure functions only, so they can be unit tested and imported by
 * client components. Planners mutate the bookings they receive and must run
 * inside the store lock.
 */

/**
 * What the customer should be told right now:
 * - waiting: in line, with two or more people ahead
 * - next: exactly one person ahead, so the customer is second in line
 * - your_turn: being served, or first in line with nobody ahead
 */
export type QueueStage = "waiting" | "next" | "your_turn" | "completed" | "no_show" | "cancelled";

export interface QueueAheadEntry {
  token: number;
  status: BookingStatus;
}

export interface QueueSnapshot {
  bookingId: string;
  barberName: string;
  token: number;
  date: string;
  startTime: string;
  serviceName: string;
  customerName: string;
  status: BookingStatus;
  stage: QueueStage;
  nowServingToken: number | null;
  peopleAhead: number;
  estimatedWaitMinutes: number;
  /** "HH:mm" in the shop timezone. Null once the customer is being served or the booking has closed. */
  estimatedTurnTime: string | null;
  /** Nearest active bookings ahead of this one, oldest first. */
  queueAhead: QueueAheadEntry[];
  waitingCount: number;
  serverTime: string;
}

/** Statuses an owner can set directly. "serving" happens only through callBooking, so the previous customer is closed first. */
export type OwnerStatusChange = "completed" | "no_show" | "cancelled";

/**
 * Owner status changes that do not go through callBooking. Moving a booking to
 * "serving" is excluded on purpose, so the customer who is currently being served is always closed first.
 */
const ALLOWED_OWNER_TRANSITIONS: Record<BookingStatus, readonly BookingStatus[]> = {
  waiting: ["no_show", "cancelled"],
  serving: ["completed", "no_show"],
  completed: [],
  no_show: [],
  cancelled: [],
};

const MAX_QUEUE_AHEAD_SHOWN = 5;

/** A booking becomes "next" or "your turn" only this close to its slot, so early or future bookings do not trigger alerts. */
const EARLY_ARRIVAL_MINUTES = 30;

const STATUS_DISPLAY_ORDER: Record<BookingStatus, number> = {
  serving: 0,
  waiting: 1,
  completed: 2,
  no_show: 3,
  cancelled: 4,
};

export function isActiveStatus(status: BookingStatus): boolean {
  return status === "waiting" || status === "serving";
}

/** True when the booking is for today and its slot is close enough that the customer should be on the way. */
function isDueForService(booking: Booking, shopNow: ShopNow): boolean {
  if (booking.date !== shopNow.date) {
    return false;
  }
  return shopNow.minutes >= toMinutes(booking.startTime) - EARLY_ARRIVAL_MINUTES;
}

function resolveStage(status: BookingStatus, peopleAhead: number, isDue: boolean): QueueStage {
  switch (status) {
    case "completed":
    case "no_show":
    case "cancelled":
      return status;
    case "serving":
      return "your_turn";
    case "waiting":
      if (!isDue) {
        return "waiting";
      }
      if (peopleAhead === 0) {
        return "your_turn";
      }
      return peopleAhead === 1 ? "next" : "waiting";
  }
}

export function buildQueueSnapshot(input: {
  booking: Booking;
  barberName: string;
  /** The barber's bookings for the booking's date. */
  dayBookings: readonly Booking[];
  shopNow: ShopNow;
  serverTime: string;
}): QueueSnapshot {
  const { booking, barberName, dayBookings, shopNow } = input;

  const ahead = dayBookings
    .filter((other) => other.token < booking.token && isActiveStatus(other.status))
    .sort((a, b) => a.token - b.token);
  const nowServing = dayBookings.find((other) => other.status === "serving");
  const estimatedWaitMinutes = ahead.reduce((total, other) => total + other.durationMinutes, 0);
  const stage = resolveStage(booking.status, ahead.length, isDueForService(booking, shopNow));

  // Estimate from the later of "now" and the booked slot, because nobody is called before they arrive.
  const slotMinutes = toMinutes(booking.startTime);
  const baseMinutes = booking.date === shopNow.date ? Math.max(shopNow.minutes, slotMinutes) : slotMinutes;
  const showsEstimate = stage === "waiting" || stage === "next";

  return {
    bookingId: booking.id,
    barberName,
    token: booking.token,
    date: booking.date,
    startTime: booking.startTime,
    serviceName: booking.serviceName,
    customerName: booking.customerName,
    status: booking.status,
    stage,
    nowServingToken: nowServing?.token ?? null,
    peopleAhead: ahead.length,
    estimatedWaitMinutes,
    estimatedTurnTime: showsEstimate ? fromMinutes(baseMinutes + estimatedWaitMinutes) : null,
    queueAhead: ahead.slice(-MAX_QUEUE_AHEAD_SHOWN).map((other) => ({
      token: other.token,
      status: other.status,
    })),
    waitingCount: dayBookings.filter((other) => other.status === "waiting").length,
    serverTime: input.serverTime,
  };
}

export function sortForDashboard(bookings: readonly Booking[]): Booking[] {
  return [...bookings].sort(
    (a, b) => STATUS_DISPLAY_ORDER[a.status] - STATUS_DISPLAY_ORDER[b.status] || a.token - b.token,
  );
}

export interface StatusCounts {
  waiting: number;
  serving: number;
  completed: number;
  no_show: number;
  cancelled: number;
}

export function countByStatus(bookings: readonly Booking[]): StatusCounts {
  const counts: StatusCounts = { waiting: 0, serving: 0, completed: 0, no_show: 0, cancelled: 0 };
  for (const booking of bookings) {
    counts[booking.status] += 1;
  }
  return counts;
}

function setStatus(booking: Booking, status: BookingStatus, nowIso: string): void {
  booking.status = status;
  booking.updatedAt = nowIso;
}

/** Calls a waiting customer to the counter. Whoever is currently being served is marked completed. */
export function planCallBooking(bookings: Booking[], bookingId: string, nowIso: string): Result<Booking> {
  const target = findBookingInList(bookings, bookingId);
  if (!target) {
    return fail("Booking not found.");
  }
  if (target.status !== "waiting") {
    return fail("Only waiting customers can be called.");
  }

  for (const booking of bookings) {
    if (booking.date === target.date && booking.status === "serving") {
      setStatus(booking, "completed", nowIso);
    }
  }
  setStatus(target, "serving", nowIso);
  return ok(target);
}

/** Calls the lowest-numbered waiting customer for a date. */
export function planCallNext(bookings: Booking[], date: string, nowIso: string): Result<Booking> {
  const next = bookings
    .filter((booking) => booking.date === date && booking.status === "waiting")
    .sort((a, b) => a.token - b.token)[0];

  if (!next) {
    return fail("No one is waiting right now.");
  }
  return planCallBooking(bookings, next.id, nowIso);
}

export function planOwnerStatusChange(
  bookings: Booking[],
  bookingId: string,
  nextStatus: OwnerStatusChange,
  nowIso: string,
): Result<Booking> {
  const booking = findBookingInList(bookings, bookingId);
  if (!booking) {
    return fail("Booking not found.");
  }
  if (!ALLOWED_OWNER_TRANSITIONS[booking.status].includes(nextStatus)) {
    return fail("This booking can't be updated that way.");
  }

  setStatus(booking, nextStatus, nowIso);
  return ok(booking);
}
