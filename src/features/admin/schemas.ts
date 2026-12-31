import { z } from "zod";

import { customerDetailsSchema, dateSchema, startTimeSchema } from "@/features/booking/schemas";

/** A walk-in booked by the barber from the admin schedule. Same customer rules as online bookings, without the honeypot. */
export const walkInBookingSchema = customerDetailsSchema.omit({ website: true }).extend({
  serviceId: z.string().min(1, "Choose a service."),
  date: dateSchema,
  startTime: startTimeSchema,
});

export type WalkInBookingPayload = z.input<typeof walkInBookingSchema>;
