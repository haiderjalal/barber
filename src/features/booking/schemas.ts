import { z } from "zod";

import { isCalendarDate } from "@/lib/time";

const START_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHONE_PATTERN = /^\+?[\d\s()-]+$/;

export const dateSchema = z.string().refine(isCalendarDate, "Choose a valid date.");

export const startTimeSchema = z.string().regex(START_TIME_PATTERN, "Choose a valid time.");

export const bookingIdSchema = z.uuid("Booking not found.");

/** Customer-entered fields. Shared by the booking form and the server action. */
export const customerDetailsSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(60, "Name must be 60 characters or fewer."),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number.")
    .max(20, "Enter a valid phone number.")
    .regex(PHONE_PATTERN, "Enter a valid phone number."),
  // Honeypot field. Hidden from people, so only bots fill it in.
  website: z.string().optional(),
});

export const createBookingSchema = customerDetailsSchema.extend({
  barberId: z.uuid("Choose a barber."),
  serviceId: z.string().min(1, "Choose a service."),
  date: dateSchema,
  startTime: startTimeSchema,
});

export type CustomerDetailsValues = z.input<typeof customerDetailsSchema>;
export type CreateBookingPayload = z.input<typeof createBookingSchema>;
