import { describe, expect, it } from "vitest";

import { walkInBookingSchema } from "./schemas";

const validWalkIn = {
  serviceId: "classic-cut",
  date: "2026-12-31",
  startTime: "10:30",
  customerName: "Ali Raza",
  customerPhone: "+1 555 0100",
};

describe("walkInBookingSchema", () => {
  it("accepts a complete walk-in", () => {
    expect(walkInBookingSchema.safeParse(validWalkIn).success).toBe(true);
  });

  it("rejects a missing customer name", () => {
    expect(walkInBookingSchema.safeParse({ ...validWalkIn, customerName: "" }).success).toBe(false);
  });

  it("rejects a start time that is not on the half hour format", () => {
    expect(walkInBookingSchema.safeParse({ ...validWalkIn, startTime: "25:00" }).success).toBe(false);
  });

  it("rejects an invalid calendar date", () => {
    expect(walkInBookingSchema.safeParse({ ...validWalkIn, date: "2026-02-31" }).success).toBe(false);
  });
});
