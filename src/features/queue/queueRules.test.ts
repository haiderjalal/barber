import { describe, expect, it } from "vitest";

import { SLOT_CAPACITY } from "@/config/shop";
import { planCreateBooking, planCustomerCancel } from "@/features/booking/bookingRules";
import type { Booking, BookingStatus } from "@/features/booking/types";

import type { ShopNow } from "@/lib/time";

import {
  buildQueueSnapshot,
  countByStatus,
  planCallBooking,
  planCallNext,
  planOwnerStatusChange,
} from "./queueRules";

const NOW_ISO = "2026-11-23T08:00:00.000Z";
const SHOP_NOW = { date: "2026-11-23", minutes: 9 * 60 };
/** 10:10 on the same day. Bookings for the 10:00 default slot are then due for service. */
const DUE_NOW = { date: "2026-11-23", minutes: 10 * 60 + 10 };

function makeBooking(token: number, overrides: Partial<Booking> = {}): Booking {
  return {
    id: `booking-${token}`,
    token,
    date: "2026-11-23",
    startTime: "10:00",
    serviceId: "classic-cut",
    serviceName: "Classic Haircut",
    durationMinutes: 30,
    customerName: `Customer ${token}`,
    customerPhone: "+15555550100",
    status: "waiting",
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
    ...overrides,
  };
}

function snapshotFor(bookings: Booking[], token: number, shopNow: ShopNow = DUE_NOW) {
  const target = bookings.find((booking) => booking.token === token);
  if (!target) {
    throw new Error(`No booking with token ${token}`);
  }
  return buildQueueSnapshot({
    booking: target,
    dayBookings: bookings.filter((booking) => booking.date === target.date),
    shopNow,
    serverTime: NOW_ISO,
  });
}

describe("buildQueueSnapshot stages", () => {
  it("is 'next' when exactly one person is ahead, the customer's requirement for the second position", () => {
    // Token 14 is being served, token 15 waits, token 16 is third in line.
    const bookings = [
      makeBooking(14, { status: "serving" }),
      makeBooking(15),
      makeBooking(16),
    ];
    expect(snapshotFor(bookings, 16).stage).toBe("waiting");
    expect(snapshotFor(bookings, 16).peopleAhead).toBe(2);

    // Once 14 is done and 15 is being served, token 16 is second in line.
    const advanced = [
      makeBooking(14, { status: "completed" }),
      makeBooking(15, { status: "serving" }),
      makeBooking(16),
    ];
    const snapshot = snapshotFor(advanced, 16);
    expect(snapshot.stage).toBe("next");
    expect(snapshot.peopleAhead).toBe(1);
  });

  it("is 'your_turn' when the customer is being served", () => {
    const bookings = [makeBooking(1, { status: "serving" })];
    expect(snapshotFor(bookings, 1, SHOP_NOW).stage).toBe("your_turn");
  });

  it("is 'your_turn' when the customer is first in line with nobody ahead", () => {
    const bookings = [makeBooking(1)];
    expect(snapshotFor(bookings, 1).stage).toBe("your_turn");
  });

  it("stays 'waiting' for a booking on a future date, even with nobody ahead", () => {
    const bookings = [makeBooking(1, { date: "2026-11-24" })];

    expect(snapshotFor(bookings, 1, SHOP_NOW).stage).toBe("waiting");
  });

  it("stays 'waiting' until 30 minutes before the booked slot", () => {
    const bookings = [makeBooking(1, { startTime: "18:00" })];

    expect(snapshotFor(bookings, 1, { date: "2026-11-23", minutes: 9 * 60 }).stage).toBe("waiting");
    expect(snapshotFor(bookings, 1, { date: "2026-11-23", minutes: 17 * 60 + 29 }).stage).toBe("waiting");
    expect(snapshotFor(bookings, 1, { date: "2026-11-23", minutes: 17 * 60 + 30 }).stage).toBe("your_turn");
  });

  it("maps terminal statuses to matching stages without estimates", () => {
    const statuses: BookingStatus[] = ["completed", "no_show", "cancelled"];
    for (const status of statuses) {
      const snapshot = snapshotFor([makeBooking(1, { status })], 1);
      expect(snapshot.stage).toBe(status);
      expect(snapshot.estimatedTurnTime).toBeNull();
    }
  });

  it("ignores finished bookings when counting people ahead", () => {
    const bookings = [
      makeBooking(1, { status: "completed" }),
      makeBooking(2, { status: "no_show" }),
      makeBooking(3, { status: "cancelled" }),
      makeBooking(4),
    ];
    expect(snapshotFor(bookings, 4).peopleAhead).toBe(0);
  });
});

