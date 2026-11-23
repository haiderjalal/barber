const CALENDAR_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface ShopNow {
  /** Calendar date in the shop timezone, formatted YYYY-MM-DD. */
  date: string;
  /** Minutes elapsed since midnight in the shop timezone. */
  minutes: number;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function isCalendarDate(value: string): boolean {
  if (!CALENDAR_DATE_PATTERN.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** Reads the wall-clock date and time in the shop timezone, so slots match the shop's day. */
export function getShopNow(timeZone: string, now: Date = new Date()): ShopNow {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const read = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  return {
    date: `${read("year")}-${pad(read("month"))}-${pad(read("day"))}`,
    minutes: (read("hour") % 24) * 60 + read("minute"),
  };
}

/** Converts "HH:mm" into minutes after midnight. */
export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Converts minutes after midnight into "HH:mm". */
export function fromMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  return `${pad(hours)}:${pad(minutes)}`;
}

/** Formats "HH:mm" for display, for example "14:30" becomes "2:30 PM". */
export function formatTime12h(time: string): string {
  const [hourText, minuteText] = time.split(":");
  const hours = Number(hourText);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${minuteText} ${period}`;
}

/** Adds whole days to a YYYY-MM-DD calendar date without timezone drift. */
export function addDays(date: string, days: number): string {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

/** Formats a calendar date for display, for example "Mon, 23 Nov". */
export function formatDisplayDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
