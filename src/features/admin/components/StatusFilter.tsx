import Link from "next/link";

import { BOOKING_STATUSES, type BookingStatus } from "@/features/booking/types";
import { cn } from "@/lib/utils";

import { getStatusLabel } from "./StatusBadge";

export const STATUS_FILTERS = ["all", ...BOOKING_STATUSES] as const;
export type StatusFilterValue = (typeof STATUS_FILTERS)[number];

export function parseStatusFilter(value: string | undefined): StatusFilterValue {
  return STATUS_FILTERS.find((filter) => filter === value) ?? "all";
}

interface StatusFilterProps {
  date: string;
  active: StatusFilterValue;
  totals: Readonly<Record<StatusFilterValue, number>>;
}

function filterLabel(filter: StatusFilterValue): string {
  return filter === "all" ? "All" : getStatusLabel(filter as BookingStatus);
}

export function StatusFilter({ date, active, totals }: StatusFilterProps) {
  return (
    <nav aria-label="Filter bookings by status" className="-mx-1 overflow-x-auto px-1">
      <ul className="flex gap-2">
        {STATUS_FILTERS.map((filter) => {
          const isActive = filter === active;
          return (
            <li key={filter}>
              <Link
                href={filter === "all" ? `/admin?date=${date}` : `/admin?date=${date}&status=${filter}`}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                  isActive
                    ? "border-gold bg-gold text-ink font-semibold"
                    : "border-line text-muted hover:border-gold/40 hover:text-cream",
                )}
              >
                {filterLabel(filter)}
                <span className={cn("tabular-nums text-xs", isActive ? "text-ink/70" : "text-muted")}>
                  {totals[filter]}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