describe("buildQueueSnapshot estimates", () => {
  it("sums the durations of people ahead for the wait estimate", () => {
    const bookings = [
      makeBooking(1, { durationMinutes: 30 }),
      makeBooking(2, { durationMinutes: 50 }),
      makeBooking(3, { durationMinutes: 20 }),
    ];
    const snapshot = snapshotFor(bookings, 3);

    expect(snapshot.estimatedWaitMinutes).toBe(80);
  });

  it("starts the estimate from the later of now and the booked slot", () => {
    // Slot is 10:00 and it is 09:00, so the estimate starts at the slot time.
    const bookings = [makeBooking(1, { durationMinutes: 30 }), makeBooking(2, { startTime: "10:00" })];
    expect(snapshotFor(bookings, 2, SHOP_NOW).estimatedTurnTime).toBe("10:30");

    // Slot is 08:00 but it is already 09:00, so the estimate starts from now.
    const late = [makeBooking(1, { durationMinutes: 20 }), makeBooking(2, { startTime: "08:00" })];
    expect(snapshotFor(late, 2, SHOP_NOW).estimatedTurnTime).toBe("09:20");
  });

  it("estimates the turn time for a future booking from its slot", () => {
    const bookings = [makeBooking(1, { date: "2026-11-24", durationMinutes: 30 }), makeBooking(2, { date: "2026-11-24", startTime: "10:30" })];

    expect(snapshotFor(bookings, 2, SHOP_NOW).estimatedTurnTime).toBe("11:00");
  });

  it("lists only the nearest queue entries ahead", () => {
    const bookings = Array.from({ length: 10 }, (_, index) => makeBooking(index + 1));
    const snapshot = snapshotFor(bookings, 10);

    expect(snapshot.queueAhead.map((entry) => entry.token)).toEqual([5, 6, 7, 8, 9]);
  });
});

describe("planCreateBooking", () => {
  const input = {
    serviceId: "classic-cut",
    date: "2026-11-23",
    startTime: "10:00",
    customerName: "Ali Khan",
    customerPhone: "+923001234567",
  };
  const context = { id: "new-booking", nowIso: NOW_ISO, shopNow: SHOP_NOW };

  it("assigns sequential queue numbers per date", () => {
    const bookings: Booking[] = [];

    const first = planCreateBooking(bookings, input, context);
    const second = planCreateBooking(bookings, { ...input, startTime: "11:00" }, { ...context, id: "second" });

    expect(first.success && first.data.token).toBe(1);
    expect(second.success && second.data.token).toBe(2);
    expect(bookings).toHaveLength(2);
  });

  it("starts numbering again on a new date", () => {
    const bookings = [makeBooking(7, { date: "2026-11-23" })];

    const result = planCreateBooking(bookings, { ...input, date: "2026-11-24" }, context);

    expect(result.success && result.data.token).toBe(1);
  });

  it("rejects a slot once it reaches capacity", () => {
    const bookings = Array.from({ length: SLOT_CAPACITY }, (_, index) => makeBooking(index + 1));

    const result = planCreateBooking(bookings, input, context);

    expect(result.success).toBe(false);
    expect(bookings).toHaveLength(SLOT_CAPACITY);
  });

  it("rejects bookings for past slots and unknown services", () => {
    expect(planCreateBooking([], { ...input, startTime: "08:00" }, context).success).toBe(false);
    expect(planCreateBooking([], { ...input, serviceId: "unknown" }, context).success).toBe(false);
  });
});

describe("owner queue actions", () => {
  it("calling a customer completes whoever is currently being served", () => {
    const bookings = [makeBooking(1, { status: "serving" }), makeBooking(2)];

    const result = planCallBooking(bookings, "booking-2", NOW_ISO);

    expect(result.success).toBe(true);
    expect(bookings.find((booking) => booking.token === 1)?.status).toBe("completed");
    expect(bookings.find((booking) => booking.token === 2)?.status).toBe("serving");
  });

  it("calls next in token order, skipping finished bookings", () => {
    const bookings = [makeBooking(1, { status: "completed" }), makeBooking(2), makeBooking(3)];

    const result = planCallNext(bookings, "2026-11-23", NOW_ISO);

    expect(result.success && result.data.token).toBe(2);
  });

  it("reports when nobody is waiting", () => {
    const result = planCallNext([makeBooking(1, { status: "completed" })], "2026-11-23", NOW_ISO);

    expect(result.success).toBe(false);
  });

  it("does not allow owners to set a booking to serving directly", () => {
    const bookings = [makeBooking(1)];
    // Bypass the type system to prove the runtime transition table also rejects this.
    const result = planOwnerStatusChange(bookings, "booking-1", "serving" as "completed", NOW_ISO);

    expect(result.success).toBe(false);
  });

  it("only allows the documented status transitions", () => {
    const bookings = [makeBooking(1, { status: "completed" })];

    expect(planOwnerStatusChange(bookings, "booking-1", "no_show", NOW_ISO).success).toBe(false);
  });

  it("lets customers cancel only while waiting", () => {
    const waiting = [makeBooking(1)];
    expect(planCustomerCancel(waiting, "booking-1", NOW_ISO).success).toBe(true);
    expect(waiting[0]?.status).toBe("cancelled");

    const serving = [makeBooking(1, { status: "serving" })];
    expect(planCustomerCancel(serving, "booking-1", NOW_ISO).success).toBe(false);
  });
});

describe("countByStatus", () => {
  it("counts every status, including zeros", () => {
    const counts = countByStatus([makeBooking(1), makeBooking(2, { status: "no_show" })]);

    expect(counts).toEqual({ waiting: 1, serving: 0, completed: 0, no_show: 1, cancelled: 0 });
  });
});
