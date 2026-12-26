export const BOOKING_STATUSES = ["waiting", "serving", "completed", "no_show", "cancelled"] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export interface Booking {
  id: string;
  /** The barber this booking is with. Each barber has their own queue. */
  barberId: string;
  /** Queue number, unique per barber and date. Customers are served in ascending token order. */
  token: number;
  /** Calendar date in the shop timezone, formatted YYYY-MM-DD. */
  date: string;
  /** Appointment slot start in the shop timezone, formatted HH:mm. */
  startTime: string;
  serviceId: string;
  serviceName: string;
  durationMinutes: number;
  customerName: string;
  customerPhone: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookingSlot {
  startTime: string;
  label: string;
  remaining: number;
  isAvailable: boolean;
}

export interface DayAvailability {
  barberId: string;
  date: string;
  slots: BookingSlot[];
}

export interface CreateBookingInput {
  barberId: string;
  serviceId: string;
  date: string;
  startTime: string;
  customerName: string;
  customerPhone: string;
}
