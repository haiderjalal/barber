import { describe, expect, it } from "vitest";

import { addDays, formatTime12h, fromMinutes, getShopNow, isCalendarDate, toMinutes } from "./time";

describe("getShopNow", () => {
  it("reads the wall-clock date and minutes in the shop timezone", () => {
    // 2026-11-23 21:30 UTC is 2026-11-24 02:30 in Asia/Karachi (UTC+5).
    const now = new Date("2026-11-23T21:30:00Z");

    expect(getShopNow("Asia/Karachi", now)).toEqual({ date: "2026-11-24", minutes: 2 * 60 + 30 });
  });

  it("stays on the same calendar day when the shop is behind UTC", () => {
    // 2026-11-23 02:15 UTC is 2026-11-22 21:15 in America/New_York (UTC-5).
    const now = new Date("2026-11-23T02:15:00Z");

    expect(getShopNow("America/New_York", now)).toEqual({ date: "2026-11-22", minutes: 21 * 60 + 15 });
  });
});

describe("time helpers", () => {
  it("converts between HH:mm and minutes", () => {
    expect(toMinutes("10:30")).toBe(630);
    expect(fromMinutes(630)).toBe("10:30");
    expect(fromMinutes(toMinutes("19:45"))).toBe("19:45");
  });

  it("formats 24-hour times for display", () => {
    expect(formatTime12h("00:05")).toBe("12:05 AM");
    expect(formatTime12h("12:00")).toBe("12:00 PM");
    expect(formatTime12h("14:30")).toBe("2:30 PM");
  });

  it("adds days across month and year boundaries", () => {
    expect(addDays("2026-11-28", 5)).toBe("2026-12-03");
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-11-23", -1)).toBe("2026-11-22");
  });

  it("accepts only real calendar dates", () => {
    expect(isCalendarDate("2026-02-28")).toBe(true);
    expect(isCalendarDate("2026-02-30")).toBe(false);
    expect(isCalendarDate("2026-2-3")).toBe(false);
    expect(isCalendarDate("tomorrow")).toBe(false);
  });
});
