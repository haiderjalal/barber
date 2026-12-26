import Link from "next/link";

import { cn } from "@/lib/utils";
import { formatDisplayDate } from "@/lib/time";

interface DateStripProps {
  /** Page the day links point to. */
  basePath?: string;
  dates: readonly string[];
  selectedDate: string;
  today: string;
  pendingByDate: Readonly<Record<string, number>>;
}

/** Day switcher for the dashboard. Each day shows how many customers are still pending. */
export function DateStrip({ basePath = "/admin", dates, selectedDate, today, pendingByDate }: DateStripProps) {
  return (
    <nav aria-label="Choose a day" className="-mx-5 overflow-x-auto px-5 pb-2">
      <ul className="flex gap-3">
        {dates.map((date) => {
          const isSelected = date === selectedDate;
          const pending = pendingByDate[date] ?? 0;
          return (
            <li key={date}>
              <Link
                href={`${basePath}?date=${date}`}
                aria-current={isSelected ? "date" : undefined}
                className={cn(
                  "flex min-w-36 items-center justify-between gap-4 rounded-2xl border px-4 py-3 transition-colors duration-200",
                  isSelected
                    ? "border-gold bg-gold/10 text-cream"
                    : "border-line bg-surface text-muted hover:border-gold/40 hover:text-cream",
                )}
              >
                <span>
                  <span className="block whitespace-nowrap text-sm font-semibold text-cream">{formatDisplayDate(date)}</span>
                  <span className="block text-[11px] uppercase tracking-wider">
                    {date === today ? "Today" : date < today ? "Past" : "Upcoming"}
                  </span>
                </span>
                {pending > 0 ? (
                  <span className="grid min-w-7 place-items-center rounded-full bg-gold px-2 py-1 text-xs font-bold text-ink tabular-nums">
                    {pending}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
