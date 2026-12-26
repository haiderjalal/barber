import { describe, expect, it } from "vitest";

import { SLOT_CAPACITY } from "@/config/shop";

import { buildDaySlots, getBookableDates, isBookableDate } from "./availability";
import type { Booking } from "./types";

const TODAY = { date: "2026-11-23", minutes: 12 * 60 + 10 };

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    barberId: "00000000-0000-4000-8000-0000000000b1",
    token: 1,
    date: "2026-11-23",
    startTime: "15:00",
    serviceId: "classic-cut",
    serviceName: "Classic Haircut",
    durationMinutes: 30,
    customerName: "Test Customer",
    customerPhone: "+15555550100",
    status: "waiting",
    createdAt: "2026-11-23T00:00:00.000Z",
    updatedAt: "2026-11-23T00:00:00.000Z",
    ...overrides,
  };
}

describe("getBookableDates", () => {
  it("returns the booking window starting today", () => {
    const dates = getBookableDates("2026-11-28");

    expect(dates).toHaveLength(7);
    expect(dates[0]).toBe("2026-11-28");
    expect(dates[6]).toBe("2026-12-04");
  });

  it("rejects dates outside the window", () => {
    expect(isBookableDate("2026-11-23", "2026-11-23")).toBe(true);
    expect(isBookableDate("2026-11-22", "2026-11-23")).toBe(false);
    expect(isBookableDate("2026-11-30", "2026-11-23")).toBe(false);
  });
});

describe("buildDaySlots", () => {
  it("marks slots that have already started as unavailable", () => {
    const slots = buildDaySlots({ date: "2026-11-23", today: TODAY, bookings: [] });

    const passed = slots.find((slot) => slot.startTime === "12:00");
    const upcoming = slots.find((slot) => slot.startTime === "12:30");
    expect(passed?.isAvailable).toBe(false);
    expect(upcoming?.isAvailable).toBe(true);
  });

  it("treats a fully booked slot as unavailable", () => {
    const bookings = Array.from({ length: SLOT_CAPACITY }, (_, index) =>
      makeBooking({ id: `booking-${index}`, token: index + 1 }),
    );

    const slots = buildDaySlots({ date: "2026-11-23", today: TODAY, bookings });
    const fullSlot = slots.find((slot) => slot.startTime === "15:00");

    expect(fullSlot?.remaining).toBe(0);
    expect(fullSlot?.isAvailable).toBe(false);
  });

  it("frees a seat when a booking is cancelled", () => {
    const bookings = Array.from({ length: SLOT_CAPACITY }, (_, index) =>
      makeBooking({
        id: `booking-${index}`,
        token: index + 1,
        status: index === 0 ? "cancelled" : "waiting",
      }),
    );

    const slots = buildDaySlots({ date: "2026-11-23", today: TODAY, bookings });

    expect(slots.find((slot) => slot.startTime === "15:00")?.isAvailable).toBe(true);
  });

  it("ignores bookings on other dates or slots", () => {
    const bookings = [
      makeBooking({ date: "2026-11-24" }),
      makeBooking({ id: "other-slot", startTime: "16:00" }),
    ];

    const slots = buildDaySlots({ date: "2026-11-23", today: TODAY, bookings });

    expect(slots.find((slot) => slot.startTime === "15:00")?.remaining).toBe(SLOT_CAPACITY);
  });
});
