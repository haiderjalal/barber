export interface ServiceDefinition {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
}

export const SHOP_NAME = "The Barber Shop";

/** Services customers can book. Durations feed the wait-time estimate. */
export const SERVICES: readonly ServiceDefinition[] = [
  {
    id: "classic-cut",
    name: "Classic Haircut",
    description: "Precision cut, wash and style.",
    durationMinutes: 30,
  },
  {
    id: "beard-trim",
    name: "Beard Trim",
    description: "Shape, line-up and a hot towel finish.",
    durationMinutes: 20,
  },
  {
    id: "full-grooming",
    name: "Full Grooming",
    description: "Haircut and beard sculpt. The complete experience.",
    durationMinutes: 50,
  },
];

/** Opening and closing times, as minutes after midnight in the shop timezone. */
export const OPENING_MINUTES = 10 * 60;
export const CLOSING_MINUTES = 20 * 60;
export const SLOT_INTERVAL_MINUTES = 30;
/** Maximum active bookings accepted for one time slot. */
export const SLOT_CAPACITY = 3;
/** Number of days customers can book ahead, counting today. */
export const BOOKING_WINDOW_DAYS = 7;

export function findService(serviceId: string): ServiceDefinition | undefined {
  return SERVICES.find((service) => service.id === serviceId);
}

/** Shop timezone. Falls back to the server's timezone when SHOP_TIMEZONE is unset. */
export function getShopTimeZone(): string {
  const configured = process.env.SHOP_TIMEZONE?.trim();
  return configured ? configured : Intl.DateTimeFormat().resolvedOptions().timeZone;
}
